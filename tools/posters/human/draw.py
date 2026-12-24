"""Turns a dressed, posed person into flat colours, frame by frame. python3 draw.py poses.json labdir"""
from scipy import ndimage as NDI
import sys, json, os, numpy as np
from human import *
KEY = np.array([.62, .6]); KEY = KEY / np.linalg.norm(KEY)
def shift(a, dx, dy, fill): r = np.full_like(a, fill); H, W = a.shape; r[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)] = a[max(0, dy):H - max(0, -dy), max(0, dx):W - max(0, -dx)]; return r
def run(J, out, only=None):
    K = J['K']; hu = Dressed(K); R = J['R']; W, H = round(J['w'] * R), round(J['h'] * R); pal = {}; col = J['col']; nm = J['name']; os.makedirs(out, exist_ok=True); hexs = lambda c: c if isinstance(c, str) else '#%02X%02X%02X' % tuple(int(q) for q in c)
    def ix(c, k): q = hexs(c) + '|' + str(k); return pal.setdefault(q, len(pal)) + 1
    skin, hair = K['skin'], K.get('hair', '#1D1416'); dk = '#24130F'; rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float); mixh = lambda a, b, t: '#%02X%02X%02X' % tuple(int(round(q)) for q in rgb(a) * (1 - t) + rgb(b) * t); lip = K.get('lip') or mixh(skin, '#5E1F1C', .46 if K.get('fem') else .3); do = K.get('do', 'fade'); hat = do in ('hijab', 'wrap', 'swim'); brim = do in ('bucket', 'hat', 'cap', 'backcap', 'helmet'); bald = do == 'bald'
    sh_t = -.16 if J.get('shade') is None else J['shade']; rd = np.array(J.get('rd') or [.72, .5, -.48]); rd = rd / np.linalg.norm(rd); rimw = 1.1 if J.get('rim') is None else J['rim']
    HB = []; HN = []; pe = J.get('persp'); PC = np.array([(J['ox'] + pe['cx']) * R, (J['oy'] + pe['cy']) * R]) if pe else None
    def eye(v):
        if not pe: return v
        k = pe['D'] * R / np.maximum(pe['D'] * R - v[..., 2], pe['D'] * R * .12); o = np.array(v, float); o[..., :2] = PC + (o[..., :2] - PC) * k[..., None]; return o
    for fi, fr in enumerate(J['fr']):
        if only is not None and fi not in only: continue
        V, Tt, CUT, KIND, REG, NRM, BASE, REST = [], [], [], [], [], [], [], []; off = 0; mats = []
        def add(v, T, cut, reg, n, base, rest, mat):
            nonlocal off
            v = eye(v); V.append(v); Tt.append(T + off); CUT.append(cut); KIND.append(np.full(len(T), len(mats))); REG.append(reg); NRM.append(n); BASE.append(base); REST.append(rest); mats.append(mat); off += len(v)
        for P in fr['all'] or []:
            S = P['S'] / J['U'] * R; Q = M3(P['cam']); mv = np.array(P['mv']) / J['U'] * R; v, _ = hu.pose(P); w = lambda p: (p * S) @ Q.T + mv; T = hu.T; far = {'R': (1, 3), 'L': (2, 4)}.get(P['far'], ()); reach = J['parts'] == 'reach'; hdy, hdl = J['parts'] == 'head', J['parts'] == 'headless'; hq = eye(w(np.array(P['hb'], float))); hu_ = (M3(P['cam']) @ M3(P['MH']))[:, 1]; HB.append([round(float(hq[0] / R), 3), round(float(J['h'] - hq[1] / R), 3), round(float(np.arctan2(hu_[0], hu_[1])), 4)]) if len(HB) == fi else 0; HN.append(sum([[round(float(c[0] / R), 3), round(float(J['h'] - c[1] / R), 3)] for c in (eye(w(np.array(P['arms'][q]['wr'], float) + np.array(P['arms'][q]['dr'], float) * 5.6)) for q in 'RL')], [])) if J.get('hands') and len(HN) == fi else 0; pv = w(v); bn = normals(v, T, 5, hu.nb) @ Q.T; own = lambda T: T[((hu.arm_t[T] > .97) | (hu.leg_t[T] > .12) & (hu.leg_t[T] < 1.02)).all(1)]; T2 = own(T) if reach else T[(hu.reg[T] == 5).any(1)] if hdy else T[~(hu.reg[T] == 5).all(1)] if hdl else T
            e = hu.eye if T2 is T else (T2 >= 13380).any(1) if hdy else np.zeros(len(T2), bool); add(pv, T2[~e], hu.hide.astype(np.float32), hu.reg, bn, V0, hu.v, ('skin', far, P)); 
            if e.any() and not hdl: add(pv, T2[e], np.ones(len(v), np.float32), hu.reg, bn, V0, hu.v, ('eye', far, P))
            A = (hu.W @ hu.A.reshape(len(hu.A), 9)).reshape(-1, 3, 3); tr = hu.W @ hu.t
            for g in ([] if hdy else hu.G):
                p = np.einsum('nij,nj->ni', A, g['p']) + tr; t = g['t'] if not reach else own(g['t']); add(w(p), t, g['f'], hu.reg, normals(p, T, 9 if g['n'] in ('top', 'short') else 3, hu.nb) @ Q.T, V0, g['p'], (g['n'], far, P))
            for g in ([] if reach or hdy else hu.kicks): p, nr = hu.kickpose(g); add(w(p), g['T'], np.ones(len(p), np.float32), np.full(len(p), 3 if g['q'] == 'R' else 4), nr @ Q.T, np.zeros((len(p), 3)), g['U'], ('kick', far, P))
        for p in fr['prims']:
            if p['m'] == 'band' or J['parts'] == 'headless' and (p['tag'] == 'hair' or p['m'] in ('tie', 'cap', 'visor', 'strapm', 'ring', 'gog', 'glass')): continue
            if p['m'] == 'hair' and p['tag'] == 'hair' and p['t'] == 1 and do not in ('hat', 'puff', 'puffs', 'bun', 'curly', 'hightop', 'afro', 'bob', 'long'): continue
            q = dict(p, a=[c / J['U'] * R for c in p['a']], ra=p['ra'] / J['U'] * R, rb=p['rb'] / J['U'] * R, b=[c / J['U'] * R for c in p['b']] if p['t'] != 4 and p['t'] != 5 else ([p['b'][0], p['b'][1] / J['U'] * R, p['b'][2] / J['U'] * R])); v, T = solid(dict(q, fine=1) if p.get('bump') else q)
            if not len(T): continue
            if p.get('bump'): nn = normals(v, T); S0 = p['S'] / J['U'] * R if 'S' in p else R; q3 = (v - np.array(q['a'])) / R; v = v + nn * (p['bump'] / J['U'] * R * 2.1 * (np.abs(np.sin(q3[:, 0] * .95 + q3[:, 1] * .35 + 1)) * np.abs(np.sin(q3[:, 1] * 1.0 - q3[:, 2] * .3 + 2)) + .8 * np.abs(np.sin(q3[:, 2] * 1.0 + q3[:, 0] * .4)) - .8))[:, None]
            add(v, T, np.ones(len(v), np.float32), np.full(len(v), 5 if p['tag'] == 'hair' else 20 + p['g'] % 900), normals(v, T), np.zeros((len(v), 3)), np.zeros((len(v), 3)), ('p:' + p['m'], (), p))
        V_ = np.vstack(V).astype(np.float32); T_ = np.ascontiguousarray(np.vstack(Tt).astype(np.int32)); C_ = np.concatenate(CUT).astype(np.float32); kind = np.concatenate(KIND); reg = np.concatenate(REG); Nn = np.vstack(NRM); Bs = np.vstack(BASE); Rs = np.vstack(REST)
        tid = np.full(W * H, -1, np.int32); u = np.zeros(W * H, np.float32); vv = np.zeros(W * H, np.float32); zb = np.full(W * H, -1e9, np.float32); LIB.raster(W, H, len(T_), PT(T_), PT(V_), PT(C_), PT(tid), PT(u), PT(vv), PT(zb)); m = np.where(tid >= 0)[0]; t = T_[tid[m]]; w0 = 1 - u[m] - vv[m]; at = lambda A: A[t[:, 0]] * (w0[:, None] if A.ndim > 1 else w0) + A[t[:, 1]] * (u[m][:, None] if A.ndim > 1 else u[m]) + A[t[:, 2]] * (vv[m][:, None] if A.ndim > 1 else vv[m])
        n = nz(at(Nn)); kd = kind[tid[m]]; best = np.argmax(np.stack([w0, u[m], vv[m]]), 0); rg = reg[t[np.arange(len(t)), best]]; bs = at(Bs); rs = at(Rs); lab = np.zeros(len(m), np.int32); K_ = np.zeros(len(m), np.int8); flat = np.zeros(len(m), bool); norim = np.zeros(len(m), bool); farm = np.zeros(len(m), bool); lift = np.zeros(len(m)); draw = np.zeros(len(m), bool); cols = np.zeros(len(m), np.int32); CL = []; cid = lambda c: (CL.append(hexs(c)) or len(CL) - 1) if hexs(c) not in CL else CL.index(hexs(c)); grp = rg.copy()
        for mi, (mt, far, P) in enumerate(mats):
            s = kd == mi
            if not s.any(): continue
            if far: farm[s] = np.isin(rg[s], far)
            B, Y = bs[s], rs[s]; c = np.full(s.sum(), cid(skin)); fl = np.zeros(s.sum(), bool); dr = np.zeros(s.sum(), bool); ax = np.abs(B[:, 0]); by, bz = B[:, 1], B[:, 2]
            if mt == 'skin':
                fc = P['fc']; hd = rg[s] == 5; front = hd & (bz > .95)
                if not hat and not bald: c[hd & (by > hairline(B)) & (by > 6.3)] = cid(hair)
                if K.get('beard'): c[hd & (by < 6.93 - .0 * ax) & (by < np.interp(bz, [.3, .6, 1.2, 1.6], [7.15, 6.98, 6.72, 6.9])) & (bz > .3 - 0 * ax) & (by > 6.08 + (1.2 - bz) * .16)] = cid(hair)
                if K.get('goatee'): c[front & (ax < .23) & (by < 6.5) & (by > 6.12)] = cid(hair)
                if K.get('stache') or K.get('goatee') or K.get('beard'): c[front & (ax < .3) & (by > 6.775 + ax * -.2) & (by < 6.862 - ax * .32)] = cid(hair)
                lp = front & (bz > 1.3) & ((ax / .285) ** 2 + ((by - 6.645) / np.where(by > 6.645, .14 - .02 * np.exp(-(ax / .05) ** 2), .155)) ** 2 < 1); c[lp] = cid(lip); fl[lp] = True; mo = lp & (np.abs(by - 6.652 - (fc.get('c', 0) or 0) * (ax / .27) ** 2 * .03) < .02) & (ax < .245); inn = hd & (bz < 1.44) & (bz > .7) & (ax < .24) & (by > 6.45) & (by < 6.8) & (n[s][:, 0] * 0 + 1 > 0) & ((fc.get('m', 0) or 0) > .05) & (np.abs(by - 6.65) < .1); c[mo | inn] = cid(dk); fl[mo | inn] = True
                b0 = (fc.get('b', 0) or 0); yb = 7.525 + .055 * np.sin(np.clip((ax - .12) / .43, 0, 1) * np.pi * .86) + np.where(b0 < 0, -b0 * .05, 0) - max(b0, 0) * .07 * np.clip((.34 - ax) / .22, 0, 1); bw = np.interp(ax, [.1, .2, .4, .56], [.04, .052, .04, .012]) * (K.get('brow') or (.86 if K.get('fem') else 1.1)); br = front & (ax > .1) & (ax < .56) & (np.abs(by - yb) < bw) & (bz > .9); c[br] = cid(hair if hair[1:3] < '70' else mixh(hair, '#5A4A42', .4)); fl[br] = True
                no = front & (np.hypot((ax - .078) / 1.35, by - 6.935) < .034) & (bz > 1.4); c[no] = cid(dk); fl[no] = True
                ear = hd & (ax > .775) & (by > 6.9) & (by < 7.6) & (bz > .1) & (bz < .78); c[ear] = cid(skin); inr = ear & (np.hypot((bz - .47) / .75, by - 7.23) < .13); c[inr] = cid(mixh(skin, '#2A1210', .42)); grp[np.where(s)[0][ear]] = 6
                if K.get('band') and not hat and not brim: q = hd & (np.abs(by - 7.93 - (bz - .4) * .1) < .16); c[q] = cid(K['band'])
                if K.get('wrist'): q = np.abs(Y_arm(hu, t, w0, u[m], vv[m], s, tid, m) - 1.86) < .07; c[q & np.isin(rg[s], (1, 2))] = cid(K['wrist'])
            elif mt == 'eye':
                e = np.array([.3078, 7.284]); r = np.hypot(ax - e[0] + .0, by - e[1]); c[:] = cid(mixh('#FFFFFF', skin, .22)); q = r < .098; c[q] = cid(dk); fl[:] = True
                if P['fc'].get('shut'): c[:] = cid(skin); fl[:] = False
            elif mt in ('top', 'suit', 'leg', 'short', 'sock', 'shoe'):
                bc = {'top': K.get('top'), 'suit': K.get('top'), 'leg': K.get('leg'), 'short': K.get('short'), 'sock': K.get('sock') or K.get('shoe', '#FFFFFF'), 'shoe': K.get('shoe', '#FFFFFF')}[mt]; c[:] = cid(bc); f = at(np.concatenate(CUT))[s]
                if mt == 'top' and K.get('stripe'): c[(np.abs(Y[:, 1] - 9.4) < 1.45) & np.isin(rg[s], (0, 3, 4))] = cid(K['stripe'])
                if mt == 'top' and K.get('trim') and K.get('cut') in ('tee',): c[np.isin(rg[s], (1, 2)) & (f < 1.1)] = cid(K['trim'])
                if mt == 'short' and K.get('trim'): c[np.isin(rg[s], (3, 4)) & (f < 1.6) & (Y[:, 1] < -6)] = cid(K['trim'])
                if mt == 'short' and K.get('side'): c[(np.abs(Y[:, 0] - 1) < .9) & (np.abs(Y[:, 2]) > 5)] = cid(K['side'])
                if mt == 'shoe':
                    q = (Y[:, 0] - hu.J['foot.R____head'][0]); c[((q > 4) & (q < 5.1)) | ((q > 6.2) & (q < 7.2))] = cid(K.get('lace', '#FFFFFF')); so = Y[:, 1] < hu.floor + 1.35; c[so] = cid(K.get('sole', '#FFFFFF')); tr_ = Y[:, 1] < hu.floor + .1; c[tr_] = cid(K.get('tread') or ('#D8D0BE' if min(rgb(K.get('shoe', '#FFFFFF'))) > 200 else mixh(K.get('shoe'), '#FFFFFF', .25))); norim[np.where(s)[0][so]] = True
                if mt in ('top', 'suit') : dr |= (f > 0) & (f < .32)
            elif mt == 'kick':
                sc, lc, T_, Yy_, Z_ = K.get('shoe', '#FFFFFF'), K.get('lace') or ('#FFFFFF' if min(rgb(K.get('shoe', '#FFFFFF'))) < 200 else '#262C02'), Y[:, 0], Y[:, 1], Y[:, 2]; c[:] = cid(sc); bt = np.interp(T_, [0, .03, .1, .3, .5, .72, .86, .95, 1], [1.3, .55, .1, .05, .12, 0, .2, .55, .95]); tp = np.interp(T_, [0, .05, .12, .22, .34, .44, .54, .66, .78, .9, .96, 1], [3.2, 5.1, 5.35, 5.1, 5.0, 4.45, 3.75, 3.1, 2.75, 2.45, 2.1, 1.3])
                q = (np.abs(T_ - .47 - (Yy_ - 2) * -.045) < .034) & (Yy_ < tp - .55); c[q] = cid(lc); q = (tp - Yy_ < .62) & (np.abs(Z_) < 1.15) & (np.abs((T_ - .42) % .085 - .042) < .021) & (T_ > .42) & (T_ < .67); c[q] = cid(lc); c[(T_ < .055) & (Yy_ > 2.6)] = cid(lc); c[(T_ > .9)] = cid(mixh(sc, '#FFFFFF', .0))
                so = Yy_ < bt + np.interp(T_, [0, .3, .8, 1], [1.75, 1.45, 1.0, .75]); c[so] = cid(K.get('sole', '#FFFFFF')); norim[np.where(s)[0][so]] = True; c[Yy_ < bt + .22] = cid(K.get('tread') or ('#E4DCC9' if min(rgb(sc)) > 200 else mixh(sc, '#FFFFFF', .2)))
            else: q = col.get(mt[2:], {'c': '#888888'}); c[:] = cid(q['c']); fl[:] = bool(q.get('flat')); norim[s] = bool(q.get('norim')); farm[s] = bool(q.get('far')) or bool(P.get('far')) and mt != 'p:hair'
            cols[s] = c; flat[s] = fl; draw[s] |= dr
        hr = np.isin(cols, [CL.index(hexs(hair))] if hexs(hair) in CL else []); lift[hr] = -.12
        full = lambda a, f: (lambda q: (q.__setitem__(m, a), q.reshape(H, W))[1])(np.full(W * H, f, a.dtype)); Zf = zb.reshape(H, W); Gf = full(grp.astype(np.int32), -1); Kf = full(kd.astype(np.int32), -1); J0 = 1.35 * R; LP = max(1, round(.8 * R * .5)); ln = np.zeros((H, W), bool)
        for dx, dy in ((LP, 0), (-LP, 0), (0, LP), (0, -LP), (int(LP * .7), int(LP * .7)), (-int(LP * .7), int(LP * .7)), (int(LP * .7), -int(LP * .7)), (-int(LP * .7), -int(LP * .7))): zz = shift(Zf, dx, dy, -1e9); g = shift(Gf, dx, dy, -1); dz = np.where((g >= 0) & (Gf >= 0), zz - Zf, 0); ln |= (dz > J0) & ((g != Gf) | (dz > J0 * 2.6)); ln |= (Gf == 5) & (g == 6) & (dz > .3 * R) & (dy >= 0)
        # the upper eyelid: one dark line, the heaviest on the face
        ey = np.isin(kd, [i for i, q in enumerate(mats) if q[0] == 'eye']); k = np.zeros(len(m), np.int8); lf = ln.ravel()[m]
        if ey.any():
            E = full(ey, False); lid = np.zeros((H, W), bool); r = max(1, round((.27 if K.get('fem') else .19) * R)); [lid.__ior__(shift(E, dx, d, False)) for d in range(1, r + 1) for dx in (-1, 0, 1)]; lid &= ~E; lm = lid.ravel()[m] & (rg == 5); cols[lm] = cid(dk); flat |= lm; near = np.zeros((H, W), bool); [near.__ior__(shift(E, dx, dy, False)) for dx in range(-R // 2, R // 2 + 1, 2) for dy in range(-R // 2, R // 2 + 1, 2)]; lf &= ~near.ravel()[m]
        lit = n[:, 0] * KEY[0] + n[:, 1] * KEY[1]; k[lit < lift + sh_t] = 1; k = tidy(k, m, W, H, R, cols); farm &= J.get('wet') is None; k[farm] = 4; e = n[:, 0] * rd[0] + n[:, 1] * rd[1]; yy, xx = m // W, m % W; rr = rimw * R * (.45 + .75 * e) * np.where(farm, .8, 1); X = np.round(xx + n[:, 0] * rr).astype(int); Yy = np.round(yy - n[:, 1] * rr).astype(int); oob = (X < 0) | (Yy < 0) | (X >= W) | (Yy >= H); bg = oob.copy(); q = ~oob; bg[q] = tid[Yy[q] * W + X[q]] < 0; k[(e > .16) & bg & ~norim] = 3; k[flat] = 0; k[draw & ~farm] = 5; k[lf] = 2
        if J.get('wet') is not None:   # what is under the surface takes the colour of the water; a bright line where the water meets the skin
            lv = (J['wet'] + np.clip(((m // W) / R - J['wetc'] + 13) * .42, 0, 7) + .7 * np.sin((m % W) / R * .42 + 6.283 * fi / J['n']) + .6 * np.sin((m // W) / R * .3 - 12.566 * fi / J['n'])) * R; w = Zf.ravel()[m] < lv; al = full(np.ones(len(m), np.float32), 0); wf = full(w.astype(np.float32), 0); sg = 1.1 * R; q = NDI.gaussian_filter(wf, sg) / np.maximum(NDI.gaussian_filter(al, sg), 1e-3); WM = q > .5; w = WM.ravel()[m]; k[w & np.isin(k, (0, 3))] = 6; k[w & (k == 1)] = 7; k[w & np.isin(k, (2, 5))] = 7; ed = (np.abs(q - .5) < .5) & (al > 0) & ~WM; r = max(1, round(.3 * R)); near = NDI.distance_transform_edt(~(WM & (al > 0))) <= r; b = (near & ed).ravel()[m]; cols[b] = cid('#FFFFFF'); k[b] = 0
        L = np.zeros(W * H, np.uint8); 
        for ci in np.unique(cols):
            for kk in np.unique(k[cols == ci]): L[m[(cols == ci) & (k == kk)]] = ix(CL[ci], kk)
        if J['parts'] == 'head': L[m[(n[:, 2] < -.08) & (rg == 5)]] = 0   # nothing of the inside of the neck
        L.tofile(f'{out}/{nm}-{fi:03d}.lab')
    json.dump(dict(name=nm, W=W, H=H, R=R, n=J['n'], pp=J['pp'], secs=J['secs'], ox=J['ox'], oy=J['oy'], pal=list(pal), tol=J.get('tol'), hn=HN or None, hd=HB if J['parts'] in ('head', 'headless') else None), open(f'{out}/{nm}.json', 'w')); return pal
def tidy(k, m, W, H, R, cols):   # one clean edge between light and shade: no specks of either
    from scipy import ndimage as nd
    x, y = m % W, m // W; x0, x1, y0, y1 = max(0, x.min() - 2), x.max() + 3, max(0, y.min() - 2), y.max() + 3; in_ = np.zeros(W * H, bool); in_[m] = True; cut = lambda a: a.reshape(H, W)[y0:y1, x0:x1]; edge = nd.maximum_filter(~cut(in_), 3); wi = min(x1, W) - x0; at = (y - y0) * wi + (x - x0)
    for v in (1, 0):
        a = np.zeros(W * H, bool); a[m] = k == v; L, n = nd.label(cut(a)); 
        if not n: continue
        s = np.bincount(L.ravel()); small = s < (9 if v else 5) * R * R; small[0] = False; q = small[L.ravel()[at]]
        touch = np.zeros(n + 1, bool); touch[np.unique(L[edge & (L > 0)])] = True; q &= ~touch[L.ravel()[at]] | (s[L.ravel()[at]] < 1.5 * R * R); k[q] = 1 - v
    return k
def Y_arm(hu, t, a, b, c, s, tid, m): A = hu.arm_t; q = t[s]; q = np.where(q < len(A), q, 0); return A[q[:, 0]] * a[s] + A[q[:, 1]] * b[s] + A[q[:, 2]] * c[s]
if __name__ == '__main__': J = json.load(open(sys.argv[1])); run(J, sys.argv[2])
