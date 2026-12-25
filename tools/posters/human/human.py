"""Draws our people on real bodies. Reads the poses from poses.js, bends a proper human body into each one, dresses it, and says which flat colour every point is (the same .lab files trace.py turns into outlines).
Bodies: MakeHuman's library, CC0 (human.npz, made by prep.py). Movement, clothes, hair and casting are ours.   python3 human.py poses.json outdir [frames...]"""
import sys, json, os, ctypes, subprocess, tempfile, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); Z = np.load(HERE + '/human.npz'); V0 = Z['V'].astype(float); F0 = Z['F']; G0 = Z['G']; NM = list(Z['names']); IDX = json.loads(str(Z['idx'])); JN = json.loads(str(Z['joints'])); BN = json.loads(str(Z['bones'])); BL = list(BN); WT = Z['W'].astype(np.float32)
so = os.path.join(tempfile.gettempdir(), 'raster_%d.so' % os.getuid())
if not os.path.exists(so) or os.path.getmtime(so) < os.path.getmtime(HERE + '/raster.c'): t_ = so + str(os.getpid()); subprocess.check_call(['gcc', '-O3', '-march=native', '-shared', '-fPIC', '-o', t_, HERE + '/raster.c', '-lm']); os.replace(t_, so)   # made beside it, then put in place in one go: several people may be starting at once
HEAD = 1.2   # heads are drawn this much bigger than life, so that a face can act at the size of a thumbnail (body.js has the same number, for hats and hair)
LIB = ctypes.CDLL(so); PT = lambda a: a.ctypes.data_as(ctypes.c_void_p); D = np.pi / 180
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def rot(ax, a): ax = nz(np.asarray(ax, float)); c, s = np.cos(a), np.sin(a); x, y, z = ax; return np.array([[c + x*x*(1-c), x*y*(1-c) - z*s, x*z*(1-c) + y*s], [y*x*(1-c) + z*s, c + y*y*(1-c), y*z*(1-c) - x*s], [z*x*(1-c) - y*s, z*y*(1-c) + x*s, c + z*z*(1-c)]])
def slerp(A, B, t):
    Rr = A.T @ B; a = np.arccos(np.clip((np.trace(Rr) - 1) / 2, -1, 1))
    return A if a < 1e-5 else A @ rot([Rr[2, 1] - Rr[1, 2], Rr[0, 2] - Rr[2, 0], Rr[1, 0] - Rr[0, 1]], a * t)
def frame(y, x): y = nz(y); x = nz(x - y * (x @ y)); return np.stack([x, y, np.cross(x, y)], 1)   # columns
M3 = lambda a: np.array(a, float).reshape(3, 3)
# ---- who somebody is, in the library's terms: ethnic features, muscle, weight, and our own proportions (small head, long legs)
def ap(v, t, w):
    if t in IDX and w: k = IDX[t]; v[Z[k + 'i']] += Z[k + 'x'].astype(float) * w
LOOK = {'ria': ({'african': 1}, .62, .38), 'kai': ({'african': 1}, .72, .42), 'anjali': ({'asian': .75, 'african': .25}, .5, .4), 'dex': ({'african': 1}, .72, .66)}
def body(K):
    sex = 'female' if K.get('fem') else 'male'; e, mu, wt = K.get('body') or ({'african': .8, 'caucasian': .2}, .6, .45); old = K.get('old', 0); v = V0.copy(); T = sum(e.values())
    for a, q in (('young', 1 - old), ('old', old)):
        for k, w in e.items(): ap(v, f'macrodetails/{k}-{sex}-{a}', w / T * q)
        for m, x in (('min', max(0, .5 - mu) * 2), ('average', 1 - abs(mu - .5) * 2), ('max', max(0, mu - .5) * 2)):
            for n, y in (('min', max(0, .5 - wt) * 2), ('average', 1 - abs(wt - .5) * 2), ('max', max(0, wt - .5) * 2)): ap(v, f'macrodetails/universal-{sex}-{a}-{m}muscle-{n}weight', x * y * q)
    ap(v, f'macrodetails/proportions/{sex}-young-averagemuscle-averageweight-idealproportions', .8 if sex == 'female' else .6)
    for t, w in (K.get('face') or {}).items(): ap(v, t, w)
    X, Y = V0[:, 0], V0[:, 1]; z = V0[:, 2]; hd = z > 1.2; v[:, 2] += hd * .1 * K.get('nose', 1) * np.exp(-(X / .15) ** 2 - ((Y - 6.97) / np.where(Y > 6.97, .2, .085)) ** 2); v[:, 2] += hd * .035 * np.exp(-(X / .2) ** 2 - ((Y - 6.64) / .11) ** 2); v[:, 2] += (z > .8) * .05 * np.exp(-(X / .3) ** 2 - ((Y - 6.25) / .16) ** 2) * (0 if K.get('fem') else 1)
    return v
class Human:
    def __init__(s, K):
        s.K = K; v = body(K); b = v[:13380]; h = b[:, 1].max() - b[:, 1].min(); k = 100 / h; J = {n: v[i].mean(0) for n, i in JN.items()}
        ax = lambda p: np.stack([p[..., 2], p[..., 1], -p[..., 0]], -1) * k; hipj = (J['upperleg01.L____head'] + J['upperleg01.R____head']) / 2; org = ax(hipj) - np.array([0, 2.2, 0]) * 0 ; org[1] += 2.2; org[2] = 0; s.v = ax(v) - org; s.J = {n: ax(p) - org for n, p in J.items()}; s.base = V0; s.floor = (b[:, 1].min() * k - org[1])
        keep = np.isin(G0, [NM.index(n) for n in ('body', 'helper-l-eye', 'helper-r-eye')]); f = F0[keep]; g = G0[keep]; s.T = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]).astype(np.int32); s.T = s.T[:, [0, 2, 1]] if s.flip() else s.T; s.eye = np.isin(np.concatenate([g, g]), [NM.index('helper-l-eye'), NM.index('helper-r-eye')])
        s.drv(); s.groups(); s.fat()
    def fat(s):   # drawn hands are a little fuller than real ones, or they turn to claws at small sizes
        for q in 'RL':
            for i in range(1, 6):
                w = s.W[:, [s.N[f'f{i}{j}{q}'] for j in (1, 2, 3)]].sum(1); a, b = s.head(f'finger{i}-1.{q}'), s.J[f'finger{i}-3.{q}____tail'] if f'finger{i}-3.{q}____tail' in s.J else s.head(f'finger{i}-3.{q}'); d = nz(b - a); p = s.v - a; r = p - np.outer(p @ d, d); s.v += r * (w * (.34 if i > 1 else .2))[:, None]
    def flip(s): return False
    def head(s, n): return s.J[n + '____head']
    # which driver moves which bone
    def drv(s):
        N = ['pel', 'sp4', 'sp3', 'sp2', 'sp1', 'chest', 'neck1', 'neck2', 'neck3', 'head', 'jaw']
        for q in 'RL': N += [x + q for x in ('clav', 'up1', 'up2', 'fo1', 'fo2', 'hand', 'th', 'sh', 'foot', 'toe')] + [f'f{i}{j}{q}' for i in range(1, 6) for j in (1, 2, 3)]
        s.N = {n: i for i, n in enumerate(N)}; W = np.zeros((len(s.v), len(N)), np.float32)
        def d(b):
            q = b[-1] if b[-2:] in ('.L', '.R') else ''; o = b[:-2] if q else b
            if o in ('root', 'pelvis', 'spine05'): return 'pel'
            if o in ('spine04', 'spine03', 'spine02', 'spine01'): return 'sp' + o[-1]
            if o == 'breast': return 'chest'
            if o in ('clavicle', 'shoulder01'): return 'clav' + q
            if o.startswith('neck'): return 'neck' + o[-1]
            if o == 'upperarm01': return 'up1' + q
            if o == 'upperarm02': return 'up2' + q
            if o == 'lowerarm01': return 'fo1' + q
            if o == 'lowerarm02': return 'fo2' + q
            if o == 'wrist' or o.startswith('metacarpal'): return 'hand' + q
            if o.startswith('finger'): return f'f{o[6]}{o[8]}{q}'
            if o.startswith('upperleg'): return 'th' + q
            if o.startswith('lowerleg'): return 'sh' + q
            if o == 'foot': return 'foot' + q
            if o.startswith('toe'): return 'toe' + q
            if o == 'jaw' or o.startswith('tongue') or o in ('special04', 'oris01', 'oris02') or o.startswith('oris06') and q or o.startswith('oris07'): return 'jaw'
            return 'head'
        for i, b in enumerate(BL): W[:, s.N[d(b)]] += WT[:, i]
        t = W.sum(1); W[t < 1e-4, s.N['head']] = 1; s.W = W / W.sum(1, keepdims=True)
        for e, n in (('helper-l-eye', 0), ('helper-r-eye', 0)): i = np.unique(F0[G0 == NM.index(e)]); s.W[i] = 0; s.W[i, s.N['head']] = 1
    # body regions, and how far along each limb a point is
    def pale(s):   # how much a point of skin belongs to the inside of a hand or the underside of a foot: they are lighter than the rest
        nr = nz(normals(s.v, s.T)); out = np.zeros(len(s.v)); H = s.head
        for q, sg in (('R', 1), ('L', -1)):
            hw = s.W[:, [s.N[n + q] for n in ['hand'] + [f'f{i}{j}' for i in range(1, 6) for j in (1, 2, 3)]]].sum(1); y0 = nz(H('finger3-1.' + q) - H('wrist.' + q)); T0 = nz(H('finger2-1.' + q) - H('finger5-1.' + q)); p0 = nz(np.cross(T0, y0)) * sg; up = (s.v - H('wrist.' + q)) @ y0
            out += np.clip((hw - .4) * 3, 0, 1) * np.clip(up * .6 + .3, 0, 1) * np.clip(nr @ p0, 0, 1)
            fw = s.W[:, s.N['foot' + q]] + s.W[:, s.N['toe' + q]]; out += np.clip((fw - .4) * 3, 0, 1) * np.clip(-nr[:, 1] - .1, 0, 1) * (s.v[:, 1] < s.floor + 5)
        return out
    def groups(s):
        W, N = s.W, s.N; sumk = lambda f: W[:, [i for n, i in N.items() if f(n)]].sum(1); s.armR = sumk(lambda n: n[-1] == 'R' and (n[:2] in ('up', 'fo', 'ha') or n[0] == 'f' and n[1].isdigit())); s.armL = sumk(lambda n: n[-1] == 'L' and (n[:2] in ('up', 'fo', 'ha') or n[0] == 'f' and n[1].isdigit())); s.legR = sumk(lambda n: n in ('thR', 'shR', 'footR', 'toeR')); s.legL = sumk(lambda n: n in ('thL', 'shL', 'footL', 'toeL')); s.hd = sumk(lambda n: n in ('head', 'jaw', 'neck3')); s.ft = sumk(lambda n: n[:4] == 'foot' or n[:3] == 'toe')
        s.reg = np.zeros(len(s.v), int); s.reg[s.armR > .5] = 1; s.reg[s.armL > .5] = 2; s.reg[s.legR > .62] = 3; s.reg[s.legL > .62] = 4; s.reg[s.hd > .5] = 5
        s.arm_t = np.full(len(s.v), -9.); s.leg_t = np.full(len(s.v), -9.)
        for q, r in (('R', s.v[:, 2] > 0), ('L', s.v[:, 2] <= 0)):
            a, e, w = s.head('upperarm01.' + q), s.head('lowerarm01.' + q), s.head('wrist.' + q); u = nz(e - a); t = (s.v - a) @ u / np.linalg.norm(e - a); u2 = nz(w - e); t2 = 1 + (s.v - e) @ u2 / np.linalg.norm(w - e); wf = s.W[:, [N['fo1' + q], N['fo2' + q], N['hand' + q]] + [N[f'f{i}{j}{q}'] for i in range(1, 6) for j in (1, 2, 3)]].sum(1); on = r & (np.maximum(s.armR, s.armL) > .02); s.arm_t[on] = (t * (1 - sm(.35, .65, wf)) + t2 * sm(.35, .65, wf))[on]
            h, kn, an = s.head('upperleg01.' + q), s.head('lowerleg01.' + q), s.head('foot.' + q); t = (h[1] - s.v[:, 1]) / (h[1] - kn[1]); t2 = 1 + (kn[1] - s.v[:, 1]) / (kn[1] - an[1]); on = r & (s.v[:, 1] < h[1] + 6); s.leg_t[on] = np.where(s.v[:, 1] > kn[1], t, t2)[on]
    # ---- bend the body into a pose. Works in body units first, then the camera turns it
    def pose(s, P):
        r = s.bend(P)
        for _ in range(2):   # hands that rest on the body or hold something: move the wrist until the palm just touches, let the elbow follow, bend again
            go = False
            for q, rg in (('R', 1), ('L', 2)):
                a = P['arms'][q]
                if not (a.get('touch') or a.get('grip')): continue
                v = r[0]; u = nz(np.array(a['pal'], float)); wq = s.W[:, s.N['hand' + q]] > .55
                if a.get('grip'): c = np.array(a['grip'][:3]); d = u * (np.linalg.norm(v[wq] - c, axis=1).min() - a['grip'][3] - .12)
                else: h = (s.reg == rg) & (s.arm_t > 2.02); body = (np.maximum(s.armR, s.armL) < .1) & (s.leg_t < (9 if a['touch'] == 2 else .3)) & (s.hd < .1); pc = v[h].mean(0); e = v[body] - pc; lat = np.linalg.norm(e - (e @ u)[:, None] * u, axis=1) < 3.4; d = u * 0 if not lat.any() else u * (np.percentile(v[body][lat] @ u, 6) - .75 - np.percentile(v[h] @ u, 90))
                d = np.clip(d, -6, 6) * a.get('tw', 1); sh, el, wr = (np.array(a[k], float) for k in ('a', 'el', 'wr')); l1, l2 = np.linalg.norm(el - sh), np.linalg.norm(wr - el); w2 = wr + d; ax = w2 - sh; L = min(np.linalg.norm(ax), (l1 + l2) * .998); ax = nz(ax); w2 = sh + ax * L; k = np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); pole = el - sh; pole = nz(pole - ax * (pole @ ax)); P['arms'][q] = {**a, 'wr': list(w2), 'el': list(sh + ax * k * l1 + pole * np.sqrt(1 - k * k) * l1)}; go = True
            if not go: break
            r = s.bend(P)
        return r
    def bend(s, P):
        A = np.zeros((len(s.N), 3, 3)); t = np.zeros((len(s.N), 3)); H = s.head; N = s.N; K = s.K
        def put(n, R, src, dst): A[N[n]] = R; t[N[n]] = dst - R @ src
        MP, MC, MH = M3(P['MP']), M3(P['MC']), M3(P['MH']); hips = np.array(P['hips'], float); hb = np.array(P['hb'], float)
        put('pel', MP, np.zeros(3), hips); at = lambda n, p: A[N[n]] @ p + t[N[n]]; prev = 'pel'
        for n, b, f in (('sp4', 'spine04', .3), ('sp3', 'spine03', .62), ('sp2', 'spine02', .9), ('sp1', 'spine01', 1)): p = H(b); put(n, slerp(MP, MC, f), p, at(prev, p)); prev = n
        A[N['chest']] = A[N['sp2']]; t[N['chest']] = t[N['sp2']]; p = H('neck01'); nb = at('sp1', p); hj = H('head'); hs = HEAD * K.get('hs', .92) / .92 * (1.05 if K.get('fem') else 1.02) ; chin = s.chin(); src = np.array([hj[0], chin + 1.55 / hs, 0]); dst = hb
        put('head', MH * hs, src, dst); hp = at('head', hj); vr = hj - p; vt = hp - nb; Rm = s.mini(MC @ vr, vt); L = np.linalg.norm(vt) / np.linalg.norm(vr)
        for n, b, f in (('neck1', 'neck01', .25), ('neck2', 'neck02', .55), ('neck3', 'neck03', .85)): q = H(b); R = slerp(slerp(MC, Rm @ MC, 1), MH, f * .75); fr = np.linalg.norm(q - p) / np.linalg.norm(vr); put(n, R @ s.stretch(nz(vr), L), q, nb + vt * fr)
        jo = P['fc'].get('m', 0) or 0; jh = H('jaw'); put('jaw', (MH * hs) @ rot([0, 0, 1], -jo * 3 * D), jh, at('head', jh))
        for q in 'RL':
            a = P['arms'][q]; sh, el, wr, dr = (np.array(a[k], float) for k in ('a', 'el', 'wr', 'dr')); pal, th = np.array(a['pal'], float), np.array(a['thumb'], float); a0, e0, w0 = H('upperarm01.' + q), H('lowerarm01.' + q), H('wrist.' + q)
            c0 = H('clavicle.' + q); cp = at('sp1', c0); R1 = A[N['sp1']]; v0, v1 = R1 @ (a0 - c0), sh - cp; put('clav' + q, s.mini(v0, v1) @ R1 @ s.stretch(nz(a0 - c0), np.linalg.norm(v1) / np.linalg.norm(v0)), c0, cp)
            u0, f0 = e0 - a0, w0 - e0; n0 = nz(np.cross(u0, f0)); u1, f1 = el - sh, wr - el; n1 = nz(pal - nz(u1) * (pal @ nz(u1))); Ru = frame(u1, n1) @ frame(u0, n0).T; n2 = nz(pal - nz(f1) * (pal @ nz(f1))); Rf = frame(f1, n2) @ frame(f0, n0).T
            Su, Sf = s.stretch(nz(u0), np.linalg.norm(u1) / np.linalg.norm(u0)), s.stretch(nz(f0), np.linalg.norm(f1) / np.linalg.norm(f0)); Rc = A[N['clav' + q]]; Rc = Rc / np.linalg.norm(Rc, axis=0).mean(); half = slerp(s.mini(Rc @ nz(u0), nz(u1)) @ s.orth(Rc), Ru, .5); put('up1' + q, half @ Su, a0, sh); put('up2' + q, Ru @ Su, a0, sh)
            y0 = nz(H('finger3-1.' + q) - w0); T0 = H('finger1-1.' + q) - w0; T0 = nz(H('finger2-1.' + q) - H('finger5-1.' + q)); sg = 1 if q == 'R' else -1; p0 = nz(np.cross(T0, y0)) * sg; T0 = nz(np.cross(y0, p0)) * sg; y1 = nz(dr); T1 = nz(th - y1 * (th @ y1)); p1 = nz(np.cross(T1, y1)) * sg; Rh = np.stack([p1, y1, T1], 1) @ np.stack([p0, y0, T0], 1).T
            hk = 1.13; put('fo1' + q, slerp(Rf, Rh, .12) @ Sf, e0, el); put('fo2' + q, slerp(Rf, Rh, .55) @ Sf, w0, wr); put('hand' + q, Rh * hk, w0, wr)
            cur = np.cross(y0, p0); hd = a['hand']; hb_ = hd if isinstance(hd, list) else None; hd = hd if hb_ is None else 'mix'; FC = {'fist': [(62, 88, 58), (66, 92, 60), (70, 94, 62), (74, 96, 64)], 'open': [(4, 10, 6), (5, 11, 7), (8, 13, 8), (11, 16, 10)], 'flat': [(-6, -4, -4), (-6, -4, -4), (-6, -4, -4), (-6, -4, -4)], 'hold': [(46, 56, 38), (48, 60, 40), (50, 60, 42), (52, 58, 40)], 'hip': [(10, 16, 9), (13, 19, 11), (16, 22, 12), (20, 25, 14)], 'point': [(3, 6, 3), (58, 86, 54), (66, 92, 60), (72, 94, 62)], 'soft': [(18, 26, 14), (24, 32, 18), (30, 38, 22), (36, 42, 24)]}; fc_ = lambda h: np.array(FC[h if h in FC else 'soft'], float); C = fc_(hd) if hb_ is None else fc_(hb_[0]) * (1 - hb_[2]) + fc_(hb_[1]) * hb_[2];   # a hand on its way from one shape to another: hb_ = [from, to, how far]
            sp = a.get('spread', 1); G = a.get('grip') if hd == 'hold' else None
            if G: gc = np.linalg.solve(Rh * hk, np.array(G[:3]) - t[N['hand' + q]]); gr = G[3] / hk; sp = 1.5; C = [s.close(q, i, C[i - 2], cur, p0, (i - 3.4) * (sp - 1) * -14 * D * sg, gc, gr) for i in range(2, 6)]
            for i in range(2, 6):
                M = np.eye(3); o = np.zeros(3); prev = None; fan = (i - 3.4) * (sp - 1) * -14 * D * sg
                for j in (1, 2, 3):
                    b = H(f'finger{i}-{j}.{q}'); b1 = M @ b + o; R = rot(cur, C[i - 2][j - 1] * D) @ (rot(p0, fan) if j == 1 else np.eye(3)); M = M @ R if prev is None else M @ R; o = b1 - M @ b; prev = 1; A[N[f'f{i}{j}{q}']] = Rh * hk @ M; t[N[f'f{i}{j}{q}']] = Rh * hk @ o + t[N['hand' + q]]
            M = np.eye(3); o = np.zeros(3); TF = {'fist': ((36, 26), (30, 0), (38, 0)), 'open': ((6, -6), (4, 0), (4, 0)), 'flat': ((-22, -10), (-4, 0), (-4, 0)), 'point': ((30, 20), (26, 10), (30, 10)), 'hip': ((-26, -8), (-4, 0), (-2, 0))}; tc_ = lambda h: np.array(TF.get(h, ((16, 6), (14, 0), (12, 0))), float); TC = tc_(hd) if hb_ is None else tc_(hb_[0]) * (1 - hb_[2]) + tc_(hb_[1]) * hb_[2]
            if G: TC = s.oppose(q, y0 * sg, cur, gc, gr)
            if hd == 'fist':   # thumb folded over the front of the fingers
                d0 = nz(H(f'finger1-2.{q}') - H(f'finger1-1.{q}')); d1 = nz(y0 * .62 + p0 * .74 + T0 * .22); ax = nz(np.cross(d1, -T0 + y0 * .1)); TH = [s.mini(d0, d1), None, None]
            for j in (1, 2, 3): b = H(f'finger1-{j}.{q}'); b1 = M @ b + o; M = (TH[0] if j == 1 else rot(ax, (38, 42)[j - 2] * D) @ M) if hd == 'fist' else M @ rot(y0 * sg, -TC[j - 1][0] * D) @ rot(cur, TC[j - 1][1] * D); o = b1 - M @ b; A[N[f'f1{j}{q}']] = Rh * hk @ M; t[N[f'f1{j}{q}']] = Rh * hk @ o + t[N['hand' + q]]
            l = P['legs'][q]; ha, kn, an = (np.array(l[k], float) for k in ('a', 'kn', 'an')); MF = M3(l['MF']); h0, k0, n0 = H('upperleg01.' + q), H('lowerleg01.' + q), H('foot.' + q); u0, f0 = k0 - h0, n0 - k0; u1, f1 = kn - ha, an - kn; md = ha + (an - ha) * .5; bend = np.linalg.norm(kn - md); fw = MF @ np.array([1, 0, 0]); pole = np.array(l['pole'], float); u_ = nz(u1); flat_ = lambda w: w - u_ * (w @ u_); pp, ff = flat_(nz(pole)), s.mini(MP @ np.array([0, -1., 0]), u_) @ MP @ np.array([1., 0, 0]); g_ = sm(.45, .75, np.linalg.norm(pp)) * (pp @ ff > 0); fb = nz(nz(pp + 1e-9) * g_ + nz(ff + 1e-9) * (1 - g_)); b_ = sm(1.2, 3.2, bend); kr = nz(flat_(nz(kn - md + 1e-9)) * b_ + fb * (1 - b_));   # which way the knee looks. On a nearly straight leg the bend cannot say, so the hips do: a knee never turns to the back
            x0 = np.array([1, 0, .0])
            Rt = frame(-u1, kr) @ frame(-u0, x0).T; sd = Rt @ np.array([0, 0, 1.]); xs = np.cross(-nz(f1), sd); Rs = frame(-f1, np.cross(nz(-f1), np.cross(kr, nz(-f1))) if bend > 1.6 else kr); hinge = nz(np.cross(kr, -u1)); Rs = np.stack([nz(np.cross(nz(-f1), hinge)), nz(-f1), hinge], 1) if abs(hinge @ nz(f1)) < .9 else Rt; R0 = frame(-f0, x0); Rs = Rs @ R0.T
            put('th' + q, Rt @ s.stretch(nz(u0), np.linalg.norm(u1) / np.linalg.norm(u0)), h0, ha); put('sh' + q, slerp(Rs, MF @ rot([0, 1, 0], 0), .0) @ s.stretch(nz(f0), np.linalg.norm(f1) / np.linalg.norm(f0)), k0, kn)
            tdir = s.J['toe2-1.' + q + '____head'] - n0; tdir[1] = 0; Rfo = MF @ frame(np.array([0, 1., 0]), tdir).T @ np.eye(3); fk = K.get('foot', 1.0 if K.get('bare') else 1.05); down = (5.85 if not K.get('bare') else 5.2) - 1.15 * (not K.get('bare')); sy = down / (n0[1] - s.floor); S = np.diag([fk, sy, fk]); put('foot' + q, Rfo @ S, n0, an); pit = np.arcsin(np.clip(-(MF @ np.array([1., 0, 0]))[1], -1, 1)); tb = s.J['toe2-1.' + q + '____head']; tp = at('foot' + q, tb); low = 1 - sm(2.6, 6, tp[1] - P.get('ground', 0)); put('toe' + q, Rfo @ S @ rot([0, 0, 1], np.clip(pit, 0, .75) * low * .8), tb, tp)
        R = s.W @ A.reshape(len(A), 9); T = s.W @ t; v = np.einsum('nij,nj->ni', R.reshape(-1, 3, 3), s.v) + T; s.A, s.t = A, t; return v, R.reshape(-1, 3, 3)
    def reach_of(s, q, i, Rs):   # where the joints of one finger end up (in the hand's own space) for three bends
        M = np.eye(3); o = np.zeros(3); out = []
        for j in (1, 2, 3): b = s.head(f'finger{i}-{j}.{q}'); b1 = M @ b + o; M = M @ Rs[j - 1]; o = b1 - M @ b; out.append(b1)
        b2, b3 = s.head(f'finger{i}-2.{q}'), s.head(f'finger{i}-3.{q}'); tip = M @ (b3 + (b3 - b2) * .82) + o; return np.array(out + [tip])
    def close(s, q, i, C, cur, p0, fan, c, r):   # curl it a little more at a time until the pad meets the round thing
        best = None
        for k in np.linspace(0, 1.35, 28):
            P = s.reach_of(q, i, [rot(cur, C[0] * k * D) @ rot(p0, fan), rot(cur, C[1] * k * D), rot(cur, C[2] * k * D)]); d = min(np.linalg.norm((P[a] * (1 - f) + P[a + 1] * f) - c) for a in (1, 2) for f in (.3, .6, 1)) - r - .62
            if best is None or d < best[0]: best = (d, k)
            if d <= 0: break
        return tuple(x * best[1] for x in C)
    def oppose(s, q, ax, cur, c, r):   # the thumb comes round the other side
        key = (q, round(float(r), 2), tuple(np.round(c, 1))); s.th_ = getattr(s, 'th_', {})
        if key in s.th_: return s.th_[key]
        best = None; mid = s.head('finger3-1.' + q) - c
        for a in range(-60, 61, 12):
            for b in range(-20, 71, 10):
                for e in (6, 20, 34):
                    P = s.reach_of(q, 1, [rot(ax, -a * D) @ rot(cur, b * D), rot(ax, -e * .5 * D) @ rot(cur, e * D), rot(cur, e * D)]); d = [np.linalg.norm(p - c) - r - .75 for p in (P[1], (P[1] + P[2]) / 2, P[2], P[3])]; f = nz(P[3] - c) @ nz(mid); cost = sum(abs(x) if x > 0 else 4 * -x for x in d) + 1.6 * f + abs(a) * .006 + abs(b) * .006
                    if best is None or cost < best[0]: best = (cost, ((a, b), (e * .5, e), (0, e)))
        s.th_[key] = best[1]; return best[1]
    def chin(s): i = np.where(s.reg == 5)[0]; b = V0[i]; j = i[(b[:, 2] > 1.05) & (np.abs(b[:, 0]) < .12) & (b[:, 1] > 6.05) & (b[:, 1] < 6.4)]; return s.v[j, 1].min()
    @staticmethod
    def mini(a, b): a, b = nz(np.asarray(a, float)), nz(np.asarray(b, float)); c = np.cross(a, b); l = np.linalg.norm(c); return np.eye(3) if l < 1e-7 else rot(c, np.arctan2(l, a @ b))
    @staticmethod
    def stretch(d, k): return np.eye(3) + (k - 1) * np.outer(d, d)
    @staticmethod
    def orth(M): u, _, w = np.linalg.svd(M); return u @ w
def normals(v, T, it=0, nb=None):
    fn = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); n = np.stack([np.bincount(T.ravel(), np.repeat(fn[:, i], 3), len(v)) for i in range(3)], 1); n = nz(n)
    if nb is not None:
        a, b, c = nb
        for _ in range(it): q = np.stack([np.bincount(a, n[b, i], len(v)) for i in range(3)], 1) / c[:, None]; n = nz(n * .4 + q * .6)
    return n
def edges(T, n): e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); e = np.unique(e, axis=0); return e[:, 0], e[:, 1], np.maximum(1, np.bincount(e[:, 0], minlength=n)).astype(float)
# ---- things that are not the body: hair that hangs, buns, bikes, packs. Simple solids from the old kit, turned into surfaces
def sphere(n=18, m=12): u = np.linspace(0, 2 * np.pi, n, endpoint=False); w = np.linspace(0, np.pi, m + 1); P = np.array([[np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)] for b in w for a in u]); T = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + j] for i in range(m) for j in range(n)] + [[i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m) for j in range(n)]; return P, np.array(T, np.int32)
SP = {q: sphere(*q) for q in ((18, 12), (12, 8), (36, 22))}
def solid(p):
    a, b, ra, rb = np.array(p['a'], float), np.array(p['b'], float), p['ra'], p['rb']; R = np.array(p['R'], float).reshape(3, 3).T if p.get('R') else np.eye(3); t = p['t']; S, T = SP[(36, 22)] if p.get('fine') else SP[(18, 12)]
    if t == 0:
        d = b - a; l = np.linalg.norm(d); y = d / l if l > 1e-6 else np.array([0, 1., 0]); Q = frame(y, [1, 0, .01] if abs(y[0]) < .9 else [0, 1, .01]); w = S @ Q.T; up = S[:, 1] > 1e-6; mid = np.abs(S[:, 1]) <= 1e-6; v = np.where(up[:, None], b + w * rb, a + w * ra); v = np.vstack([v, b + (S[mid] @ Q.T) * rb]); n0 = len(S); mi = np.where(mid)[0]; T2 = T.copy(); hi = np.isin(T, mi).any(1) & up[T].any(1); mp = {m: n0 + i for i, m in enumerate(mi)}; T2[hi] = np.vectorize(lambda q: mp.get(q, q))(T[hi]); k = len(mi); ring = [[mi[i], n0 + i, mi[(i + 1) % k]] for i in range(k)] + [[mi[(i + 1) % k], n0 + i, n0 + (i + 1) % k] for i in range(k)]; return v, np.vstack([T2, np.array(ring, np.int32)])
    if t == 1: return a + (S * b) @ R.T, T
    if t == 2: c = np.maximum(b - ra, 0); return a + (np.sign(np.round(S, 6)) * c + S * ra) @ R.T, T
    if t == 3:
        n, m = 72, 10; u = np.linspace(0, 2 * np.pi, n, endpoint=False); w = np.linspace(0, 2 * np.pi, m, endpoint=False); v = np.array([[(ra + rb * np.cos(q)) * np.cos(p_), (ra + rb * np.cos(q)) * np.sin(p_), rb * np.sin(q)] for p_ in u for q in w]); T3 = [[i * m + j, ((i + 1) % n) * m + j, i * m + (j + 1) % m] for i in range(n) for j in range(m)] + [[((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m)]; return a + v @ R.T, np.array(T3, np.int32)
    if t == 4: v, T = solid(dict(t=0, a=[0, 0, 0], b=[0, b[1], 0], ra=ra, rb=rb)); return a + (v * [b[0], 1, 1]) @ R.T, T
    if t == 5:
        h = b[1]; ex = b[2]; prof = [(-h - ex, 0), (-h - ex, ra), (-h, ra + ex), (h, rb + ex), (h + ex, rb), (h + ex, 0)]; n = 28; u = np.linspace(0, 2 * np.pi, n, endpoint=False); v = np.array([[r * np.cos(q), y, r * np.sin(q)] for y, r in prof for q in u]); T3 = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + j] for i in range(5) for j in range(n)] + [[i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(5) for j in range(n)]; return a + v @ R.T, np.array(T3, np.int32)
    return np.zeros((0, 3)), np.zeros((0, 3), np.int32)
def curls(p):   # an afro, a puff, a curly top: one mass and a crowd of rounds on it. The light still reads the whole mass first, so it stays one clean shape with a clumped edge
    c, b, R = np.array(p['a'], float), np.array(p['b'], float), np.array(p['R'], float).reshape(3, 3).T if p.get('R') is not None else np.eye(3); S, T = SP[(12, 8)]; S2, T2 = SP[(18, 12)]; m = b.mean(); r = m * (.27 if b.min() > .8 * m else .22); n = int(4.3 * (m / r) ** 2); i = np.arange(n) + .5; f = np.arccos(1 - 2 * i / n); g = np.pi * (1 + 5 ** .5) * i; rs = np.random.RandomState(int(p['g']) % 50 + 7)   # % 50: which part of the person this is, the same in every drawing. The number itself counts up from drawing to drawing, and hair scattered by that boils
    D_ = np.stack([np.sin(f) * np.cos(g), np.cos(f), np.sin(f) * np.sin(g)], 1) + rs.uniform(-.13, .13, (n, 3)); D_ = nz(D_); rr = r * rs.uniform(.78, 1.22, n); C = D_ * (b - r * .55); big = lambda x: nz((x / b ** 2)) @ R.T; core = S2 * (b - r * .35); out = [(c + core @ R.T, T2, big(S2 * b), 'hair')]
    lit = (D_ @ np.array([.3, .9, 0]) > .1) & (rs.uniform(0, 1, n) < .26)   # the same clumps catch the light all the time, however the head turns: a clump that lights up and goes out is a flicker
    for pick, mat in ((~lit, 'hair'), (lit, 'lock2')):
        if not pick.any(): continue
        X = (C[pick][:, None] + S[None] * rr[pick][:, None, None]).reshape(-1, 3); N = nz(np.repeat(big(C[pick] + 1e-6), len(S), 0) * .62 + np.tile(S, (pick.sum(), 1)) @ R.T * .38); TT = (T[None] + (np.arange(pick.sum()) * len(S))[:, None, None]).reshape(-1, 3).astype(np.int32); out.append((c + X @ R.T, TT, N, mat))
    return out
def wrap(s):   # a head wrap, the way it is really put on: one long cloth. It lies close along the hairline, leaves the ear free, rises into a full crown that leans back, and its lengths go round the head one over the other, crossing at the forehead where one end is folded up and tucked in. Measured to this person's own skull.
    # Gives a list of (points, triangles, place on the cloth, middle, which piece), in the head's own space
    K = s.K; hs = HEAD * K.get('hs', .92) / .92 * (1.05 if K.get('fem') else 1.02); src = np.array([s.head('head')[0], s.chin() + 1.55 / hs, 0]); m = s.reg == 5; m[13380:] = False; H = (s.v - src) * hs; B = V0; at = lambda by: H[m & (np.abs(B[:, 1] - by) < .04)]; sk = H[m & (B[:, 1] > 7.62) & (np.abs(B[:, 0]) < .76)]; front = at(7.95)[:, 1].mean()
    x1, x0, zz = sk[:, 0].max() + .25, sk[:, 0].min() - .55, np.abs(sk[:, 2]).max() + .4; hx = (x1 - x0) / 2; tl = .46; e1 = nz(np.array([1, tl, 0])); ax = np.array([-e1[1], e1[0], 0]); e2 = np.array([0, 0, 1.]); c0 = np.array([(x1 + x0) / 2, front - .2 - e1[1] * hx * .96, 0]); TOP = 11.2
    pr = lambda q: np.interp(q, [-1.5, 0, 1.2, 3, 5, 7, 8.6, 9.8, 10.6, 11.0, 11.2], [.95, 1., 1.05, 1.1, 1.13, 1.08, .95, .74, .48, .24, .02]); S = lambda q, th, o=0.: c0 + ax * np.asarray(q)[..., None] + ((hx * pr(q) + o) * np.cos(th))[..., None] * e1 + ((zz * pr(q) + o) * np.sin(th))[..., None] * e2 - e1 * (.035 * np.clip(q, 0, 20) ** 1.5)[..., None]
    n = 96; th = np.linspace(0, 2 * np.pi, n, endpoint=False); one = np.ones(n); O = []; mid = c0 + ax * 4.6
    def sew(P): P = np.array(P); t, r = P.shape[:2]; return P.reshape(-1, 3), np.array([[i * r + j, i * r + (j + 1) % r, (i + 1) * r + j] for i in range(t - 1) for j in range(r)] + [[i * r + (j + 1) % r, (i + 1) * r + (j + 1) % r, (i + 1) * r + j] for i in range(t - 1) for j in range(r)], np.int32)
    def out(P, U, o, k): v, T = sew(P); fn = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); T = T[:, ::-1].copy() if (fn * (v[T].mean(1) - o)).sum() < 0 else T; O.append((v, T, np.array(U, float).reshape(-1, 3), o, k))
    q = np.concatenate([np.linspace(-.5, 9, 24), np.linspace(9.4, TOP, 9)]); out([S(a * one, th) for a in q], [np.stack([0 * one, a / TOP * one, th], 1) for a in q], mid, 0)
    def length(q0, amp, ph, hw, tk, k):   # one turn of the cloth. It climbs on one side of the head and falls on the other
        P, U = [], []
        for w in np.linspace(-np.pi / 2, np.pi / 2, 13): a = q0 + amp * np.sin(th - ph) + hw * np.sin(w); P.append(S(np.clip(a, -.6, TOP - .1), th, tk * np.cos(w) ** .6 + .06)); U.append(np.stack([k * one, w / (np.pi / 2) * one, th], 1))
        out(P, U, mid, k)
    length(1.35, .75, 0, 1.75, .5, 1); length(3.0, -1.5, .1, 1.9, .85, 2); length(6.0, 1.5, .25, 1.9, .75, 3); length(8.3, -.9, 0, 1.35, .5, 4)
    a = np.linspace(0, 1, 22); u = np.linspace(0, 2 * np.pi, 30, endpoint=False); qa, ta = .7 + 6.6 * a, .52 - .95 * a ** .9; P, U = [], []   # the end that is folded up over the crossing and tucked in behind the crown
    for i in range(22):
        o = S(qa[i], ta[i], .35); o2 = S(qa[i] + .05, ta[i], .35); nx = nz(np.cos(ta[i]) * e1 + np.sin(ta[i]) * e2); al = nz(S(qa[min(21, i + 1)], ta[min(21, i + 1)], .35) - S(qa[max(0, i - 1)], ta[max(0, i - 1)], .35)); sd = nz(np.cross(nx, al)); r = np.sin(np.pi * np.clip(.07 + .86 * a[i], 0, 1)) ** .55; P.append(o + np.outer(np.cos(u) * 2.35 * r, sd) + np.outer(np.sin(u) * 1.25 * r, nx)); U.append(np.stack([5 * np.ones(30), a[i] * np.ones(30), u], 1))
    out(P, U, S(3.5, .1, -1.), 5)
    ear = m & (B[:, 1] > 6.9) & (B[:, 1] < 7.12); z_ = np.where(ear, H[:, 2], 0)
    for sg in (1, -1): i = np.argsort(-sg * z_)[:14]; e = H[i].mean(0) + [.1, .1, -sg * .25]; c = e + [.1, -1.75, 0]; w = np.linspace(0, np.pi, 9); out([c + np.outer(np.cos(u) * 1.0 * np.sin(b), [1, 0, 0]) + np.outer(np.sin(u) * 1.0 * np.sin(b), [0, 1, 0]) + np.array([0, 0, .9 * np.cos(b)]) for b in w], [np.stack([9 * np.ones(30), 0 * u, u], 1) for b in w], c, 9); out([e + np.array([.05 * b, -1.1 * b, 0]) + np.outer(np.cos(u) * .16, [1, 0, 0]) + np.outer(np.sin(u) * .16, [0, 0, 1]) for b in (0, .5, 1)], [np.stack([9 * np.ones(30), 0 * u, u], 1)] * 3, e, 9)
    return O
def helmet(s):   # a riding helmet made to measure: this person's own skull, plus the thickness of the shell. It sits just above the eyebrows, clears the ears and comes down behind the head, and the rim tucks in until it touches. Points come out in the head's own space (scaled), with every point's place on the shell so draw.py can cut the vents
    K = s.K; hs = HEAD * K.get('hs', .92) / .92 * (1.05 if K.get('fem') else 1.02); src = np.array([s.head('head')[0], s.chin() + 1.55 / hs, 0]); m = s.reg == 5; m[13380:] = False; H = (s.v - src) * hs; B = V0; at = lambda by: H[m & (np.abs(B[:, 1] - by) < .04)]; sk = H[m & (B[:, 1] > 7.62) & (np.abs(B[:, 0]) < .76)]; brow, ear, nape = at(7.68)[:, 1].mean(), at(7.6)[:, 1].mean(), at(7.12)[:, 1].mean()
    x1, x0, zz, top = sk[:, 0].max() + .9, sk[:, 0].min() - 1.5, np.abs(sk[:, 2]).max() + 1.2, sk[:, 1].max() + 1.55; cx, cy = (x1 + x0) / 2, ear + .3; hx, hy = (x1 - x0) / 2, top - cy
    n, k = 96, 30; th = np.linspace(0, 2 * np.pi, n, endpoint=False); c, q = np.cos(th), np.sin(th); X = c * hx; Z = q * zz * (1 - .16 * np.maximum(0, -c) ** 2); f, b = np.maximum(0, c), np.maximum(0, -c); rim = (ear + (brow + .38 - ear) * f ** 1.3 + (nape - ear) * b ** 1.5 - cy) / hy; P = []
    for a in np.linspace(0, 1, k): r = np.cos(a * np.pi / 2) ** .66 * (1 - .1 * np.clip(1 - a / .14, 0, 1) ** 1.6); y = rim + (1 - .05 * b - rim) * np.sin(a * np.pi / 2) ** .94; zc = Z / zz * r; rg = np.clip((a - .12) / .2, 0, 1) * .04 * (.5 + .5 * np.cos(zc * np.pi * 4.8)); P.append(np.stack([cx + X * r, cy + (y + rg) * hy, Z * r * (1 + rg * .4)], 1))
    P = np.array([np.stack([cx + X * .74, cy + (rim + .05) * hy, Z * .74], 1)] + P); v = P.reshape(-1, 3); t = len(P); T = np.array([[i * n + j, i * n + (j + 1) % n, (i + 1) * n + j] for i in range(t - 1) for j in range(n)] + [[i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(t - 1) for j in range(n)], np.int32); mid = np.array([cx, cy, 0])
    fn = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]])
    if (fn * (v[T].mean(1) - mid)).sum(1).mean() < 0: T = T[:, ::-1].copy()
    el = np.concatenate([np.full(n, -1.)] + [np.full(n, a) for a in np.linspace(0, 1, k)]); return v, T, np.stack([(v[:, 0] - cx) / hx, el, v[:, 2] / zz], 1), mid
# ---- clothes: cut from the body's own surface, eased off it, hems where the pattern says. Each gives a field: above 0 is cloth
def wardrobe(s):
    K = s.K; v = s.v; y, x, z = v[:, 1], v[:, 0], v[:, 2]; nb = s.head('neck01'); arm = np.maximum(s.armR, s.armL); leg = s.leg_t; at = s.arm_t; fem = K.get('fem'); G = []; far = 1e3; hipy = -2.2
    neck = lambda r, f, b: np.maximum(np.hypot((x - nb[0] - .4) * .94, z) - r, np.where(x > nb[0], f, b) - y)
    noleg = np.where((np.maximum(s.legR, s.legL) > .3) & (y < hipy - 6), -1., 1.); nothead = np.where(s.hd > .5, -1., 1.); cut = K.get('cut', 'vest')
    if K.get('top') and cut != 'bare':
        if cut in ('tee', 'long'): sl = .68 if cut == 'tee' else 1.86; hem = -6.6 if not fem else -6; f = np.minimum.reduce([neck(4.7, nb[1] - 4.6, nb[1] - 1.6), y - hem + 3, np.where(at > -5, (sl - at) * 14, far), nothead * far, ]); G.append(dict(n='top', f=f, off=.75, ease=24, flare=(hem, 9, 1.2), arm=(.5, 1.1), sl=sl))
        elif cut == 'crop': f = np.minimum.reduce([neck(4.9, nb[1] - 8.6, nb[1] - 7), y - (12.2 if fem else 12), np.where((arm > .5) & (y < 25), -1, far), (8.1 - np.abs(z)) + np.where(y < 18, far, np.clip((21.5 - y) * 1.2, 0, 9)), nothead * far]); G.append(dict(n='top', f=f, off=.22, ease=2))
        else: hem = (-1.4 if fem else -4) if not K.get('suit') else -9; f = np.minimum.reduce([neck(5.4 if fem else 5.8, nb[1] - 9.5, nb[1] - 4.6), y - hem + (0 if K.get('suit') else 3), np.where((arm > .42) & (y < 26), -1, far), ((7.6 if fem else 9.2) - np.abs(z)) + np.where(y < 16.5, far, np.clip((20.5 - y) * 1.2, 0, 9)), nothead * far]); G.append(dict(n='suit' if K.get('suit') else 'top', f=f, off=.3 if K.get('suit') else .5, ease=2 if K.get('suit') else 9, flare=None if K.get('suit') else (hem, 7, .5 if fem else .75)))
    if K.get('suit'): f = np.minimum(9 - y * 0 + 0 * y, np.minimum(y - 40 * 0 + far, (.0 + (hipy + 1.6 - np.abs(z) * .62) * -1 + 0) * 0 + np.where(leg > -5, (-.02 - leg + np.abs(z) * -.0 + .24 * (np.abs(z) < 7) * 0) * 40 + np.clip(4.6 - np.abs(z), -9, 9) * 1.4, far))); f = np.where(y > 2, -1, f); G.append(dict(n='suit', f=f, off=.3, ease=2))
    if K.get('leg'): f = np.minimum(8.2 - y, np.where(leg > -5, (1.9 - leg) * 20, far)); f = np.where(arm > .3, -1, f); G.append(dict(n='leg', f=f, off=.2, ease=1))
    if K.get('short'): sl = K.get('sl', .56) + .06; f = np.minimum((6.4 if fem else 5) - y, np.where(leg > -5, (sl - leg) * 20, far)); f = np.where(arm > .3, -1, f); G.append(dict(n='short', f=f, off=.5, ease=6, leg=(sl, .12 + .75 * K.get('flare', .1 if fem else .75))))
    if K.get('sock') and not K.get('bare'): f = np.where(leg > -5, np.minimum((leg - (1 + K.get('sockh', .72))) * 22, (1.985 - leg) * 22), -1); G.append(dict(n='sock', f=f, off=.28, ease=3))
    if not K.get('bare'): f = np.where(leg > -5, (leg - 1.93) * 22, -1); f = np.where(s.ft > .5, np.maximum(f, 1), f); G.append(dict(n='shoe', f=f, off=.85, ease=30))
    return G
class Dressed(Human):
    def __init__(s, K):
        super().__init__(K); T = s.T; n = len(s.v); s.nb = edges(T, n); s.n0 = normals(s.v, T); s.G = []; hide = np.full(n, 1e3); a, b, c = s.nb
        for g in wardrobe(s):
            f = g['f'].astype(np.float32); tri = (f[T] > 0).any(1) & ~s.eye; t = T[tri]; p = s.v.copy(); used = np.zeros(n, bool); used[t] = True; 
            for _ in range(g['ease']):
                q = np.stack([np.bincount(a, p[b, i], n) for i in range(3)], 1) / c[:, None]; p[used] = p[used] * .5 + q[used] * .5
            if g['n'] in ('top', 'short'):   # cloth hangs across the hollows (small of the back, seat, navel); it does not follow them
                low = used & (s.v[:, 1] < (16 if g['n'] == 'top' else 3)) & (np.maximum(s.armR, s.armL) < .3) & (s.leg_t < .22); k = low * np.clip((16 - s.v[:, 1]) / 8, 0, 1) if g['n'] == 'top' else low * 1.
                for _ in range(60 if g['n'] == 'top' else 8):
                    q = np.stack([np.bincount(a, p[b, i], n) for i in range(3)], 1) / c[:, None]; p += (q - p) * (.5 * k)[:, None]
            if g.get('flare'): f = np.minimum(f, (p[:, 1] - g['flare'][0]) * np.where(np.maximum(s.armR, s.armL) > .3, 1e3, 1)).astype(np.float32) if True else f; f = np.where((np.maximum(s.armR, s.armL) > .3), g['f'], f).astype(np.float32)
            nn = normals(p, T, 6, s.nb); off = np.full(n, g['off']); 
            if g.get('flare'): h, l, k = g['flare']; off += k * np.clip((h + l - s.v[:, 1]) / l, 0, 1.2) ** 1.6
            if g.get('arm'): m = s.arm_t > -5; off[m] = np.maximum(off[m], g['arm'][0] + (g['arm'][1] * np.clip(s.arm_t[m] / g['sl'], 0, 1) if g['sl'] < 1 else .5 + .5 * np.sin(np.clip(s.arm_t[m], 0, 2) * 5)))
            if g.get('leg'): m = s.leg_t > -5; off[m] += g['leg'][1] * np.clip(s.leg_t[m] / g['leg'][0], 0, 1.1) ** 1.3
            d = ((p - s.v) * s.n0).sum(1)
            p = p + nn * np.maximum(0, off - np.minimum(d, 0) * 1.15 - np.maximum(d, 0) * .0)[:, None] * 1.0
            s.G.append(dict(g, tri=tri, t=t, p=p, f=f)); 
            if g['n'] == 'top' and K.get('cut') != 'crop': s.over = f
            if g['n'] in ('short', 'leg') and getattr(s, 'over', None) is not None: s.G[-1]['f'] = np.minimum(f, np.where(s.over > .9, -1, 1e3)).astype(np.float32)
            hide = np.minimum(hide, np.where(f > (.9 if g['n'] not in ('leg', 'suit') else .5), -1., 1.) if g['n'] != 'sock' else hide)
        s.palm = s.pale(); s.dn = s.planes(); s.hide = hide; s.G = [g for g in s.G if g['n'] != 'shoe']; s.kicks = [] if K.get('bare') else [s.kick(q) for q in 'RL']
    def fill(s, p):   # the hip and seat stay full in every stride: smooth what the joint folds in, and only ever move outwards
        a, b, c = s.nb; n = len(p); y, z = s.v[:, 1], np.abs(s.v[:, 2]); w = np.clip((y + 13) / 5, 0, 1) * np.clip((9 - y) / 3, 0, 1) * np.clip((z - 2.2) / 2.6, 0, 1) * (np.maximum(s.armR, s.armL) < .2); on = np.where(w > 0)[0]
        if not len(on): return p
        nn = normals(p, s.T, 12, s.nb); q = p.copy()
        for _ in range(90): m = np.stack([np.bincount(a, q[b, i], n) for i in range(3)], 1) / c[:, None]; q[on] += (m[on] - q[on]) * (.6 * w[on])[:, None]
        d = ((q - p) * nn).sum(1); d = np.clip(d, 0, 4) * w
        for _ in range(3): d = d * .5 + np.bincount(a, d[b], n) / c * .5
        return p + nn * d[:, None]
    def planes(s):   # how an illustrator sees the body: arms and legs are tubes, the chest a flat-sided barrel, the head an egg. Light falls on these, not on every muscle, so a shadow is one clean shape with a straight edge
        v = s.v; o = s.n0.copy(); rad = lambda p, a, b: (lambda d: (p - a) - np.outer((p - a) @ d, d))(nz(b - a)); tor = s.reg == 0; yb = np.clip(((v[:, 1] + 12) / 3).astype(int), 0, 30); cx = np.array([(v[tor & (yb == j), 0].max() + v[tor & (yb == j), 0].min()) / 2 if (tor & (yb == j)).sum() > 6 else 0 for j in range(31)]); o[tor] = np.stack([(v[tor, 0] - cx[yb[tor]]) / 7.2 ** 2, np.zeros(tor.sum()), v[tor, 2] / 9.6 ** 2], 1); o[tor] = nz(o[tor])
        if s.K.get('fem'): o[tor] = nz(o[tor] * .7 + normals(v, s.T, 8, s.nb)[tor] * .3)
        for q, r in (('R', 1), ('L', 2)):
            a, e, w, f = s.head('upperarm01.' + q), s.head('lowerarm01.' + q), s.head('wrist.' + q), s.head('finger3-1.' + q); i = s.reg == r; t = s.arm_t; u = i & (t < 1); o[u] = nz(rad(v[u], a, e)); u = i & (t >= 1) & (t < 2); o[u] = nz(rad(v[u], e, w)); u = i & (t >= 2); o[u] = nz(rad(v[u], w, f) * .5 + s.n0[u] * .5)
            a, e, w = s.head('upperleg01.' + q), s.head('lowerleg01.' + q), s.head('foot.' + q); i = s.reg == r + 2; t = s.leg_t; u = i & (t < 1); o[u] = nz(rad(v[u], a, e)); u = i & (t >= 1) & (s.ft < .5); o[u] = nz(rad(v[u], e, w))
        w = np.clip((v[:, 1] + 11.5) / 3.5, 0, 1) * np.clip((4.5 - v[:, 1]) / 5, 0, 1) * np.clip((1 - v[:, 0]) / 3, 0, 1) * (np.maximum(s.armR, s.armL) < .2); sd = np.where(v[:, 2] > 0, 1., -1.); ch = nz(np.stack([(v[:, 0] - 1.5) / 7.6 ** 2, (v[:, 1] + 2.6) / 8.4 ** 2, (v[:, 2] - sd * 5.1) / 6 ** 2], 1)); o = nz(o * (1 - w)[:, None] + ch * w[:, None])
        i = s.reg == 5; c = (v[i].max(0) + v[i].min(0)) / 2; o[i] = nz((v[i] - c) / np.array([7.4, 9.5, 6.]) ** 2); a, b, c = s.nb
        for _ in range(3): g = np.stack([np.bincount(a, o[b, j], len(v)) for j in range(3)], 1) / c[:, None]; o = nz(o * .5 + g * .5)
        return o
    def kick(s, q):   # one running shoe: heel cup, collar, toe box, sole with a little spring at the toe
        n0 = s.head('foot.' + q); fw = s.J['toe2-1.' + q + '____head'] - n0; fw[1] = 0; fw = nz(fw); up = np.array([0, 1., 0]); sd = np.cross(fw, up); i = np.where((s.ft > .6) & (s.v[:, 2] * (1 if q == 'R' else -1) > 0))[0]; X = (s.v[i] - n0) @ fw; x0, x1 = X.min() - .55, X.max() + .75; L = x1 - x0; k = L / 15.4; inn = -1 if q == 'R' else 1
        st = np.array([0, .015, .05, .11, .18, .26, .34, .42, .5, .58, .66, .74, .82, .89, .945, .98, 1]); hw = np.interp(st, [0, .015, .05, .12, .25, .38, .5, .62, .74, .86, .945, .98, 1], [.2, .95, 1.6, 2.02, 2.12, 2.05, 2.15, 2.42, 2.5, 2.3, 1.8, 1.2, .35]) * k; top = np.interp(st, [0, .05, .12, .22, .34, .44, .54, .66, .78, .9, .96, 1], [3.2, 5.1, 5.35, 5.1, 5.0, 4.45, 3.75, 3.1, 2.75, 2.45, 2.1, 1.3]) * k; bot = np.interp(st, [0, .03, .1, .3, .5, .72, .86, .95, 1], [1.3, .55, .1, .05, .12, 0, .2, .55, .95]) * k; cz = np.interp(st, [0, .3, .6, .85, 1], [0, 0, .05, .3, .55]) * k * inn
        m = 28; an = np.linspace(0, 2 * np.pi, m, endpoint=False); c, si = np.cos(an), np.sin(an); P, N, U = [], [], []
        for j, t in enumerate(st):
            mid = (top[j] * .42 + bot[j] * .58); e = np.where(si > 0, 2.1, 3.6); r = (np.abs(c) ** e + np.abs(si) ** e) ** (-1 / e); hh = np.where(si > 0, top[j] - mid, mid - bot[j]); y = mid + r * si * hh; z = cz[j] + r * c * hw[j]; P.append(n0 + np.outer(np.full(m, x0 + L * t), fw) + np.outer(y + s.floor - n0[1], up) + np.outer(z, sd)); U.append(np.stack([np.full(m, t), y / k, z / k * inn], 1))
        P, U = np.vstack(P), np.vstack(U); T = np.array([[j * m + i, j * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(st) - 1) for i in range(m)] + [[j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(len(st) - 1) for i in range(m)], np.int32); n = normals(P, T); cc = np.stack([P[j * m:(j + 1) * m].mean(0) for j in range(len(st))]).repeat(m, 0); n = n * (1 if ((P - cc) * n).sum() > 0 else -1); return dict(q=q, P=P, T=T, n=n, U=U, w=sm(.62, .8, U[:, 0]))
    def kickpose(s, g): a, b = s.N['foot' + g['q']], s.N['toe' + g['q']]; w = g['w'][:, None]; A, t = s.A, s.t; f = lambda M: g['P'] @ A[M].T + t[M]; return f(a) * (1 - w) + f(b) * w, nz(g['n'] @ np.linalg.inv(A[a]) * (1 - w) + g['n'] @ np.linalg.inv(A[b]) * w)
def hairline(b, tied=False):   # height of the edge of the hair, going round from the forehead to the nape. tied: long hair drawn back lies over the temples and the tops of the ears
    th = np.degrees(np.arctan2(np.abs(b[:, 0]), b[:, 2] - .42))
    if tied: return np.interp(th, [0, 22, 40, 52, 64, 78, 92, 112, 135, 180], [8.0, 7.97, 7.82, 7.52, 7.28, 7.12, 7.1, 7.05, 6.62, 6.45])
    return np.interp(th, [0, 25, 48, 62, 76, 86, 96, 112, 135, 180], [7.99, 7.97, 7.86, 7.62, 7.42, 7.08, 7.34, 7.2, 6.62, 6.5])
