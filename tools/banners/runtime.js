/* Banner art for events: one painted, moving scene for each kind of event, in three lights. MADE BY tools/banners (npm-free: node tools/banners/build.js). Change the art there, not here.
   EscScenes.html('swim', { starts: '6:30 AM' }) gives the picture; put it inside any box with position: relative and it fills it, whatever the shape: phone card, square, iPad or a wide header.
   EscScenes.kind(event) works out which one fits. Scenery moves with transform and opacity, people play on small canvases; it all stops off screen, and stops when the phone asks for less motion. */
window.EscScenes = (() => {
const DIR = '/*DIR*/', S = /*LAYERS*/{};
const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
/* the light follows the clock: sunrise and late afternoon are golden, then day, then night. No time yet: whatever suits the scene. */
const DEF = { hike: 'day', swim: 'day', beach: 'day', fitness: 'day' };
const light = (t, k) => { const m = /(\d{1,2})(?::(\d\d))?\s*([ap])\.?m/i.exec(t || ''); if (!m) return DEF[k] || 'gold'; const x = (+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + +(m[2] || 0); return x < 315 || x >= 1110 ? 'night' : x < 390 || x >= 930 ? 'gold' : 'day'; };
const BG = { day: '#8CCBCB,#FBD9C4', gold: '#D9512F,#FFB357', night: '#0B2442,#1F6A7C' };
const FOCUS = { ride: 44, swim: 40, hike: 52, run: 58, explore: 47, wellness: 53, beach: 50 };   // where the main person stands, so a narrow box keeps them in frame
const CAM = [55, 60];   // the point the camera moves toward
function layer(i, k, l, o) { const [f, n, x, y, w, h, m, e = {}] = i; if (e.off) return ''; const [mv, a, b] = m.split(':'), u = `background-image:url('${BASE}${DIR}/${k}-${l}-${f}.webp')`, at = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
  if (mv === 'loop') return `<i class="d-l" style="${u};--d:${a}s">${e.falls ? e.falls.map(([p, q, r, s]) => [0, 1].map(c => `<b class="d-f" style="left:${(p / 12 + c * 50).toFixed(2)}%;top:${(q / 2.32).toFixed(2)}%;width:${(r / 12).toFixed(2)}%;height:${(s / 2.32).toFixed(2)}%"><i style="background-image:url('${BASE}${DIR}/${k}-${l}-fall.webp')"></i></b>`).join('')).join('') : ''}</i>`;
  if (mv === 'strip') { const s = `<canvas class="d-c" data-f="${f}" data-n="${n}" data-r="${e.r || 1}" data-k="${e.fr || n * (e.r || 1)}" data-d="${a}" data-o="${b || 0}"${e.pp ? ' data-pp="1"' : ''} style="${e.wrap ? 'left:0;top:0;width:100%;height:100%' : at}"></canvas>`; return e.wrap ? `<i class="d-w ${e.wrap}" style="${at}">${s}</i>` : s; }
  if (mv === 'halo' || mv === 'note') return `<i class="d-p d-${mv}" style="${at};${u};animation-delay:-${a}s;--g:${b || 1}"></i>`;
  const org = /^near/.test(mv) ? `;transform-origin:${((CAM[0] - x) / w * 100).toFixed(1)}% ${((CAM[1] - y) / h * 100).toFixed(1)}%` : '';
  return e.inner ? `<i class="d-p d-${mv}" style="${at}${org}"><b class="d-in d-${e.inner}" style="${u}"></b></i>` : `<i class="d-p${mv === 'still' ? '' : ' d-' + mv}" style="${at};${u}${org}"></i>`; }
function html(k, o = {}) { if (!S[k]) k = S.explore ? 'explore' : Object.keys(S)[0]; const l = o.light || light(o.starts, k), D = S[k][l] || {}, L = S[k].L.map((i, n) => D[n] ? [i[0], i[1], ...D[n], ...i.slice(6)] : i), files = [...new Set(L.map(i => i[0]))];
  return `<div class="ds ds-${k} t-${l}${o.flip ? ' fl' : ''}" style="background:linear-gradient(${BG[l]})" aria-hidden="true"><span hidden>${files.map(f => `<img alt="" src="${BASE}${DIR}/${k}-${l}-${f}.webp">`).join('')}</span><div class="ds-s" style="--fx:${o.flip ? 100 - (FOCUS[k] || 50) : FOCUS[k] || 50}%">${L.map(i => layer(i, k, l, o)).join('')}</div></div>`; }
/* The people: one small canvas each, showing one drawing at a time from their strip. (Sliding the whole strip about in CSS made phones hold huge layers, and parts of people went missing.)
   One clock drives them all. Nothing is drawn for a card you can't see, and with less motion switched on they hold still. */
const live = new Set(), calm = matchMedia('(prefers-reduced-motion:reduce)'); let going = 0; const api = {};
const step = () => { going = 0; const now = (api.clock === undefined ? document.timeline.currentTime : api.clock) / 1000; for (const p of live) { if (!p.c.isConnected) { live.delete(p); continue; } if (p.last >= 0 && (calm.matches || p.c.closest('.ds-off,.ds-no'))) continue; const N = p.k; let u = calm.matches ? p.o : now / p.d + p.o, f; if (p.pp) { u = ((u % 2) + 2) % 2; f = Math.min(N - 1, Math.floor((u < 1 ? u : 2 - u) * N)); } else f = Math.floor((((u % 1) + 1) % 1) * N); if (f === p.last) continue; p.last = f; p.x.clearRect(0, 0, p.w, p.h); p.x.drawImage(p.im, (f % p.n) * p.w, Math.floor(f / p.n) * p.h, p.w, p.h, 0, 0, p.w, p.h); } if (live.size && !going) going = requestAnimationFrame(step); };
const wake = () => { if (!going) going = requestAnimationFrame(step); }; calm.addEventListener && calm.addEventListener('change', wake);
const people = d => { d.querySelectorAll('canvas').forEach(c => { const im = [...d.querySelectorAll('span img')].find(i => i.src.endsWith('-' + c.dataset.f + '.webp')); if (!im || !im.naturalWidth || c.dataset.on) return; c.dataset.on = 1; const n = +c.dataset.n, r = +c.dataset.r, w = c.width = Math.round(im.naturalWidth / n), h = c.height = Math.round(im.naturalHeight / r); live.add({ k: +c.dataset.k, c, x: c.getContext('2d'), im, n, r, w, h, d: +c.dataset.d, o: +c.dataset.o, pp: +c.dataset.pp, last: -1 }); }); wake(); };
/* it fades in once every layer has arrived, so nobody sees it being put together */
const seen = e => { const d = e.target.closest && e.target.tagName === 'IMG' && e.target.closest('.ds'); if (!d || d.classList.contains('on') || ![...d.querySelectorAll('span img')].every(i => i.complete)) return; const big = [...d.querySelectorAll('canvas')].map(c => [...d.querySelectorAll('span img')].find(i => i.src.endsWith('-' + c.dataset.f + '.webp'))).filter(Boolean); Promise.all(big.map(i => i.decode ? i.decode().catch(() => 0) : 0)).then(() => { people(d); d.classList.add('on'); }); };
document.addEventListener('load', seen, true); document.addEventListener('error', seen, true);
const BEACH = /\bbeach(es)?\b|\bpigeon point\b|\bstore bay\b/i, TOUR = /\btour\b|\bcaves?\b|heritage|treasure|\bisland\b/i, SAME = { race: 'run', challenge: 'fitness', event: 'explore' };
/* which picture suits this event: its type first, then a couple of words in its name */
const kind = e => { let c = e.category || e.cat || e.kind || 'other'; const t = String(e.title || e.name || ''); c = SAME[c] || c; if (c === 'other') return BEACH.test(t) && !TOUR.test(t) ? 'beach' : 'explore'; return S[c] ? c : 'explore'; };
return Object.assign(api, { html, kind, light, BEACH, TOUR, list: ['hike', 'run', 'swim', 'beach', 'ride', 'fitness', 'sport', 'wellness', 'explore'] });
})();
