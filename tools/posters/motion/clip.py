"""Any recorded moment, ready for our people: standing about, talking, stretching, squatting, swimming. Same source as study.py.
python3 clip.py <cmu folder> clips.json name=file.bvh:start:end[:loop[:fps]] ...   loop: seconds of give at either end to look for a seam (0: play it once, no loop)"""
import sys, json, numpy as np
from study import load, P, nz
def smooth(a, s):
    k = np.exp(-.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum(); r = len(k) // 2; b = np.concatenate([np.repeat(a[:1], r, 0), a, np.repeat(a[-1:], r, 0)]); return np.stack([np.convolve(b[:, i], k, 'valid') for i in range(a.shape[1])], 1)
def ortho(m): u, _, w = np.linalg.svd(m); return u @ w
def clip(f, a, b, loop=0., fps=24, face=None):
    G, X, dt = load(f); n = len(X['Hips']); a, b = int(a / dt), min(n - 1, int(b / dt)); g0, g1 = max(0, a - int((loop + .8) / dt)), min(n, b + int((loop + .1) / dt)); fwd = G['Hips'][a:b, :, 2].mean(0); fwd[1] = 0; fw = nz(fwd); up = np.array([0, 1., 0]); B = np.stack([fw, up, np.cross(fw, up)])
    leg = np.linalg.norm(X['LeftLeg'] - X['LeftUpLeg'], axis=1).mean() + np.linalg.norm(X['LeftFoot'] - X['LeftLeg'], axis=1).mean(); U = 47 / leg; x = {k: smooth(v @ B.T * U, 3) for k, v in X.items()}; m = {k: B @ v @ P for k, v in G.items()}; rs = lambda M: ortho(smooth(M.reshape(n, 9), 4).reshape(n, 3, 3)); mid = (x['LeftUpLeg'] + x['RightUpLeg']) / 2; d = {}
    d['hips'] = mid; d['MP'], d['MC'], d['MH'] = rs(m['Hips']), rs(m['Spine1']), rs(m['Head'])
    for q, Q in (('R', 'Right'), ('L', 'Left')): d['an' + q] = x[Q + 'Foot'] - mid; d['kn' + q] = nz(x[Q + 'Leg'] - (x[Q + 'UpLeg'] + x[Q + 'Foot']) / 2); d['ft' + q] = rs(m[Q + 'Foot']); d['up' + q] = nz(x[Q + 'ForeArm'] - x[Q + 'Arm']); d['fo' + q] = nz(x[Q + 'Hand'] - x[Q + 'ForeArm']); d['ha' + q] = rs(m[Q + 'Hand'])[:, :, 0 if False else 0]; c = np.einsum('nji,nj->ni', m['Spine1'], x[Q + 'Arm'] - x['Spine1']); d['sh' + q] = c - c.mean(0)
    s, e = a, b
    if loop:   # the two moments that look and move most alike
        L = int(loop / dt); w = np.concatenate([d['up' + q] * 9 for q in 'RL'] + [d['fo' + q] * 9 for q in 'RL'] + [d['an' + q] * .5 for q in 'RL'] + [d['hips'] * .5] + [d[k].reshape(n, 9) * 5 for k in ('MP', 'MC', 'MH')], 1); v = np.gradient(w, axis=0) * 18; f_ = np.concatenate([w, v], 1); S = np.arange(max(int(.5 / dt), a - L), a + L, 3); T = np.arange(b - L, min(n - 1, b + L), 3); D = ((f_[S][:, None] - f_[T][None]) ** 2).sum(-1); i, j = np.unravel_index(D.argmin(), D.shape); s, e = S[i], T[j]; mis = float(np.sqrt(D.min()))
    N = int(round((e - s) * dt * fps)); idx = s + np.arange(N + (0 if loop else 1)) / fps / dt; out = {}
    for k, v in d.items():
        r = v.reshape(n, -1); y = np.stack([np.interp(idx, np.arange(n), r[:, i]) for i in range(r.shape[1])], 1)
        if loop:   # the last moments melt into the run-up to the first
            K = int(min(.75, (e - s) * dt / 3) * fps); K = min(K, int((s * dt) * fps) - 1); pre = np.stack([np.interp(s + (np.arange(-K, 0)) / fps / dt, np.arange(n), r[:, i]) for i in range(r.shape[1])], 1); t = np.arange(1, K + 1) / (K + 1); t = (t * t * (3 - 2 * t))[:, None]; y[-K:] = y[-K:] * (1 - t) + pre * t
        y = y.reshape((len(y),) + v.shape[1:]); out[k] = ortho(y) if v.ndim == 3 else nz(y) if k[:2] in ('up', 'fo', 'kn') else y
    for q in 'RL':
        h = out['an' + q][:, 1] + out['hips'][:, 1]; out['lo' + q] = float(np.percentile(h, 6)); on = h < out['lo' + q] + 1; fm = out['ft' + q][on]; out['fp' + q] = [float(np.arcsin(np.clip(fm[:, 1, 0], -1, 1)).mean()), float(np.arctan2(fm[:, 2, 0], fm[:, 0, 0]).mean())]
    lo = min(out['loR'], out['loL']); c = out['hips'].mean(0); out['hips'] = out['hips'] - [c[0], lo, c[2]]; out['loR'] -= lo; out['loL'] -= lo; out['n'] = len(idx); out['secs'] = len(idx) / fps; return out, (f"{s * dt:.2f}-{e * dt:.2f}s" + (f" seam {mis:.1f}" if loop else ''))
if __name__ == '__main__':
    try: R = json.load(open(sys.argv[2]))
    except Exception: R = {}
    for a in sys.argv[3:]:
        n, q = a.split('='); q = q.split(':'); o, s = clip(f'{sys.argv[1]}/{q[0]}', float(q[1]), float(q[2]), float(q[3]) if len(q) > 3 else 0, float(q[4]) if len(q) > 4 else 24); print(n, o['n'], 'drawings', round(o['secs'], 2), 's', s); R[n] = {k: np.round(v, 3).tolist() if isinstance(v, np.ndarray) else v for k, v in o.items()}
    json.dump(R, open(sys.argv[2], 'w'), separators=(',', ':'))
