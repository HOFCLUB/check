"""Turns a dressed, posed person into flat colours, frame by frame. python3 draw.py poses.json labdir"""
from scipy import ndimage as NDI
import sys, json, os, numpy as np
from human import *
KEY = np.array([.62, .6]); KEY = KEY / np.linalg.norm(KEY)
def shift(a, dx, dy, fill): r = np.full_like(a, fill); H, W = a.shape; r[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)] = a[max(0, dy):H - max(0, -dy), max(0, dx):W - max(0, -dx)]; return r
def run(J, out, only=None):
    K = J['K']; hu = Dressed(K); R = J['R']; W, H = W_, H_ = round(J['w'] * R), round(J['h'] * R); pal = {}; col = J['col']; nm = J['name']; os.makedirs(out, exist_ok=True); hexs = lambda c: c if isinstance(c, str) else '#%02X%02X%02X' % tuple(int(q) for q in c)
    def ix(c, k, f=0): q = hexs(c) + '|' + str(k) + ('|f' if f else ''); return pal.setdefault(q, len(pal)) + 1   # f: a feature of the face, traced finely
    skin, hair = K['skin'], K.get('hair', '#1D1416'); dk = '#24130F'; rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float); mixh = lambda a, b, t: '#%02X%02X%02X' % tuple(int(round(q)) for q in rgb(a) * (1 - t) + rgb(b) * t); lip = K.get('lip') or mixh(skin, '#B5322B' if skin[1:3] > '90' else '#A8402F', .42); do = K.get('do', 'fade'); hat = do in ('hijab', 'wrap', 'swim'); brim = do in ('bucket', 'hat', 'cap', 'backcap', 'helmet'); bald = do == 'bald'; tied = bool(K.get('fem')) and do in ('high', 'pony', 'bun', 'puff', 'puffs', 'bob', 'long', 'curly')
    lock2 = (col.get('lock2') or {}).get('c') or hair
    sh_t = -.1 if J.get('shade') is None else J['shade']; rd = np.array(J.get('rd') or [.72, .5, -.48]); rd = rd / np.linalg.norm(rd); rimw = 1.1 if J.get('rim') is None else J['rim']
    HB = []; HN = []; pe = J.get('persp'); PC = np.array([(J['ox'] + pe['cx']) * R, (J['oy'] + pe['cy']) * R]) if pe else None
    def eye(v):
        if not pe: return v
        k = pe['D'] * R / np.maximum(pe['D'] * R - v[..., 2], pe['D'] * R * .12); o = np.array(v, float); o[..., :2] = PC + (o[..., :2] - PC) * k[..., None]; return o
    for fi, fr in enumerate(J['fr']):
        if only is not None and fi not in only: continue
        V, Tt, CUT, KIND, REG, NRM, BASE, REST = [], [], [], [], [], [], [], []; off = 0; mats = []
        def add(v, T, cut, reg, n, base, rest, mat):
            nonlocal off
            if pe and pe.get('plank'):   # somebody on a bench, seen from above and behind: whatever goes down past the far edge of the plank is behind the wood. Follow the line from the eye to the point: does it go through the plank?
                Y, Z = v[:, 1] / R - J['oy'], v[:, 2] / R; zc = pe['D'] + (Z - pe['D']) * pe['cy'] / (pe['cy'] - np.minimum(Y, 0)); cut = np.minimum(cut, np.maximum(Y + .4, -pe['plank'] - zc)).astype(np.float32)
            v = eye(v); V.append(v); Tt.append(T + off); CUT.append(cut); KIND.append(np.full(len(T), len(mats))); REG.append(reg); NRM.append(n); BASE.append(base); REST.append(rest); mats.append(mat); off += len(v)
        for P in fr['all'] or []:
            S = P['S'] / J['U'] * R; Q = M3(P['cam']); mv = np.array(P['mv']) / J['U'] * R; v, RV = hu.pose(P); dn = nz(np.einsum('nij,nj->ni', RV, hu.dn)); w = lambda p: (p * S) @ Q.T + mv; T = hu.T; far = {'R': (1, 3), 'L': (2, 4)}.get(P['far'], ()); reach = J['parts'] == 'reach'; hdy, hdl = J['parts'] == 'head', J['parts'] == 'headless'; hq = eye(w(np.array(P['hb'], float))); hu_ = (M3(P['cam']) @ M3(P['MH']))[:, 1]; HB.append([round(float(hq[0] / R), 3), round(float(J['h'] - hq[1] / R), 3), round(float(np.arctan2(hu_[0], hu_[1])), 4)]) if len(HB) == fi else 0; HN.append(sum([[round(float(c[0] / R), 3), round(float(J['h'] - c[1] / R), 3)] for c in (eye(w(np.array(P['arms'][q]['grip'][:3], float) if P['arms'][q].get('grip') else np.array(P['arms'][q]['wr'], float) + np.array(P['arms'][q]['dr'], float) * 5.6)) for q in 'RL')], [])) if J.get('hands') and len(HN) == fi else 0; pv = w(v); bn = nz(normals(v, T, 5, hu.nb) * .05 + dn * .95) @ Q.T; own = lambda T: T[((hu.arm_t[T] > .97) | (hu.leg_t[T] > .12) & (hu.leg_t[T] < 1.02)).all(1)]; T2 = own(T) if reach else T[(hu.reg[T] == 5).any(1)] if hdy else T[~(hu.reg[T] == 5).all(1)] if hdl else T
            e = hu.eye if T2 is T else (T2 >= 13380).any(1) if hdy else np.zeros(len(T2), bool); add(pv, T2[~e], hu.hide.astype(np.float32), hu.reg, bn, V0, hu.v, ('skin', far, P)); 
            if e.any() and not hdl: add(pv, T2[e], np.ones(len(v), np.float32), hu.reg, bn, V0, hu.v, ('eye', far, P))
            A = (hu.W @ hu.A.reshape(len(hu.A), 9)).reshape(-1, 3, 3); tr = hu.W @ hu.t
            for g in ([] if hdy else hu.G):
                p = np.einsum('nij,nj->ni', A, g['p']) + tr; p = hu.fill(p) if g['n'] in ('short', 'leg') else p; t = g['t'] if not reach else own(g['t']); add(w(p), t, g['f'], hu.reg, nz(normals(p, T, 14 if g['n'] in ('top', 'short') else 5, hu.nb) * .1 + dn * .9) @ Q.T, V0, g['p'], (g['n'], far, P))
            for g in ([] if reach or hdy else hu.kicks): p, nr = hu.kickpose(g); add(w(p), g['T'], np.ones(len(p), np.float32), np.full(len(p), 3 if g['q'] == 'R' else 4), nr @ Q.T, np.zeros((len(p), 3)), g['U'], ('kick', far, P))
        wr_ = 0
        for p in fr['prims']:
            if p['m'] == 'band' or J['parts'] == 'headless' and (p['tag'] == 'hair' or p['m'] in ('tie', 'cap', 'visor', 'strapm', 'ring', 'gog', 'glass')): continue
            if p['m'] == 'hair' and p['tag'] == 'hair' and p['t'] == 1 and not p.get('bump') and do not in ('hat', 'bob', 'long', 'high'): continue
            q = dict(p, a=[c / J['U'] * R for c in p['a']], ra=p['ra'] / J['U'] * R, rb=p['rb'] / J['U'] * R, b=[c / J['U'] * R for c in p['b']] if p['t'] != 4 and p['t'] != 5 else ([p['b'][0], p['b'][1] / J['U'] * R, p['b'][2] / J['U'] * R])); hm = do == 'helmet' and p['m'] == 'cap'; v, T, loc = (*solid(dict(q, fine=1) if p.get('bump') else q), None)
            if do == 'wrap' and p['m'] == 'cap':
                if not wr_: wr_ = 1; hw = lambda z: w(np.array(P['hb'], float) + np.asarray(z) @ M3(P['MH']).T); [add(hw(wv), wT, np.ones(len(wv), np.float32), np.full(len(wv), 5000 + wk), nz(normals(hw(wv), wT, 2) * .82 + .18 * nz(hw(wv) - hw(wm))), wu, np.zeros((len(wv), 3)), ('p:cap', (), p)) for wv, wT, wu, wm, wk in wrap(hu)]
                continue
            if hm: hv, T, loc, mid = helmet(hu); hw = lambda z: w(np.array(P['hb'], float) + np.asarray(z) @ M3(P['MH']).T); v = hw(hv); q['a'] = hw(mid)
            if not len(T): continue
            if p.get('bump') and p['m'] == 'hair':   # curls: the mass, and round it a crowd of small rounds, a few of them catching the light
                for cv, cT, cn, cm in curls(q): add(cv, cT, np.ones(len(cv), np.float32), np.full(len(cv), 5), cn, np.zeros((len(cv), 3)), np.zeros((len(cv), 3)), ('p:' + cm, (), p))
                continue
            add(v, T, np.ones(len(v), np.float32), np.full(len(v), 5000 + p['g'] % 900 if p['m'] in ('lock', 'lock2', 'bead') else 5 if p['tag'] == 'hair' else 20 + p['g'] % 900), nz(normals(v, T) * .3 + .7 * nz(v - np.array(q['a'], float) + np.array([0, 1.6 * R, 0]))) if hm else normals(v, T), loc if hm else np.zeros((len(v), 3)), np.zeros((len(v), 3)), ('p:' + p['m'], (), p))
        V_ = np.vstack(V).astype(np.float32); T_ = np.ascontiguousarray(np.vstack(Tt).astype(np.int32)); C_ = np.concatenate(CUT).astype(np.float32); kind = np.concatenate(KIND); reg = np.concatenate(REG); Nn = np.vstack(NRM); Bs = np.vstack(BASE); Rs = np.vstack(REST)
        # only the part of the sheet this person fills, with a little room round it
        g_ = 5 * R; x0_, y0_ = (max(0, int(V_[:, i].min()) - g_) for i in (0, 1)); W, H = min(W_, int(V_[:, 0].max()) + g_) - x0_, min(H_, int(V_[:, 1].max()) + g_) - y0_; V_[:, 0] -= x0_; V_[:, 1] -= y0_
        tid = np.full(W * H, -1, np.int32); u = np.zeros(W * H, np.float32); vv = np.zeros(W * H, np.float32); zb = np.full(W * H, -1e9, np.float32); LIB.raster(W, H, len(T_), PT(T_), PT(V_), PT(C_), PT(tid), PT(u), PT(vv), PT(zb)); m = np.where(tid >= 0)[0]; t = T_[tid[m]]; w0 = 1 - u[m] - vv[m]; at = lambda A: A[t[:, 0]] * (w0[:, None] if A.ndim > 1 else w0) + A[t[:, 1]] * (u[m][:, None] if A.ndim > 1 else u[m]) + A[t[:, 2]] * (vv[m][:, None] if A.ndim > 1 else vv[m])
        n = nz(at(Nn)); kd = patch(kind[tid[m]], [q[0] for q in mats], m, W, H, R); best = np.argmax(np.stack([w0, u[m], vv[m]]), 0); rg = reg[t[np.arange(len(t)), best]]; bs = at(Bs); rs = at(Rs); lab = np.zeros(len(m), np.int32); K_ = np.zeros(len(m), np.int8); fin = np.zeros(len(m), bool); flat = np.zeros(len(m), bool); norim = np.zeros(len(m), bool); farm = np.zeros(len(m), bool); lift = np.zeros(len(m)); draw = np.zeros(len(m), bool); cols = np.zeros(len(m), np.int32); pen_ = np.zeros(len(m), bool); CL = []; cid = lambda c: (CL.append(hexs(c)) or len(CL) - 1) if hexs(c) not in CL else CL.index(hexs(c)); grp = rg.copy()
        for mi, (mt, far, P) in enumerate(mats):
            s = kd == mi
            if not s.any(): continue
            if far: farm[s] = np.isin(rg[s], far)
            B, Y = bs[s], rs[s]; c = np.full(s.sum(), cid(skin)); fl = np.zeros(s.sum(), bool); dr = np.zeros(s.sum(), bool); ax = np.abs(B[:, 0]); by, bz = B[:, 1], B[:, 2]
            if mt == 'skin':
                pt_ = t[s] % len(hu.v); pw_ = np.stack([w0[s], u[m][s], vv[m][s]], 1); c[(hu.palm[pt_] * pw_).sum(1) > .16] = cid(mixh(skin, '#F4BC98', float(np.clip(.78 - .62 * rgb(skin).mean() / 255, .28, .6))))   # palms and soles are lighter than the rest, on everybody, most of all on dark skin
                fc = P['fc']; hd = rg[s] == 5; front = hd & (bz > .95)
                if not hat and not bald: c[hd & (by > hairline(B, tied)) & (by > 6.3)] = cid(hair)
                hs_ = hd & (by > hairline(B, tied)) & (by > 6.3) if not hat and not bald else np.zeros(len(B), bool); cap_ = K.get('do') == 'helmet'
                if hs_.any() and do == 'fade':   # a fade: skin, then a shadow of hair, then hair
                    ft = 7.92 + .2 * np.clip((bz - .2) / .9, 0, 1) - .24 * np.clip((.15 - bz) / .5, 0, 1); c[hs_ & (ax > .3) & (by < ft)] = cid(mixh(skin, hair, .72)); c[hs_ & (ax > .3) & (by < ft - .22)] = cid(mixh(skin, hair, .45))
                if hs_.any() and (do in ('rows', 'braid', 'braids', 'locs', 'twists') or cap_ and K.get('under')):   # cornrows: partings run from the brow to the nape, a little wavy where the hair crosses over
                    fi_ = np.arctan2(ax, by - 7.36) * (9 if do != 'braids' else 8) / np.pi + .5 + .035 * np.sin(bz * 34); pt = np.abs(fi_ % 1 - .5) > .41; c[hs_ & pt] = cid(mixh(skin, hair, .3)); up_ = hs_ & ~pt & (np.floor(fi_) % 2 == 1); c[up_] = cid(lock2)
                if K.get('beard'): c[hd & (by < 6.93 - .0 * ax) & (by < np.interp(bz, [.3, .6, 1.2, 1.6], [7.15, 6.98, 6.72, 6.9])) & (bz > .3 - 0 * ax) & (by > 6.08 + (1.2 - bz) * .16)] = cid(hair)
                if K.get('goatee'): c[front & (ax < .23) & (by < 6.5) & (by > 6.12)] = cid(hair)
                if K.get('stache') or K.get('goatee') or K.get('beard'): c[front & (ax < .3) & (by > 6.775 + ax * -.2) & (by < 6.862 - ax * .32)] = cid(hair)
                face_(c, fl, fin, np.where(s)[0], hd, B, fc, K, cid, mixh, skin, hair, lip, dk, pen_)
                ear = hd & (ax > .775) & (by > 6.9) & (by < 7.6) & (bz > .1) & (bz < .78); c[ear] = cid(skin); inr = ear & (np.hypot((bz - .47) / .75, by - 7.23) < .13); c[inr] = cid(mixh(skin, '#2A1210', .42)); grp[np.where(s)[0][ear]] = 6
                if K.get('band') and not hat and not brim: q = hd & (np.abs(by - 7.93 - (bz - .4) * .1) < .16); c[q] = cid(K['band'])
                if K.get('wrist'): q = np.abs(Y_arm(hu, t, w0, u[m], vv[m], s, tid, m) - 1.86) < .07; c[q & np.isin(rg[s], (1, 2))] = cid(K['wrist'])
            if mt == 'skin' and do == 'helmet':   # thin straps lying flat on the skin: in front of the ear, behind it, meeting under the lobe, then under the chin
                seg = lambda a, b: (lambda f: np.hypot(bz - a[0] - (b[0] - a[0]) * f, by - a[1] - (b[1] - a[1]) * f))(np.clip(((bz - a[0]) * (b[0] - a[0]) + (by - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), 0, 1)); st = (hd & (ax > .3) & (np.minimum(seg((1.1, 7.8), (.93, 6.66)), np.minimum(seg((-.06, 7.6), (.1, 6.84)), seg((.1, 6.84), (.93, 6.66)))) < .046)) | (hd & (seg((.93, 6.66), (1.14, 6.12)) < .046)); c[st] = cid('#14170A'); fl[st] = True
            if mt == 'eye': c[:] = cid(skin); face_(c, fl, fin, np.where(s)[0], np.ones(len(B), bool), B, P['fc'], K, cid, mixh, skin, hair, lip, dk, pen_)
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
            elif mt != 'skin': q = col.get(mt[2:], {'c': '#888888'}); c[:] = cid(q['c']); fl[:] = bool(q.get('flat')); norim[s] = bool(q.get('norim')); farm[s] = bool(q.get('far')) or bool(P.get('far')) and mt not in ('p:hair', 'p:cap', 'p:visor')
            if mt == 'p:cap' and do == 'wrap':   # one plain cloth; what makes it cloth is the folds: long, thin at both ends, following the turn they lie on
                k_, a_, t_ = np.round(bs[s, 0]).astype(int), bs[s, 1], bs[s, 2]; fold_ = np.zeros(len(k_), bool); wr = lambda v: (v + np.pi) % (2 * np.pi) - np.pi
                for kk, a0, sl, tc, L, wd in ((1, .1, .1, .8, 1., .1), (1, -.35, .08, -1.1, .9, .1), (2, .3, -.16, -.75, .95, .11), (2, -.2, -.12, -1.2, .8, .1), (2, .1, .12, .95, .7, .1), (2, .5, .1, 2.4, .9, .1), (3, .25, .14, -.9, .9, .11), (3, -.25, .12, -.5, .7, .09), (3, .15, .1, 1.1, .8, .1), (4, .1, .1, -.7, .8, .13), (4, 0, .1, 1.4, .8, .12)):
                    u_ = wr(t_ - tc) / L; fold_ |= (k_ == kk) & (np.abs(u_) < 1) & (np.abs(a_ - a0 - sl * u_ * 1.6) < wd * np.clip(1 - u_ ** 2, 0, 1) ** .8)
                for tc, wd, a0, L in ((1.15, .13, .5, .42), (1.95, .11, .42, .34), (.55, .1, .62, .28)): u_ = (a_ - a0) / L; fold_ |= (k_ == 5) & (np.abs(u_) < 1) & (np.abs(wr(t_ - tc - .35 * u_)) < wd * 1.3 * np.clip(1 - u_ ** 2, 0, 1) ** .7)
                for tc in (-2.2, -1.2, -.2, .9, 2): u_ = (a_ - .86) / .11; fold_ |= (k_ == 0) & (np.abs(u_) < 1) & (np.abs(wr(t_ - tc - .3 * u_)) < .12 * np.clip(1 - u_ ** 2, 0, 1))
                c[fold_] = cid(mixh(q['c'], K.get('fold', '#7A2C10'), .5)); c[k_ == 9] = cid(K.get('ear', '#FFCF5C'))
            if mt == 'p:cap' and do == 'helmet':   # a darker lower shell, a thin line between, and long vents you can see into
                x_, el, z_ = B[:, 0], B[:, 1], B[:, 2]; c[el < .09] = cid(mixh(q['c'], '#14170A', .5)); t_ = np.where(x_ > 0, el, 2 - el)
                for zc, wd, by_x, L in ((0, .125, 0, ((.5, .29), (1.3, .36))), (.43, .115, 0, ((.47, .25), (1.24, .34))), (.82, .062, 1, ((.34, .2), (-.3, .28)))):
                    for tc, hx in L: u_ = ((x_ if by_x else t_) - tc) / hx; vn = (np.abs(u_) < 1) & (np.abs(np.abs(z_) - zc) < wd * np.sqrt(np.clip(1 - np.abs(u_) ** 3, 0, 1))) & (el > .17); c[vn] = cid('#1B1E0E'); fl[vn] = True
            cols[s] = c; flat[s] = fl; draw[s] |= dr
        hr = np.isin(cols, [CL.index(hexs(hair))] if hexs(hair) in CL else []) | np.isin(kd, [i for i, q in enumerate(mats) if q[0] == 'p:lock2']); lift[hr] = -.12
        if hr.any() and do in ('long', 'bob', 'pony', 'high', 'bun'):   # the light catches hair in a band that follows the head, broken by the way the strands lie
            shine = '#%02X%02X%02X' % tuple(int(min(255, q)) for q in rgb(hair) * .74 + np.array([176, 104, 62]) * (.34 if max(rgb(hair)) < 110 else .4)); hv = n[:, 0] * .34 + n[:, 1] * .74 + n[:, 2] * .58; an = np.arctan2(n[:, 0], n[:, 2]); jag = .03 * (np.abs((an * 1.9 + .35) % 2 - 1) * 2 - 1); q = hr & (rg == 5) & (np.array([mt == 'skin' for mt, _, _ in mats])[kd]) & (hv > .85 + jag) & (hv < .94 + jag * .5); cols[q] = cid(shine)
        full = lambda a, f: (lambda q: (q.__setitem__(m, a), q.reshape(H, W))[1])(np.full(W * H, f, a.dtype)); Zf = zb.reshape(H, W); Gf = full(grp.astype(np.int32), -1); Kf = full(kd.astype(np.int32), -1); J0 = 1.35 * R; LP = max(1, round(.34 * R)); ln = np.zeros((H, W), bool)
        for dx, dy in ((LP, 0), (-LP, 0), (0, LP), (0, -LP), (int(LP * .7), int(LP * .7)), (-int(LP * .7), int(LP * .7)), (int(LP * .7), -int(LP * .7)), (-int(LP * .7), -int(LP * .7))): zz = shift(Zf, dx, dy, -1e9); g = shift(Gf, dx, dy, -1); dz = np.where((g >= 0) & (Gf >= 0), zz - Zf, 0); ln |= (dz > J0) & ((g != Gf) | (dz > J0 * 2.6) & (Gf != 0)); ln |= (dz > .04 * R) & (g != Gf) & (Gf >= 5000) & (g >= 5000); ln |= (Gf == 5) & (g == 6) & (dz > .3 * R) & (dy >= 0)
        if do == 'wrap':   # folds of thin cloth take a finer line than limbs do
            on = Gf >= 5000; ln[on] = False; L2 = max(2, round(.19 * R)); L3 = max(1, round(L2 * .7))
            for dx, dy in ((L2, 0), (-L2, 0), (0, L2), (0, -L2), (L3, L3), (-L3, L3), (L3, -L3), (-L3, -L3)): ln |= on & (shift(Gf, dx, dy, -1) >= 5000) & (shift(Gf, dx, dy, -1) != Gf) & (shift(Zf, dx, dy, -1e9) - Zf > .02 * R)
        # what is in front throws one clean shadow on what is behind it, away from the light: an arm on a chest, a chin on a neck, a hem on a leg
        cs = np.zeros((H, W), bool); hem = np.isin(Kf, [i for i, q in enumerate(mats) if q[0] in ('top', 'suit', 'short', 'leg')]); 
        for q in (.35, .7, 1): a = 3.1 * R * q; dx, dy = round(a * .72), -round(a * .7); zz = shift(Zf, dx, dy, -1e9) - Zf; cs |= (zz > .6 * R) & (zz < 26 * R) & (shift(Gf, dx, dy, -1) != Gf) & (Gf >= 0)
        for q in (.5, 1): a = 1.9 * R * q; dx, dy = round(a * .3), -round(a); zz = shift(Zf, dx, dy, -1e9) - Zf; cs |= shift(hem, dx, dy, False) & (shift(Kf, dx, dy, -1) != Kf) & (zz > .06 * R) & (zz < 9 * R) & (Gf >= 0)
        if do == 'wrap':   # each layer of the wrap throws a small shadow on the one under it
            for q in (.4, .75, 1.1): dx, dy = round(1.5 * R * q * .75), -round(1.5 * R * q * .75); cs |= (Gf >= 5000) & (shift(Gf, dx, dy, -1) >= 5000) & (shift(Gf, dx, dy, -1) != Gf) & (shift(Zf, dx, dy, -1e9) - Zf > .1 * R)
        cs = NDI.gaussian_filter(cs.astype(np.float32), .42 * R) > .46
        ey = np.isin(kd, [i for i, q in enumerate(mats) if q[0] == 'eye']); k = np.zeros(len(m), np.int8); lf = ln.ravel()[m]
        if False:
            E = full(ey, False); lid = np.zeros((H, W), bool); r = max(1, round((.27 if K.get('fem') else .19) * R)); [lid.__ior__(shift(E, dx, d, False)) for d in range(1, r + 1) for dx in (-1, 0, 1)]; lid &= ~E; lm = lid.ravel()[m] & (rg == 5); cols[lm] = cid(dk); flat |= lm; near = np.zeros((H, W), bool); [near.__ior__(shift(E, dx, dy, False)) for dx in range(-R // 2, R // 2 + 1, 2) for dy in range(-R // 2, R // 2 + 1, 2)]; lf &= ~near.ravel()[m]
        lit = n[:, 0] * KEY[0] + n[:, 1] * KEY[1]; hh = rg == 5; lit = np.where(hh, n[:, 0] * .5 + n[:, 1] * .22 + n[:, 2] * .66 - .02, lit); fold = np.zeros(len(m), bool)   # a face is lit from nearer the front, so it stays readable; the shadow takes the side of the head
        for mi, (mt, far, P) in enumerate(mats):   # cloth: a few sharp folds that start at the hem or the armpit and run out to a point
            if mt == 'top': s = (kd == mi) & np.isin(rg, (0, 3, 4)); y = rs[s]; th = np.arctan2(y[:, 2], y[:, 0]); hem_ = (hu.G[0]['flare'][0] if hu.G and hu.G[0].get('flare') else -3) + (3 if K.get('cut') != 'crop' else 14); f = np.zeros(s.sum(), bool)
            else: continue
            if K.get('cut') != 'crop':
                for a0, h0, wf, ln in ((.42, 9.5, .1, .03), (1.5, 7, .09, .0), (2.45, 9, .1, -.02), (-.62, 7.5, .09, -.03), (-1.65, 9.5, .1, .01), (-2.7, 7, .09, .03)): uf = (y[:, 1] - hem_) / h0; f |= (uf < 1) & (np.abs(th - a0 - ln * (y[:, 1] - hem_)) < wf * (1 - uf))   # six, not a dozen: each one a crease somebody would draw
            for sg in (1, -1):   # from under the arm, down towards the middle
                for fr in (.5, 1): uf = (19.5 - y[:, 1]) / (7.5 if fr == 1 else 5.5); zc = sg * (8.6 - 4.6 * uf); f |= (uf > 0) & (uf < 1) & (np.abs(y[:, 2] - zc) < .8 * (1 - uf) ** .8 * fr) & ((y[:, 0] > 0) == (fr == 1))
            fold[np.where(s)[0][f]] = True
        N0 = len(hu.v); same = np.isin(kd, [i for i, q in enumerate(mats) if q[0] in ('skin', 'top', 'suit', 'leg', 'short', 'sock')]); w3 = np.stack([w0, u[m], vv[m]], 1); par = lambda A: np.where(same, (A[t % N0] * w3).sum(1), -9.); AT, LT = par(hu.arm_t), par(hu.leg_t); mk = lambda *q: np.isin(kd, [i for i, x in enumerate(mats) if x[0] in q]); th = np.arctan2(rs[:, 2], rs[:, 0]); pen = np.zeros(len(m), bool); lgz = np.abs(rs[:, 2]) - 5; arm_, leg_ = np.isin(rg, (1, 2)), np.isin(rg, (3, 4)); taper = lambda q, a: np.clip(1 - (q / a) ** 2, 0, 1)
        if not J.get('wet'):
            pen |= mk('skin') & leg_ & (np.abs(LT - 1.05 - .004 * lgz ** 2) < .011 * taper(lgz, 2.6)) & (rs[:, 0] > 0); pen |= mk('skin', 'top') & arm_ & (np.abs(AT - 1.02) < .013 * taper(rs[:, 0] - 0, 3.4)) & (np.abs(rs[:, 0]) < 3.4)
            if K.get('cut') in ('tee', None, 'vest') and K.get('top') and not K.get('plain'): hy = (hu.G[0]['flare'][0] if hu.G and hu.G[0].get('flare') else -5) + 4.3; pen |= mk('top') & ~arm_ & (np.abs(rs[:, 1] - hy) < .2) & (np.sin(th * 2.5 + 1) > -.45)
            if K.get('cut') == 'tee': pen |= mk('top') & arm_ & (np.abs(AT - (hu.G[0].get('sl', .68) - .075)) < .013)
            if K.get('short'): pen |= mk('short') & (np.abs(LT - (K.get('sl', .56) + .06 - .055)) < .011) & (np.sin(th * 3) > -.6)
            seat = rs[:, 0] < 0; sy = np.clip(1 - ((rs[:, 1] + 4.6) / 4.2) ** 2, 0, 1); pen |= mk('short', 'leg') & seat & (np.abs(rs[:, 2]) < .2 * np.sqrt(sy))
            fz = np.abs(rs[:, 2]) - 4.6; pen |= mk('leg') & seat & (np.abs(rs[:, 1] + 9.2 - .09 * fz ** 2) < .2 * taper(fz, 3.4))
            if K.get('leg'): pen |= mk('leg') & leg_ & ((np.abs(LT - .97 - lgz * .008) < .011 * taper(lgz, 3)) | (np.abs(LT - 1.04 + lgz * .01) < .01 * taper(lgz, 2.4)))
        k[(lit < lift + sh_t) | cs.ravel()[m]] = 1; k = tidy(k, m, W, H, R, cols); al_ = full(np.ones(len(m), np.float32), 0); sh_ = full((k == 1).astype(np.float32), 0); sg_ = .3 * R; body_ = ~flat & (rg < 5000); q_ = (NDI.gaussian_filter(sh_, sg_) / np.maximum(NDI.gaussian_filter(al_, sg_), 1e-3)).ravel()[m] > .5; k = np.where(body_ & (k < 2), q_.astype(k.dtype), k); k[fold] = 1; farm &= J.get('wet') is None; k[farm] = 4; e = n[:, 0] * rd[0] + n[:, 1] * rd[1]; yy, xx = m // W, m % W; rr = rimw * R * (.45 + .75 * e) * np.where(farm, .8, 1); X = np.round(xx + n[:, 0] * rr).astype(int); Yy = np.round(yy - n[:, 1] * rr).astype(int); oob = (X < 0) | (Yy < 0) | (X >= W) | (Yy >= H); bg = oob.copy(); q = ~oob; bg[q] = tid[Yy[q] * W + X[q]] < 0; k[(e > .16) & bg & ~norim] = 3; k[flat] = 0; k[pen & ~flat] = 2; k[lf & ~flat & ((rg == 5) | (rg >= 5000) | (AT > -1) | (LT > -1) | (rg == 0))] = 2; k[pen_] = 2
        if J.get('wet') is not None:   # what is under the surface takes the colour of the water; a bright line where the water meets the skin
            Xp, Yp, Zp = (m % W + x0_) / R - J['ox'], J['wetc'] - (m // W + H_ - y0_ - H) / R, Zf.ravel()[m] / R; nw, fw = J['wetn'], J['wetf']; hgt = Xp * nw[0] + Yp * nw[1] + Zp * nw[2]; ahead = Xp * fw[0] + Yp * fw[1] + Zp * fw[2]; lv = J['wet'] + np.clip((6 - ahead) * .13, 0, 5.1) + .7 * np.sin(ahead * .24 + 6.283 * fi / J['n']) + .5 * np.sin(Xp * .4 - 12.566 * fi / J['n']); w = hgt < lv; al = full(np.ones(len(m), np.float32), 0); wf = full(w.astype(np.float32), 0); sg = 1.1 * R; q = NDI.gaussian_filter(wf, sg) / np.maximum(NDI.gaussian_filter(al, sg), 1e-3); WM = q > .5; w = WM.ravel()[m]; k[w & np.isin(k, (0, 3))] = 6; k[w & (k == 1)] = 7; k[w & np.isin(k, (2, 5))] = 7; ed = (np.abs(q - .5) < .5) & (al > 0) & ~WM; r = max(1, round(.3 * R)); near = NDI.distance_transform_edt(~(WM & (al > 0))) <= r; b = (near & ed).ravel()[m]; cols[b] = cid('#FFFFFF'); k[b] = 0
        L = np.zeros(W * H, np.uint8); 
        for ci in np.unique(cols):
            for kk in np.unique(k[cols == ci]):
                for f_ in (0, 1): q = (cols == ci) & (k == kk) & (fin == bool(f_)); L[m[q]] = ix(CL[ci], kk, f_) if q.any() else 0
        if J['parts'] == 'head': L[m[(n[:, 2] < -.08) & (rg == 5)]] = 0   # nothing of the inside of the neck
        t_ = H_ - y0_ - H; F_ = np.zeros((H_, W_), np.uint8); F_[t_:t_ + H, x0_:x0_ + W] = L.reshape(H, W); F_.tofile(f'{out}/{nm}-{fi:03d}.lab')
    json.dump(dict(name=nm, W=W_, H=H_, R=R, n=J['n'], pp=J['pp'], secs=J['secs'], ox=J['ox'], oy=J['oy'], pal=list(pal), tol=J.get('tol'), hn=HN or None, hd=HB if J['parts'] in ('head', 'headless') else None), open(f'{out}/{nm}.json', 'w')); return pal
def patch(kd, names, m, W, H, R):   # a speck of the shorts showing through the shirt is not a hole in the shirt, and a speck of ear showing through curls is not a hole in the hair
    for a, b, big in (('short', 'top', 2.6), ('skin', 'p:hair', 1.5)):
        if a not in names or b not in names: continue
        si, ti = [i for i, q in enumerate(names) if q == a], [i for i, q in enumerate(names) if q == b]; G = np.full(W * H, -1); G[m] = kd; G = G.reshape(H, W); L, nl = NDI.label(np.isin(G, si))
        if nl < 2: continue
        sz = np.bincount(L.ravel(), minlength=nl + 1); kd = kd.copy(); at_ = L.ravel()[m]
        for i in range(1, nl + 1):
            if sz[i] > (big * R) ** 2: continue
            q = L == i; ring = NDI.binary_dilation(q, iterations=2) & ~q
            if np.isin(G[ring], ti).mean() > .8: kd[at_ == i] = ti[0]
    return kd
def face_(c, fl, fin, at, hd, B, fc, K, cid, mixh, skin, hair, lip, dk, pen_):
    """A face with very few marks, each one meant. Eyes are small and dark: one confident lid line with the eye tucked under it and only a breath of white. Brows are bold and soft at the ends and do most of the talking.
    A nose is a little curve. A mouth is one line with a tick at the corner, or, laughing, one block of teeth. Warm cheeks. Measured on the head itself, so it all turns with it.
    fc: c corners of the mouth up (+) or down, m how open, b brows pulled down (+) or lifted (-), shut, lid how far down the lid is, joy eyes closed up in a laugh, gx gy where the eyes go (their right, up)"""
    ax = np.abs(B[:, 0]); by, bz = B[:, 1], B[:, 2]; front = hd & (bz > .9); fem = bool(K.get('fem')); g = lambda k: float(fc.get(k, 0) or 0); cc, mm_, b0 = g('c'), g('m'), g('b'); smile = max(0, min(1, cc)); W1 = lambda q: np.sqrt(np.clip(1 - q ** 2, 0, 1)); warm = mixh(skin, '#4A1A12', .55)
    def put(q, col, flat=True): c[q] = cid(col); fl[q] = flat; fin[at[q]] = True
    # cheeks
    put(front & (bz > 1.02) & (((ax - .47) / .165) ** 2 + ((by - 6.9) / .1) ** 2 < 1), mixh(skin, '#EE4E33', .17 if skin[1:3] > '90' else .18), False)
    # brows: a brush stroke, thick in the first half, thinning to nothing
    bx = (ax - .12) / .47; on = front & (bx > -.02) & (bx < 1.02); yb = 7.6 + np.interp(bx, [0, .25, .6, 1], [.0, .045, .06, -.03]) + smile * .025 + max(-b0, 0) * .09 - max(b0, 0) * .11 * np.clip(1 - bx * 1.5, 0, 1); th = np.interp(bx, [-.02, .06, .3, .65, 1.02], [.02, .05, .062, .045, .006]) * (K.get('brow') or (.82 if fem else 1.12)); put(on & (np.abs(by - yb) < th), hair if hair[1:3] < '70' else mixh(hair, '#4A3A34', .5))
    # eyes
    ex = ax - .315; ey = by - 7.262; w = .158 if fem else .148; q = ex / w; arc = .072 * np.clip(1 - np.abs(q) ** 2.2, 0, 1) - .012 * q
    if fc.get('shut') or fc.get('joy'):   # shut: the line falls. In a laugh it rises
        yl = (.03 - .085 * np.abs(q) ** 1.8) if fc.get('joy') else (-.05 + .06 * np.abs(q) ** 2); put(front & (np.abs(q) < 1.08) & (np.abs(ey - yl) < np.interp(np.abs(q), [0, .7, 1.08], [.03, .027, .01])), dk)
    else:
        arc = arc * (1 - g('lid')) + (-.05 + .06 * np.abs(q) ** 2) * g('lid'); low = -(.062 - .03 * smile) * np.clip(1 - np.abs(q) ** 2.4, 0, 1); inn = front & (np.abs(q) < .97) & (ey < arc) & (ey > low); put(inn, mixh('#FFFFFF', skin, .42)); gx = -g('gx') * np.sign(B[:, 0]) * .055; put(front & (ey < arc) & (ey > low - .012) & (((ex - gx) / .068) ** 2 + ((ey - .004 - g('gy') * .03) / .082) ** 2 < 1), dk)
        put(front & (np.abs(q) < 1.1) & (np.abs(ey - arc - .012) < np.interp(q, [-1.1, -.7, .1, .75, 1.1], [.008, .022, .036, .034, .012]) * (1.08 if fem else .95)), dk)
        if fem: put(front & (q > .85) & (q < 1.5) & (np.abs(ey - .022 - (q - .85) * .07) < .021 * (1.5 - q) / .65), dk)
    # nose: a small curve, turned up at the wing
    ny = 6.915 + .55 * np.clip(ax - .1, 0, 1) ** 1.25; put(front & (bz > 1.25) & (ax > .02) & (ax < .2) & (np.abs(by - ny) < np.interp(ax, [.02, .1, .2], [.012, .024, .01])), warm)
    # mouth
    w = .262 + .045 * smile; q = ax / w; my = 6.665; cur = cc * (.1 * np.clip(q, 0, 1.15) ** 2 - .03); m_ = front & (bz > 1.05); y0 = my + cur
    if mm_ > .05:
        lo = y0 - (.05 + mm_ * .27) * np.clip(1 - q ** 2.2, 0, 1) ** .75; sm_ = m_ & (q < 1); put(sm_ & (by < y0) & (by > lo), '#5E1A16'); put(sm_ & (by < y0 - .008) & (by > np.maximum(lo + .012, y0 - .05 - .06 * smile)) & (q < .93), '#FFF9EE')
        if mm_ > .3: put(sm_ & (by < lo + .06) & (by > lo) & (q < .6), '#D0604F')
        put(m_ & (q < 1.03) & (np.abs(by - y0 - .006) < np.interp(q, [0, .85, 1.03], [.017, .021, .008])), dk)
        if fem: put(sm_ & (by <= lo) & (by > lo - .045 * W1(q)), lip)
    else:
        if fem: put(m_ & (q < .86) & (by < y0 + .036 * W1(q / .86)) & (by > y0 - .068 * W1(q / .86)), lip)
        put(m_ & (q < 1.03) & (np.abs(by - y0) < np.interp(q, [0, .85, 1.03], [.017, .022, .01])), dk)
        if not fem: put(m_ & (ax < .11) & (np.abs(by - y0 + .1 - ax ** 2 * 1.2) < np.interp(ax, [0, .11], [.014, .006])), warm)
    tx, ty = ax - w * 1.02, by - (my + cc * (.1 * 1.04 - .03)); put(m_ & (np.abs(ty + tx * .55) < .05 + .012 * smile) & (np.abs(tx - ty * .5) < .013) & (smile > .25), warm)   # the tick at the corner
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
