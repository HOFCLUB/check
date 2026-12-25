# Everybody's shadow, worked out beforehand: python3 shadow.py [scene ...]   (after build.js)   Writes art/v1/<scene>-shadow.txt
# On the ground a shadow is one clean shape: the person's outline laid down, with a round pen gone round it so no crease of a shirt shows. Doing that for every picture was half of all the work a phone had to do.
# One line a drawing, in fiftieths of a body unit, measured from between the feet
import re, sys, json, gzip, struct, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage as N
from skimage import measure
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(H, '../../art/v1'); K = 7
def load(n):
    b = open(os.path.join(ART, n + '.bin'), 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b; hl = struct.unpack_from('<I', b)[0]; h = json.loads(b[4:4 + hl]); return h, b, 4 + hl
def shapes(b, p):
    n = b[p]; p += 1
    for _ in range(n):
        c, m = b[p], b[p + 1]; p += 2; R = []
        for _ in range(m):
            q, x, y = struct.unpack_from('<Hhh', b, p); p += 6; P = [(x, y)]
            for _ in range(q - 1):
                dx = struct.unpack_from('b', b, p)[0]; p += 1
                if dx == -128: dx, dy = struct.unpack_from('<hh', b, p); p += 4
                else: dy = struct.unpack_from('b', b, p)[0]; p += 1
                x += dx; y += dy; P.append((x, y))
            R.append(P)
        yield c, R
def one(a):
    n, sk, sq, pen = a; h, b, B = load(n); kind = [2 if int(q.split('|')[1]) in (2, 5) else 0 for q in h['pal']]; q_, ox, fy = h['q'], h['ox'], h['h'] - h['oy']; out = []
    for at in h['at']:
        L = [(c, [np.array(P, float) / q_ for P in R]) for c, R in shapes(b, B + at) if kind[c] < 2]; L = [[np.stack([P[:, 0] - ox - sk * (P[:, 1] - fy), -sq * (P[:, 1] - fy)], 1) for P in R] for _, R in L]; A = np.vstack([P for R in L for P in R]) if L else np.zeros((0, 2))
        if not len(A): out.append(''); continue
        o = A.min(0) - pen - 1; W, Z = [int(np.ceil(v)) for v in (A.max(0) - o + pen + 1) * K]; M = np.zeros((Z, W), bool)
        for R in L:   # the holes of one shape stay holes, and shapes lie on each other
            im = np.zeros((Z, W), bool)
            for P in R: i = Image.new('1', (W, Z)); ImageDraw.Draw(i).polygon([tuple(v) for v in ((P - o) * K)], fill=1); im ^= np.array(i)
            M |= im
        d = N.distance_transform_edt(~M); F = np.clip(pen / 2 * K - d + .5, 0, 1); s = ''
        for C in measure.find_contours(np.pad(F, 1), .5):
            C = C[:, ::-1] - 1; ar = abs(np.sum(C[:-1, 0] * C[1:, 1] - C[1:, 0] * C[:-1, 1])) / 2
            if ar < (1.6 * K) ** 2: continue
            C = measure.approximate_polygon(C, .11 * K); C = np.round((C / K + o) * 50).astype(int)[:-1]
            if len(C) < 3: continue
            D = np.diff(C, axis=0); s += f'M{C[0][0]} {C[0][1]}l' + ' '.join(f'{x} {y}' for x, y in D).replace(' -', '-') + 'z'
        out.append(s)
    return n, '\n'.join(out)
if __name__ == '__main__':
    S = json.loads(re.search(r'const S = (\{.*?\}), CLIPS = ', open(os.path.join(H, 'out/posters.js')).read(), re.S)[1]); want = sys.argv[1:]
    with ProcessPoolExecutor() as X:
        for k, D in S.items():
            sh = D.get('shadow')
            if not sh or (want and k not in want): continue
            J = {}
            for c in D['cast'][0]:
                o = c[5] if len(c) > 5 and c[5] else {}
                if o.get('hide') or o.get('noshadow') or o.get('go') or o.get('up'): continue
                for n in ([q[1] for q in o['act']['k']] if o.get('act') else [c[0]]):
                    v = (sh['sk'] if o.get('sk') is None else o['sk'], o.get('sq') or sh['sq'], sh.get('pen') or 2)
                    if J.get(n, v) != v: print('two different shadows for', n, 'in', k)
                    J[n] = v
            t = ''.join(f'\n~{n}\n{s}' for n, s in X.map(one, [(n, *v) for n, v in J.items()])); open(os.path.join(ART, k + '-shadow.txt'), 'w').write(t); print(k, len(J), 'people', round(len(gzip.compress(t.encode())) / 1e3), 'KB on the way', flush=True)
