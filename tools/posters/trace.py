# Turns the colour maps from labels.js into outlines: python3 trace.py folder name out.bin
# Every shape is traced smoothly, slipped a little under its neighbour so no gaps show, and packed small: only the points where the line really bends are kept. The player rounds the gentle bends and leaves the hard ones sharp (runtime.js, read).
import sys, json, struct, gzip, numpy as np, os
from scipy import ndimage as N
from skimage import measure
from concurrent.futures import ProcessPoolExecutor
Q = 20                     # steps a unit
ORDER = {0: 0, 4: 0, 6: 0, 1: 1, 7: 1, 3: 2, 2: 3, 5: 3}   # flat, shade, light, lines
def simp(p, eps):          # Douglas-Peucker on a closed line
    n = len(p)
    if n < 6: return p
    a = 0; b = int(np.argmax(((p - p[0]) ** 2).sum(1))); keep = np.zeros(n, bool); keep[[a, b]] = True; st = [(a, b), (b, n)]
    P = np.vstack([p, p[:1]])
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        d = P[j] - P[i]; l = np.hypot(*d); q = P[i + 1:j] - P[i]; e = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / l if l > 1e-6 else np.hypot(q[:, 0], q[:, 1]); k = int(e.argmax())
        if e[k] > eps: m = i + 1 + k; keep[m] = True; st += [(i, m), (m, j)]
    return p[keep]
def one(a):
    d, nm, f, J = a; W, H, R = J['W'], J['H'], J['R']; L = np.fromfile(f'{d}/{nm}-{f:03d}.lab', np.uint8).reshape(H, W); K = [int(c.split('|')[1]) for c in J['pal']]; FN = [c.endswith('|f') for c in J['pal']]; TL = J.get('tol') or 1
    ys, xs = np.where(L); y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7; L = L[y0:y1, x0:x1].copy()
    small = R * R * .5 * TL; bad = np.zeros(L.shape, bool)      # crumbs join whatever is next to them
    box = N.find_objects(L)
    for v in np.unique(L):
        if v: sl = box[v - 1]; lab_, n = N.label(L[sl] == v); lab = lab_
        else: sl = (slice(None), slice(None)); lab, n = N.label(L == v)
        if v == 0 and n > 1 and (nm.endswith('-head') or not nm.startswith('ride')):   # a chip of background caught between an arm and a shirt is not a hole, it is a mistake
            sz = np.bincount(lab.ravel(), minlength=n + 1); bad[sl] |= (sz < 5 * R * R)[lab] & (lab > 0)
        if n > 1 or v: sz = np.bincount(lab.ravel(), minlength=n + 1); k = K[v - 1] if v else 0; lim = small * (.12 if v and FN[v - 1] else 1.2 if k == 2 else .5 if k == 5 else 3 if k == 3 else 1.1); bad[sl] |= (sz < lim)[lab] & (lab > 0)
    if bad.any(): i = N.distance_transform_edt(bad, return_distances=False, return_indices=True); L = L[i[0], i[1]]
    vals = [v for v in np.unique(L) if v]; area = {v: (L == v).sum() for v in vals}; vals.sort(key=lambda v: (4 if FN[v - 1] else ORDER[K[v - 1]], -area[v])); rank = np.zeros(256, int)
    for i, v in enumerate(vals): rank[v] = i + 1
    RK = rank[L]; out = bytearray([len(vals)]); pts = 0
    pad = lambda m: np.pad(m, 3); box = N.find_objects(L); X0, Y0, mg = x0, y0, max(2, round(R * .35)) + round(R) + 6; LF, RF = L, RK   # each shape is worked on in its own corner of the sheet
    for v in vals:
        a_, b_ = box[v - 1]; ya, xa = max(0, a_.start - mg), max(0, b_.start - mg); L, RK = LF[ya:a_.stop + mg, xa:b_.stop + mg], RF[ya:a_.stop + mg, xa:b_.stop + mg]; x0, y0 = X0 + xa, Y0 + ya
        m = L == v; m2 = m | (N.binary_dilation(m, iterations=max(2, round(R * .35))) & (RK > rank[v])); fine = K[v - 1] in (2, 3, 5) or area[v] < R * R * 6; ff = FN[v - 1]; g = N.gaussian_filter(pad(m2).astype(np.float32), (.3 if ff else .45 if fine else .6) * R / 8)
        cs = []
        for c in measure.find_contours(g, .5):
            if len(c) < 8: continue
            c = c[:-1] - 3; s = (.35 if ff else .55 if fine else .85) * R / 8 * TL ** .5; c = np.stack([N.gaussian_filter1d(c[:, 1], s, mode='wrap'), N.gaussian_filter1d(c[:, 0], s, mode='wrap')], 1)
            ar = abs(np.dot(c[:, 0], np.roll(c[:, 1], 1)) - np.dot(c[:, 1], np.roll(c[:, 0], 1))) / 2
            if ar < small * (.08 if ff else .5): continue
            c = simp(c, (.2 if ff else .36 if fine else .66) * R / 8 * TL); c = np.round((c + [x0 + .5, y0 + .5]) / R * Q).astype(int); cs.append(c)
        out += struct.pack('<BB', v - 1, len(cs))
        for c in cs:
            pts += len(c); out += struct.pack('<Hhh', len(c), *c[0]); dl = np.diff(c, axis=0)
            for dx, dy in dl:
                if -127 <= dx <= 127 and -127 <= dy <= 127: out += struct.pack('<bb', dx, dy)
                else: out += struct.pack('<bhh', -128, dx, dy)
    return bytes(out), pts
if __name__ == '__main__':
    d, nm, o = sys.argv[1:4]; J = json.load(open(f'{d}/{nm}.json'))
    with ProcessPoolExecutor(2) as p: R = list(p.map(one, [(d, nm, f, J) for f in range(J['n'])]))
    H = {'v': 2, 'n': J['n'], 'pp': J['pp'], 's': J['secs'], 'w': J['W'] / J['R'], 'h': J['H'] / J['R'], 'ox': J['ox'], 'oy': J['oy'], 'q': Q, 'pal': J['pal'], 'at': []}; b = bytearray(); H.update({k: J[k] for k in ('hd', 'hn') if J.get(k)})
    for r, _ in R: H['at'].append(len(b)); b += r
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); z = gzip.compress(struct.pack('<I', len(h)) + bytes(h) + bytes(b), 9, mtime=0); open(o, 'wb').write(z); print(nm, len(z) // 1024, 'KB zipped,', sum(q for _, q in R) // len(R), 'points a drawing')
