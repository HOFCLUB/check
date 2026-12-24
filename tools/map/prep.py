"""Step 1 of the Escapaid map. Reads the raw files the map job saves (branch map-data) and writes what the app shows:
  <out>/places.json   the places, cleaned, ranked and matched to their region
  <out>/areas.json    the regions, simplified, for "how much of T&T have you seen"
  <tmp>/contours.json, <tmp>/trails.json   lines that build.mjs puts into the map tiles
Usage: python3 prep.py <raw folder> <tmp folder> <out folder>     The words and choices live in fix.json, so a place can be renamed or hidden there."""
import sys, json, re, math, io, unicodedata
import numpy as np
raw, tmp, out = sys.argv[1:4]
FIX = json.load(open(__file__.rsplit('/', 1)[0] + '/fix.json'))
load = lambda n: json.load(open(f'{raw}/{n}.json'))
dump = lambda p, d: json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', s.replace('’', "'")).encode('ascii', 'ignore').decode().lower()).strip()

# ---------- regions ----------
def simplify(p, tol):                       # Douglas-Peucker, no recursion
    p = np.asarray(p, float); keep = np.zeros(len(p), bool); keep[[0, -1]] = True; todo = [(0, len(p) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = p[b] - p[a]; q = p[a + 1:b] - p[a]; n = math.hypot(*d)
        h = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / n if n else np.hypot(q[:, 0], q[:, 1]); i = int(h.argmax())
        if h[i] > tol: keep[a + 1 + i] = True; todo += [(a, a + 1 + i), (a + 1 + i, b)]
    return p[keep]
def inside(pt, ring):
    x, y = pt; r = np.asarray(ring); x0, y0, x1, y1 = r[:-1, 0], r[:-1, 1], r[1:, 0], r[1:, 1]; c = (y0 > y) != (y1 > y)
    return bool((x < (x1 - x0)[c] * (y - y0[c]) / (y1 - y0)[c] + x0[c]).sum() % 2)
regions = []
for f in load('areas')['features']:
    n = f['properties']['name'] or ''
    if n in FIX['regions']: regions.append({'id': norm(n).replace(' ', '-'), 'name': FIX['regions'][n], 'rings': [p[0] for p in f['geometry']['coordinates']]})
def region(at):
    for r in regions:
        if any(inside(at, g) for g in r['rings']): return r['id']
    best = min(regions, key=lambda r: min(np.hypot(np.asarray(g)[:, 0] - at[0], np.asarray(g)[:, 1] - at[1]).min() for g in r['rings']))   # just off the coast: the nearest one
    d = min(np.hypot(np.asarray(g)[:, 0] - at[0], np.asarray(g)[:, 1] - at[1]).min() for g in best['rings']); return best['id'] if d < .09 else None
feats = []
for r in regions:
    rings = sorted((simplify(g, .0011) for g in r['rings']), key=len, reverse=True); rings = [g for g in rings if len(g) > 7][:14]
    big = max(r['rings'], key=len); c = np.asarray(big).mean(0)
    feats.append({'type': 'Feature', 'id': len(feats) + 1, 'properties': {'id': r['id'], 'name': r['name']}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 4), round(y, 4)] for x, y in g]] for g in rings]}})

# ---------- places ----------
hide = [re.compile(x, re.I) for x in FIX['hide']]; only = {k: {norm(n) for n in v} for k, v in FIX['only'].items()}; top = {norm(n): i for i, L in ((1, FIX['rank1']), (2, FIX['rank2'])) for n in L}
places = []
for p in load('places') + FIX['add']:
    n = p.get('name', '').strip(); k = p['k']
    if not n or p.get('access') in ('private', 'no', 'students;staff', 'permit'): continue
    if p['id'] in FIX['drop'] or any(h.search(n) for h in hide): continue
    if k in only and norm(n) not in only[k]: continue
    n = FIX['name'].get(p['id'], FIX['name'].get(n, n)); k = FIX['kind'].get(p['id'], FIX['kind'].get(n, k)); k = FIX['same'].get(k, k)
    q = {'id': p['id'], 'n': n, 'k': k, 'at': [round(v, 5) for v in p['at']], 'r': region(p['at']), 'z': top.get(norm(n), 2 if ('wikidata' in p and k in ('beach', 'waterfall', 'reserve', 'heritage')) else FIX['level'].get(k, 4))}
    for a, b in (('ele', 'e'), ('fee', 'fee'), ('opening_hours', 'hrs'), ('alt_name', 'aka'), ('loc_name', 'aka')):
        if p.get(a) and b not in q: q[b] = p[a]
    if 'e' in q:
        try: q['e'] = round(float(re.sub(r'[^0-9.]', '', q['e'])))
        except ValueError: q.pop('e')
    places.append(q)
places.sort(key=lambda p: (p['z'], FIX['order'].index(p['k']) if p['k'] in FIX['order'] else 99)); seen = []; dup = 0
for p in places:                            # the same place drawn twice, or a beach and its bay: keep the better one
    w = norm(p['n']); base = re.sub(r'\b(beach|bay|waterfalls?|falls|mud volcano|the|la|el|mount|mt|st|saint|point|forest reserve|park)\b', '', w).strip()
    if any((w == a or (base and base == b)) and math.hypot(p['at'][0] - c[0], p['at'][1] - c[1]) < (.03 if w == a else .02) and (w == a or {p['k'], k} <= {'beach', 'bay'} or p['k'] == k) for a, b, c, k, _ in seen): dup += 1; continue
    seen.append((w, base, p['at'], p['k'], p))
places = [s[4] for s in seen]; dump(f'{out}/places.json', {'places': places}); dump(f'{out}/areas.json', {'type': 'FeatureCollection', 'features': feats})
n = {}
for p in places: n[p['k']] = n.get(p['k'], 0) + 1
print(len(places), 'places,', dup, 'doubles dropped', n); print('no region:', [p['n'] for p in places if not p['r']]); print('rank 1:', len([1 for p in places if p['z'] == 1]), 'not found:', [x for x in top if x not in {norm(p['n']) for p in places}])

# ---------- trails: named paths people walk, never private or informal ones ----------
yes = re.compile(FIX['trails']['yes'], re.I); no = re.compile(FIX['trails']['no'], re.I); T = []
for f in load('trails')['features']:
    p = f['properties']; n = p.get('name', '')
    if not n or p.get('access') in ('private', 'no') or p.get('informal') == 'yes' or not yes.search(n) or no.search(n): continue
    T.append({'type': 'Feature', 'properties': {'name': FIX['name'].get(n, n)}, 'geometry': f['geometry']})
dump(f'{tmp}/trails.json', {'type': 'FeatureCollection', 'features': T}); print(len(T), 'trail pieces', sorted({f['properties']['name'] for f in T}))

# ---------- contour lines from the hills, every 50 m, heavier every 200 m ----------
from PIL import Image; import contourpy
from pmtiles.reader import Reader, MmapSource
Z = 11; r = Reader(MmapSource(open(f'{raw}/hills.pmtiles', 'rb'))); X = lambda l: int((l + 180) / 360 * 2 ** Z); Y = lambda l: int((1 - math.asinh(math.tan(math.radians(l))) / math.pi) / 2 * 2 ** Z)
x0, x1, y0, y1 = X(-62.05), X(-60.45), Y(11.4), Y(9.95); S = 512; H = np.zeros(((y1 - y0 + 1) * S, (x1 - x0 + 1) * S), 'f4')
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        b = r.get(Z, x, y)
        if b: a = np.asarray(Image.open(io.BytesIO(b)).convert('RGB').resize((S, S))).astype('f4'); H[(y - y0) * S:(y - y0 + 1) * S, (x - x0) * S:(x - x0 + 1) * S] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
from scipy.ndimage import gaussian_filter
H = gaussian_filter(np.clip(H, 0, None), 1.1); lon = lambda px: (x0 + px / S) / 2 ** Z * 360 - 180; lat = lambda py: np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (y0 + py / S) / 2 ** Z))))
C = []; g = contourpy.contour_generator(z=H, name='serial')
for e in range(50, int(H.max()) + 1, 50):
    for L in g.lines(e):
        if len(L) < 26: continue
        L = simplify(L, .45); C.append({'type': 'Feature', 'properties': {'e': e, 'i': int(e % 200 == 0)}, 'geometry': {'type': 'LineString', 'coordinates': [[round(float(lon(a + .5)), 5), round(float(lat(b + .5)), 5)] for a, b in L]}})
dump(f'{tmp}/contours.json', {'type': 'FeatureCollection', 'features': C}); print('highest', H.max(), 'contours', len(C), 'points', sum(len(f['geometry']['coordinates']) for f in C))

# ---------- the rest of the world, light, for when you zoom all the way out (world.json is Natural Earth, public domain) ----------
import os
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../world.json'))); s, t = W['transform']['scale'], W['transform']['translate']; arcs = []
for a in W['arcs']:
    x = y = 0; L = []
    for dx, dy in a: x += dx; y += dy; L.append((x * s[0] + t[0], y * s[1] + t[1]))
    arcs.append(simplify(L, .035) if len(L) > 2 else np.asarray(L))
def ring(ids):
    P = []
    for i in ids: a = arcs[i] if i >= 0 else arcs[~i][::-1]; P += [tuple(p) for p in (a if not P else a[1:])]
    return [[round(float(x), 2), round(float(y), 2)] for x, y in P]
LONG = {'St. Vin. and Gren.': 'St Vincent and the Grenadines', 'Antigua and Barb.': 'Antigua and Barbuda', 'Dominican Rep.': 'Dominican Republic', 'St. Kitts and Nevis': 'St Kitts and Nevis', 'Saint Lucia': 'St Lucia', 'W. Sahara': 'Western Sahara', 'S. Geo. and the Is.': 'South Georgia', 'Eq. Guinea': 'Equatorial Guinea', 'Bosnia and Herz.': 'Bosnia and Herzegovina', 'Central African Rep.': 'Central African Republic', 'Dem. Rep. Congo': 'DR Congo', 'Czechia': 'Czech Republic', 'Fr. Polynesia': 'French Polynesia', 'N. Cyprus': 'Northern Cyprus', 'S. Sudan': 'South Sudan', 'St-Barthélemy': 'St Barthélemy', 'St-Martin': 'St Martin', 'United States of America': 'United States'}
full = lambda n: re.sub(r'\bIs\.', 'Islands', LONG.get(n, n)).replace('St. ', 'St ')
CAR = {'308', '052', '662', '670', '212', '028', '659', '500', '388', '332', '214', '192', '044', '630', '328', '740', '533', '531', '660', '092', '850', '136', '796', '084', '534', '663', '652'}   # the Caribbean: next in line, so their labels say "Not charted yet"
F = []
for i, c in enumerate(W['objects']['countries']['geometries']):
    if c['type'] is None or 'arcs' not in c: continue
    polys = [c['arcs']] if c['type'] == 'Polygon' else c['arcs']; R = [[ring(r) for r in p] for p in polys]; R = [p for p in R if len(p[0]) > 3]
    if not R: continue
    big = np.asarray(max((p[0] for p in R), key=lambda r: np.ptp([q[0] for q in r]) * np.ptp([q[1] for q in r])))
    F.append({'type': 'Feature', 'id': i + 1, 'properties': {'id': c.get('id'), 'name': full(c['properties']['name']), **({'car': 1} if str(c.get('id')) in CAR else {}), 'c': [round(float((big[:, 0].max() + big[:, 0].min()) / 2), 1), round(float((big[:, 1].max() + big[:, 1].min()) / 2), 1)], 's': round(float(np.ptp(big[:, 0]) * np.ptp(big[:, 1])))}, 'geometry': {'type': 'MultiPolygon', 'coordinates': R}})
dump(f'{out}/world.json', {'type': 'FeatureCollection', 'features': F}); print(len(F), 'countries', os.path.getsize(f'{out}/world.json') // 1024, 'KB')
