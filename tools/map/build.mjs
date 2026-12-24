// Step 2 of the Escapaid map. Cuts the raw map into small packs the app can load as you scroll in, and drops everything we don't draw.
// Usage: node build.mjs <raw folder> <tmp folder> <out folder>      Needs: npm i pmtiles@4.5.0 pbf@4 @mapbox/vector-tile@2 vt-pbf@3 geojson-vt@4
// A pack is: 4 bytes (length of the index), the index as JSON {"z/x/y":[from,length]}, then the tiles. Road packs are gzipped as a whole.
import fs from 'fs'; import zlib from 'zlib'; import { createRequire } from 'module'; const need = createRequire(process.cwd() + '/x.js');
const { PMTiles } = need('pmtiles'), Pbf = (m => m.default || m)(need('pbf')), { VectorTile } = need('@mapbox/vector-tile'), vtpbf = need('vt-pbf'), geojsonvt = (m => m.default || m)(need('geojson-vt'));
const [raw, tmp, out] = process.argv.slice(2), BOX = [-62.1, 9.9, -60.3, 11.5];
class Disk { constructor(p) { this.b = fs.readFileSync(p); this.p = p; } getKey() { return this.p; } async getBytes(o, l) { return { data: this.b.buffer.slice(this.b.byteOffset + o, this.b.byteOffset + o + l) }; } }
const X = (l, z) => Math.floor((l + 180) / 360 * 2 ** z), Y = (l, z) => { const r = l * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };

// ---------- what we keep, and the short names the app's style uses ----------
const LAND = { wood: 'wood', forest: 'wood', wetland: 'wet', beach: 'sand', sand: 'sand', bare_rock: 'rock', scrub: 'scrub', grassland: 'scrub', grass: 'grass', meadow: 'grass', farmland: 'farm', orchard: 'farm', farmyard: 'farm',
  park: 'park', garden: 'park', recreation_ground: 'park', golf_course: 'park', pitch: 'park', playground: 'park', cemetery: 'park', nature_reserve: 'keep', national_park: 'keep', protected_area: 'keep',
  residential: 'town', commercial: 'town', industrial: 'town', hospital: 'town', school: 'town', university: 'town', college: 'town', aerodrome: 'town', pier: 'pier', runway: 'pier' };
const ROAD = p => { const d = p.kind_detail || ''; if (p.kind === 'ferry') return 'ferry'; if (p.kind === 'highway') return 'hwy'; if (d.startsWith('trunk')) return 'hwy'; if (d.startsWith('primary')) return 'main'; if (d.startsWith('secondary')) return 'main'; if (d.startsWith('tertiary')) return 'mid';
  if (['residential', 'unclassified', 'living_street', 'road'].includes(d)) return 'small'; if (d === 'service') return 'lane'; if (d === 'track') return 'track'; if (d === 'footway' || d === 'steps' || d === 'pier' || d === 'pedestrian') return 'foot'; return null; };   // plain "path" lines are left out: nobody has checked them
const POI = { parking: 'parking', hospital: 'hospital', police: 'police', fuel: 'fuel', toilets: 'toilets', supermarket: 'food', drinking_water: 'water' };
const PICK = {
  earth: p => p.kind === 'cliff' ? { k: 'cliff' } : { k: 'land' },
  water: p => /pool|fountain|dock|drain|ditch|basin/.test(p.kind + (p.kind_detail || '')) ? null : { k: p.kind === 'ocean' ? 'sea' : /river|stream|canal/.test(p.kind + (p.kind_detail || '')) ? 'river' : p.kind, ...(p.name && !['bay', 'strait'].includes(p.kind) ? { n: p.name } : p.name && p.kind === 'strait' ? { n: p.name } : {}) },
  landuse: p => LAND[p.kind] ? { k: LAND[p.kind] } : null,
  roads: (p, z) => { const k = ROAD(p); if (!k || (k === 'lane' && z < 14)) return null; const o = { k }; if (z > 11 && p.name) o.n = p.name; if (p.ref && k === 'hwy') o.ref = p.ref; if (p.is_bridge) o.b = 1; if (p.is_link) o.l = 1; return o; },
  places: p => ['locality', 'macrohood', 'neighbourhood', 'country', 'region'].includes(p.kind) && p.name && !['farm', 'isolated_dwelling'].includes(p.kind_detail) ? { k: p.kind === 'country' ? 'country' : p.kind_detail === 'city' ? 'city' : p.kind_detail === 'town' ? 'town' : p.kind === 'locality' ? 'village' : 'hood', n: p.name, s: p.population_rank || 0 } : null,
  pois: p => POI[p.kind] ? { k: POI[p.kind], ...(p.name ? { n: p.name } : {}) } : null };
// the edge of the land as lines, without the straight cuts a tile makes: for the ripples around the coast
const coast = l => { const f = []; for (let i = 0; i < l.length; i++) { const g = l.feature(i); if (g.type !== 3 || g.properties.kind === 'cliff') continue;
  for (const r of g.loadGeometry()) { const lo = Math.min(...r.flatMap(p => [p.x, p.y])), hi = Math.max(...r.flatMap(p => [p.x, p.y])), cut = (a, b) => (a.x === b.x && (a.x <= 0 || a.x >= l.extent)) || (a.y === b.y && (a.y <= 0 || a.y >= l.extent)); let run = [r[0]]; const runs = [];
    for (let j = 1; j < r.length; j++) { if (cut(r[j - 1], r[j])) { if (run.length > 1) runs.push(run); run = [r[j]]; } else run.push(r[j]); } if (run.length > 1) runs.push(run);
    for (const u of runs) f.push({ type: 2, properties: {}, loadGeometry: () => [u] }); } } return f.length ? wrap('coast', { extent: l.extent, f }) : null; };
// the same edge, softened, for the ripples: small nooks are dropped and corners rounded
const far = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy); return n ? Math.abs(dx * (a.y - p.y) - (a.x - p.x) * dy) / n : Math.hypot(p.x - a.x, p.y - a.y); };
const thin = (r, tol) => { const keep = new Set([0, r.length - 1]), todo = [[0, r.length - 1]]; while (todo.length) { const [a, b] = todo.pop(); let m = 0, k = 0; for (let i = a + 1; i < b; i++) { const d = far(r[i], r[a], r[b]); if (d > m) { m = d; k = i; } } if (m > tol) { keep.add(k); todo.push([a, k], [k, b]); } } return r.filter((_, i) => keep.has(i)); };
const round = r => { for (let n = 0; n < 2; n++) { const o = [r[0]]; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1]; o.push({ x: Math.round(a.x * .75 + b.x * .25), y: Math.round(a.y * .75 + b.y * .25) }, { x: Math.round(a.x * .25 + b.x * .75), y: Math.round(a.y * .25 + b.y * .75) }); } o.push(r[r.length - 1]); r = o; } return r; };
const soft = c => { const f = []; for (let i = 0; i < c.length; i++) { const r = c.feature(i).loadGeometry()[0], xs = r.map(p => p.x), ys = r.map(p => p.y); if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < 260) continue; const s = round(thin(r, 46)); f.push({ type: 2, properties: {}, loadGeometry: () => [s] }); } return f.length ? wrap('ripple', { extent: c.extent, f }) : null; };
const wrap = (name, L) => ({ version: 2, name, extent: L.extent, length: L.f.length, feature: i => L.f[i] });
const own = { contour: geojsonvt(JSON.parse(fs.readFileSync(tmp + '/contours.json')), { maxZoom: 14, indexMaxZoom: 10, indexMaxPoints: 0, tolerance: 3, extent: 4096, buffer: 64 }),
  trail: geojsonvt(JSON.parse(fs.readFileSync(tmp + '/trails.json')), { maxZoom: 14, indexMaxZoom: 10, indexMaxPoints: 0, tolerance: 2, extent: 4096, buffer: 64, lineMetrics: false }) };
const mine = (n, z, x, y, keep) => { const t = own[n].getTile(z, x, y); if (!t) return null; const f = t.features.filter(f => keep(f.tags)).map(f => ({ type: f.type, properties: f.tags, loadGeometry: () => f.geometry.map(r => r.map(p => ({ x: p[0], y: p[1] }))) })); return f.length ? { extent: 4096, f } : null; };

const pack = tiles => { const idx = {}; let at = 0; const B = []; for (const [k, d] of tiles) { idx[k] = [at, d.length]; B.push(d); at += d.length; } const j = Buffer.from(JSON.stringify(idx)), h = Buffer.alloc(4); h.writeUInt32LE(j.length); return Buffer.concat([h, j, ...B]); };
fs.rmSync(out + '/p', { recursive: true, force: true }); fs.mkdirSync(out + '/p', { recursive: true });
const groups = {}, put = (g, k, d) => (groups[g] ??= []).push([k, d]);
const base = new PMTiles(new Disk(raw + '/tt.pmtiles')), hills = new PMTiles(new Disk(raw + '/hills.pmtiles')); const seen = {};
for (let z = 5; z <= 14; z++) for (let x = X(BOX[0], z); x <= X(BOX[2], z); x++) for (let y = Y(BOX[3], z); y <= Y(BOX[1], z); y++) {
  const r = await base.getZxy(z, x, y); if (!r) continue; const v = new VectorTile(new Pbf(new Uint8Array(r.data))), L = {};
  for (const n in PICK) { const l = v.layers[n]; if (!l) continue; const f = []; for (let i = 0; i < l.length; i++) { const g = l.feature(i), p = PICK[n](g.properties, z); if (p) { f.push({ type: g.type, properties: p, loadGeometry: () => g.loadGeometry() }); const s = n + ':' + p.k; seen[s] = (seen[s] || 0) + 1; } } if (f.length) L[n] = wrap(n, { extent: l.extent, f }); }
  if (v.layers.earth) { const c = coast(v.layers.earth); if (c) { L.coast = c; const s = soft(c); if (s) L.ripple = s; } }
  if (z >= 11) { const c = mine('contour', z, x, y, t => z > 12 || t.e % 100 === 0); if (c) L.contour = wrap('contour', c); } if (z >= 10) { const c = mine('trail', z, x, y, () => true); if (c) L.trail = wrap('trail', c); }
  const water = Object.keys(L).join() === 'water' && [...Array(L.water.length).keys()].every(i => L.water.feature(i).properties.k === 'sea'); if (water && z > 10) { put(`${x >> (z - 10)}-${y >> (z - 10)}`, `${z}/${x}/${y}`, Buffer.alloc(0)); continue; }   // open sea: nothing to send, the app draws it
  if (!Object.keys(L).length) continue; const d = Buffer.from(vtpbf({ layers: L })); put(z <= 10 ? 'base' : `${x >> (z - 10)}-${y >> (z - 10)}`, `${z}/${x}/${y}`, d); }
let sum = 0; const list = {};
for (const g in groups) { if (groups[g].every(([, d]) => !d.length)) continue; const b = zlib.gzipSync(pack(groups[g]), { level: 9 }); fs.writeFileSync(`${out}/p/${g}.bin`, b); sum += b.length; list[g] = Math.round(b.length / 1024); }
const H = {}; for (let z = 7; z <= 11; z++) for (let x = X(BOX[0], z); x <= X(BOX[2], z); x++) for (let y = Y(BOX[3], z); y <= Y(BOX[1], z); y++) { const r = await hills.getZxy(z, x, y); if (r) (H[z <= 9 ? 'h-base' : `h-${x >> (z - 9)}-${y >> (z - 9)}`] ??= []).push([`${z}/${x}/${y}`, Buffer.from(r.data)]); }
for (const g in H) { if (g !== 'h-base' && H[g].reduce((a, [, d]) => a + d.length, 0) < 9000) continue; const b = pack(H[g]); fs.writeFileSync(`${out}/p/${g}.bin`, b); sum += b.length; list[g] = Math.round(b.length / 1024); }
fs.writeFileSync(out + '/packs.json', JSON.stringify({ build: fs.readFileSync(raw + '/build.txt', 'utf8').trim(), kb: list })); console.log(list, (sum / 1048576).toFixed(1) + ' MB in all'); console.log(seen);
