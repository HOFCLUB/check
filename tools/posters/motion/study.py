"""Learns how real people move. Reads recorded movement (Carnegie Mellon Graphics Lab motion capture, free for any use; BVH files from github.com/una-dinosauria/cmu-mocap)
and keeps one clean, endlessly repeating stride of each: where the hips, chest, head, hands and feet go, measured against the runner's own leg length.
python3 study.py <cmu folder> out.json name=file.bvh ...   The recordings themselves are not kept here, only the strides (runs.json)."""
import sys, json, numpy as np
P = np.array([[0, 0, -1.], [0, 1, 0], [1, 0, 0]])   # our axes (forward, up, right) in theirs
def load(f):
    L = open(f).read().split('\n'); J = []; st = []; i = 0
    while not L[i].startswith('MOTION'):
        w = L[i].split(); i += 1
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): J.append(dict(n=w[1], p=st[-1] if st else -1, ch=[], o=None)); cur = len(J) - 1
        elif w[0] == 'End': cur = None; J_end = 1
        elif w[0] == '{': st.append(cur if cur is not None else -9)
        elif w[0] == '}': st.pop()
        elif w[0] == 'OFFSET' and cur is not None: J[cur]['o'] = np.array(list(map(float, w[1:4])))
        elif w[0] == 'CHANNELS': J[cur]['ch'] = w[2:]
    n = int(L[i + 1].split()[1]); dt = float(L[i + 2].split()[2]); D = np.array([list(map(float, l.split())) for l in L[i + 3:i + 3 + n] if l.strip()]); D = D[1:]   # the first frame is a T-pose
    n = len(D); G, X = {}, {}; c = 0
    for j in J:
        R = np.tile(np.eye(3), (n, 1, 1)); t = np.tile(j['o'], (n, 1))
        for h in j['ch']:
            v = D[:, c]; c += 1
            if h.endswith('position'): t[:, 'XYZ'.index(h[0])] = v if h[0] != ' ' else v; continue
            a = np.radians(v); s, k = np.sin(a), np.cos(a); o = np.zeros(n); e = np.ones(n); M = {'X': [[e, o, o], [o, k, -s], [o, s, k]], 'Y': [[k, o, s], [o, e, o], [-s, o, k]], 'Z': [[k, -s, o], [s, k, o], [o, o, e]]}[h[0]]; R = R @ np.array(M).transpose(2, 0, 1)
        if j['p'] < 0: G[j['n']], X[j['n']] = R, t
        else: q = J[j['p']]['n']; G[j['n']] = G[q] @ R; X[j['n']] = X[q] + np.einsum('nij,nj->ni', G[q], t)
    return G, X, dt
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def stride(f, H=8, lo=.55, hi=.95):
    G, X, dt = load(f); hip = X['Hips']; d = hip[-1] - hip[0]; d[1] = 0; fw = d / np.linalg.norm(d); up = np.array([0, 1., 0]); rt = np.cross(fw, up); B = np.stack([fw, up, rt])   # rows: forward, up, right
    leg = np.linalg.norm(X['LeftLeg'] - X['LeftUpLeg'], axis=1).mean() + np.linalg.norm(X['LeftFoot'] - X['LeftLeg'], axis=1).mean(); U = 47 / leg; x = {k: v @ B.T * U for k, v in X.items()}; m = {k: B @ v @ P for k, v in G.items()}
    s = (x['RightFoot'] - x['LeftFoot'])[:, 0]; n = len(s); best = None
    for T in range(int(lo / dt), min(int(hi / dt), n - 8)):
        e = np.abs(s[T:] - s[:-T]).mean() / (np.abs(s).mean()); best = min(best or (9, 0), (e, T))
    e, T = best; w = 2 * np.pi / T; i0 = max(0, (n - int(T * min(2.0, n // T if n // T else 1))) // 2); I = np.arange(i0, min(n, i0 + max(T, int(T * (n // T))))); ph = w * (I - I[0]); A = np.stack([np.ones(len(I))] + [f(ph * k) for k in range(1, H + 1) for f in (np.cos, np.sin)], 1)
    v = (x['Hips'][I[-1], 0] - x['Hips'][I[0], 0]) / ((I[-1] - I[0]) * dt); o = np.arange(64) / 64 * 2 * np.pi; Ao = np.stack([np.ones(64)] + [f(o * k) for k in range(1, H + 1) for f in (np.cos, np.sin)], 1)
    fit = lambda y, h=H: Ao[:, :2 * h + 1] @ np.linalg.lstsq(A[:, :2 * h + 1], y, rcond=None)[0]; go = np.zeros((n, 3)); go[:, 0] = np.linspace(0, 1, n) * 0
    # hips: take away the steady travel, keep the surge, the bob and the sway
    hp = x['Hips'][I].copy(); lin = np.stack([np.ones(len(I)), I * dt], 1); 
    for a in (0, 2): hp[:, a] -= lin @ np.linalg.lstsq(lin, hp[:, a], rcond=None)[0]
    fr = {'hips': fit(hp, 5)}; rel = lambda a, b: (x[a] - x[b])[I]
    def rotfit(M, h=5): c = fit(M[I].reshape(len(I), 9), h).reshape(64, 3, 3); u, _, w_ = np.linalg.svd(c); return u @ w_
    fr['MP'], fr['MC'], fr['MH'] = rotfit(m['Hips']), rotfit(m['Spine1']), rotfit(m['Head'], 4)
    mid = (x['LeftUpLeg'] + x['RightUpLeg']) / 2; low = min(np.percentile(x[q + 'Foot'][I, 1], 4) for q in ('Left', 'Right')); fr['y'] = fit(mid[I, 1] - low, 5); out = dict(T=T * dt, v=v, err=e)
    for q, Q in (('R', 'Right'), ('L', 'Left')):
        fr['an' + q] = fit((x[Q + 'Foot'] - mid)[I]); kn = x[Q + 'Leg'] - (x[Q + 'UpLeg'] + x[Q + 'Foot']) / 2; fr['kn' + q] = nz(fit(kn[I], 6)); fr['ft' + q] = rotfit(m[Q + 'Foot'], 8); fr['up' + q] = nz(fit(nz(rel(Q + 'ForeArm', Q + 'Arm')), 6)); fr['fo' + q] = nz(fit(nz(rel(Q + 'Hand', Q + 'ForeArm')), 6)); c = np.einsum('nji,nj->ni', m['Spine1'], x[Q + 'Arm'] - x['Spine1'])[I]; fr['sh' + q] = fit(c - c.mean(0), 4)
    h = np.minimum(fr['anR'][:, 1], fr['anL'][:, 1]) + fr['y']; out.update({k: v_ for k, v_ in fr.items()}); out['air'] = float((h > 2.4).mean()); return out
def show(n, s): R = s['MP'][:, :, 0]; C = s['MC']; tw = np.degrees(np.unwrap(np.arctan2(-C[:, 2, 0], C[:, 0, 0]))); lean = np.degrees(np.arctan2(C[:, 0, 1], C[:, 1, 1])); el = np.degrees(np.arccos(np.clip((s['upR'] * s['foR']).sum(1), -1, 1))); print(f"{n:8s} T {s['T']:.2f}s  {s['v'] / 52:.1f} m/s  misfit {s['err']:.2f}  bob {np.ptp(s['y']):.1f}  air {s['air']:.2f}  chest twist {np.ptp(tw):.0f}  lean {lean.mean():.0f}  elbow {el.min():.0f}-{el.max():.0f}  hand {np.ptp(s['upR'][:, 0]):.2f}")
if __name__ == '__main__':
    R = {}; 
    for a in sys.argv[3:]:
        n, f = a.split('=')
        try: s = stride(f"{sys.argv[1]}/{f}") if n[:4] != 'walk' else stride(f"{sys.argv[1]}/{f}", 8, .9, 1.4)
        except Exception as e: print(n, 'skipped', e); continue
        show(n, s); R[n] = {k: (np.round(v, 4).tolist() if isinstance(v, np.ndarray) else round(float(v), 4)) for k, v in s.items()}
    json.dump(R, open(sys.argv[2], 'w'), separators=(',', ':'))
