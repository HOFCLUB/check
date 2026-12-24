# Turns the colour maps from labels.js into outlines: python3 trace.py folder name out.bin
# Every shape is traced smoothly, slipped a little under its neighbour so no gaps show, and packed small.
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
def corners(p, r):         # the player draws soft curves between points, so real corners get two extra points to stay crisp
    n = len(p); out = []
    for i in range(n):
        a, b, c = p[i - 1], p[i], p[(i + 1) % n]; u, v = b - a, c - b; lu, lv = np.hypot(*u), np.hypot(*v)
        if lu < 1e-6 or lv < 1e-6: continue
        turn = abs(np.arctan2(u[0] * v[1] - u[1] * v[0], u @ v))
        if turn > .5 and lu > 2.4 * r: out.append(b - u / lu * r)
        elif lu > 9 * r and turn > .12: out.append(b - u / lu * lu * .3)
        out.append(b)
        if turn > .5 and lv > 2.4 * r: out.append(b + v / lv * r)
        elif lv > 9 * r and turn > .12: out.append(b + v / lv * lv * .3)
    return np.array(out)
def one(a):
    d, nm, f, J = a; W, H, R = J['W'], J['H'], J['R']; L = np.fromfile(f'{d}/{nm}-{f:03d}.lab', np.uint8).reshape(H, W); K = [int(c.split('|')[1]) for c in J['pal']]; TL = J.get('tol') or 1
    ys, xs = np.where(L); y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7; L = L[y0:y1, x0:x1].copy()
    small = R * R * .5 * TL; bad = np.zeros(L.shape, bool)      # crumbs join whatever is next to them
    for v in np.unique(L):
        lab, n = N.label(L == v)
        if n > 1 or v: sz = N.sum(L == v, lab, range(n + 1)); k = K[v - 1] if v else 0; lim = small * (4 if k == 2 else .5 if k == 5 else 3 if k == 3 else 1); bad |= (sz < lim)[lab] & (lab > 0)
    if bad.any(): i = N.distance_transform_edt(bad, return_distances=False, return_indices=True); L = L[i[0], i[1]]
    vals = [v for v in np.unique(L) if v]; area = {v: (L == v).sum() for v in vals}; vals.sort(key=lambda v: (ORDER[K[v - 1]], -area[v])); rank = np.zeros(256, int)
    for i, v in enumerate(vals): rank[v] = i + 1
    RK = rank[L]; out = bytearray([len(vals)]); pts = 0
    pad = lambda m: np.pad(m, 3)
    for v in vals:
        m = L == v; m2 = m | (N.binary_dilation(m, iterations=max(2, round(R * .35))) & (RK > rank[v])); fine = K[v - 1] in (2, 3, 5) or area[v] < R * R * 6; g = N.gaussian_filter(pad(m2).astype(np.float32), (.9 if fine else 1.7) * R / 8)
        cs = []
        for c in measure.find_contours(g, .5):
            if len(c) < 8: continue
            c = c[:-1] - 3; s = (1.2 if fine else 3.2) * R / 8 * TL ** .5; c = np.stack([N.gaussian_filter1d(c[:, 1], s, mode='wrap'), N.gaussian_filter1d(c[:, 0], s, mode='wrap')], 1)
            ar = abs(np.dot(c[:, 0], np.roll(c[:, 1], 1)) - np.dot(c[:, 1], np.roll(c[:, 0], 1))) / 2
            if ar < small * .5: continue
            c = corners(simp(c, (.34 if fine else .5) * R / 8 * TL), 2.6 * R / 8); c = np.round((c + [x0 + .5, y0 + .5]) / R * Q).astype(int); cs.append(c)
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
    H = {'n': J['n'], 'pp': J['pp'], 's': J['secs'], 'w': J['W'] / J['R'], 'h': J['H'] / J['R'], 'ox': J['ox'], 'oy': J['oy'], 'q': Q, 'pal': J['pal'], 'at': []}; b = bytearray(); H.update({k: J[k] for k in ('hd', 'hn') if J.get(k)})
    for r, _ in R: H['at'].append(len(b)); b += r
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); z = gzip.compress(struct.pack('<I', len(h)) + bytes(h) + bytes(b), 9, mtime=0); open(o, 'wb').write(z); print(nm, len(z) // 1024, 'KB zipped,', sum(q for _, q in R) // len(R), 'points a drawing')
