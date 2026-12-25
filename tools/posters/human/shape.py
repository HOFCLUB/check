"""The outside of somebody's chest and back, clothes and all, for hair to lie on. Measured on the finished figure, in the chest's own space: for every height and every way round, how far out the surface is.
python3 shape.py poses.json shapes/name.json   (poses.js makes the first; hair.js reads the second)"""
import sys, json, numpy as np
from scipy.ndimage import gaussian_filter
from human import *
J = json.load(open(sys.argv[1])); hu = Dressed(J['K']); NA, Y0, Y1 = 48, -6, 23; n = len(J['fr']); M = np.zeros((Y1 - Y0 + 1, NA)); C = np.zeros_like(M)
tor = (np.maximum(hu.armR, hu.armL) < .3) & (hu.reg != 5) & (hu.leg_t < .1)
for f in sorted({int(i * n / 6) for i in range(6)}):
    for P in J['fr'][f]['all'][:1]:
        v, _ = hu.pose(P); A = (hu.W @ hu.A.reshape(len(hu.A), 9)).reshape(-1, 3, 3); tr = hu.W @ hu.t; MP, MC = M3(P['MP']), M3(P['MC']); w = np.array(P['hips'], float) + MP @ np.array([0, 6., 0]); S = [(v, tor)] + [(np.einsum('nij,nj->ni', A, g['p']) + tr, tor & (g['f'] > 0)) for g in hu.G if g['n'] in ('top', 'suit', 'short')]
        B = np.zeros_like(M)
        for v, on in S:
            T = hu.T[on[hu.T].all(1)]; q = np.vstack([(v[T] * np.array(k)[:, None]).sum(1) for k in ((1/3, 1/3, 1/3), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7), (.45, .45, .1), (.1, .45, .45), (.45, .1, .45))]); q = (q - w) @ MC; r = np.hypot(q[:, 0], q[:, 2]); a = np.round(np.arctan2(q[:, 2], q[:, 0]) / (2 * np.pi) * NA).astype(int) % NA; y = np.round(q[:, 1]).astype(int) - Y0; k = (y >= 0) & (y < len(M)); np.maximum.at(B, (y[k], a[k]), r[k])
        M += B; C += B > 0
M = np.where(C > 0, M / np.maximum(C, 1), 0)
for y in range(len(M)):   # a gap takes what lies beside it
    z = M[y] > 0
    if z.any() and not z.all(): i = np.where(z)[0]; M[y] = np.interp(np.arange(NA), np.concatenate([i - NA, i, i + NA]), np.tile(M[y][i], 3))
for y in range(len(M)):
    if not M[y].any(): M[y] = M[min((k for k in range(len(M)) if M[k].any()), key=lambda k: abs(k - y))]
M = np.maximum(M, gaussian_filter(M, (1, 1.2), mode=('nearest', 'wrap'))) * .5 + gaussian_filter(M, (1, 1.2), mode=('nearest', 'wrap')) * .5; M = gaussian_filter(M, (.6, .7), mode=('nearest', 'wrap'))
json.dump({'y0': Y0, 'n': NA, 'R': [[round(float(q), 2) for q in r] for r in M]}, open(sys.argv[2], 'w'), separators=(',', ':'))
print(J['name'], 'front', [round(float(M[y - Y0, 0]), 1) for y in (0, 6, 10, 14, 18, 21)], 'side', [round(float(M[y - Y0, NA // 4]), 1) for y in (0, 6, 10, 14, 18, 21)])
