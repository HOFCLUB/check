"""One clean front-crawl stroke from a recorded swimmer (CMU subject 126): body roll, both arms, the head. Legs are ours (see figures.js): the recording was made on a bench. python3 swim.py <cmu folder> swim.json"""
import sys, json, numpy as np
from study import load, P, nz
G, X, dt = load(sys.argv[1] + '/126/126_12.bvh'); n = len(X['Hips']); a, b = int(1.5 / dt), int(16 / dt); I = np.arange(a, b); sp = X['Neck1'] - X['Hips']; fw = sp[I].mean(0); fw[1] = 0; fw = nz(fw); up = np.array([0, 1., 0]); B = np.stack([fw, up, np.cross(fw, up)]); m = {k: B @ v @ P for k, v in G.items()}; x = {k: v @ B.T for k, v in X.items()}
rw = (x['RightHand'] - x['RightArm'])[I]; lw = (x['LeftHand'] - x['LeftArm'])[I]; s = rw[:, 1] - lw[:, 1]; best = min((np.abs(s[T:] - s[:-T]).mean() / np.abs(s).mean(), T) for T in range(int(.9 / dt), int(3.2 / dt))); T = best[1]; print('stroke', round(T * dt, 2), 's, misfit', round(best[0], 3), 'right hand x', rw[:, 0].min().round(1), rw[:, 0].max().round(1), 'y', rw[:, 1].min().round(1), rw[:, 1].max().round(1))
ph = 2 * np.pi * (I - I[0]) / T; H = 6; F = lambda p: np.stack([np.ones(len(p))] + [f(p * k) for k in range(1, H + 1) for f in (np.cos, np.sin)], 1); A, O = F(ph), F(np.arange(64) / 64 * 2 * np.pi); fit = lambda y: O @ np.linalg.lstsq(A, y, rcond=None)[0]
def rf(M): c = fit(M[I].reshape(len(I), 9)).reshape(64, 3, 3); u, _, w = np.linalg.svd(c); return u @ w
o = dict(T=T * dt, MP=rf(m['Hips']), MC=rf(m['Spine1']), MH=rf(m['Head']))
for q, Q in (('R', 'Right'), ('L', 'Left')): o['up' + q] = nz(fit(nz(x[Q + 'ForeArm'] - x[Q + 'Arm'])[I])); o['fo' + q] = nz(fit(nz(x[Q + 'Hand'] - x[Q + 'ForeArm'])[I])); o['pa' + q] = rf(m[Q + 'Hand'])
roll = np.degrees(np.arctan2(-o['MC'][:, 1, 2], o['MC'][:, 2, 2])); print('chest roll', roll.min().round(), roll.max().round(), 'spine pitch', np.degrees(np.arcsin(o['MC'][:, 1, 1])).mean().round()); json.dump({k: np.round(v, 4).tolist() if isinstance(v, np.ndarray) else v for k, v in o.items()}, open(sys.argv[2], 'w'), separators=(',', ':'))
for i in range(0, 64, 8): print(i, 'R up', o['upR'][i].round(2), 'fo', o['foR'][i].round(2), 'L up', o['upL'][i].round(2), 'fo', o['foL'][i].round(2))
