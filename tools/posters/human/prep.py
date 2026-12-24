# Packs what we need from MakeHuman's body library (CC0, github.com/makehumancommunity/makehuman) into human.npz. python3 prep.py /path/to/makehuman/makehuman/data
import sys, json, numpy as np, os, re
D = sys.argv[1]; V = []; F = []; G = []; g = ''; names = []
for l in open(f'{D}/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(q) for q in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]
    elif l.startswith('f '):
        q = [int(a.split('/')[0]) - 1 for a in l.split()[1:]]
        if g.startswith('joint'): continue
        if g not in names: names.append(g)
        F.append((q + [q[2]])[:4] if len(q) == 3 else q[:4]); G.append(names.index(g))
V = np.array(V, np.float32); F = np.array(F, np.int32); G = np.array(G, np.int16); out = dict(V=V, F=F, G=G, names=np.array(names))
def tg(p):
    I = []; X = []
    for l in open(f'{D}/targets/{p}.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); I.append(int(a[0])); X.append([float(q) for q in a[1:4]])
    return np.array(I, np.int32), np.array(X, np.float32)
T = []
for s in ('male', 'female'):
    for e in ('african', 'asian', 'caucasian'):
        for a in ('young', 'old', 'child'): T.append(f'macrodetails/{e}-{s}-{a}')
    for a in ('young', 'old', 'child'):
        for m in ('minmuscle', 'averagemuscle', 'maxmuscle'):
            for w in ('minweight', 'averageweight', 'maxweight'): T.append(f'macrodetails/universal-{s}-{a}-{m}-{w}')
    for m in ('averagemuscle', 'maxmuscle'):
        for q in ('idealproportions',):
            p = f'macrodetails/proportions/{s}-young-{m}-averageweight-{q}'
            if os.path.exists(f'{D}/targets/{p}.target'): T.append(p)
for d in ('nose', 'chin', 'mouth', 'cheek', 'head', 'eyes', 'neck', 'forehead', 'ears', 'expression/units/african', 'expression/units/caucasian', 'eyebrows'):
    p = f'{D}/targets/{d}'
    if os.path.isdir(p): T += [f'{d}/{f[:-7]}' for f in sorted(os.listdir(p)) if f.endswith('.target')]
idx = {}
for t in T:
    if not os.path.exists(f'{D}/targets/{t}.target'): continue
    i, x = tg(t)
    if not len(i): continue
    k = 't%d' % len(idx); idx[t] = k; out[k + 'i'] = i; out[k + 'x'] = x.astype(np.float16) if np.abs(x).max() < 60 else x
S = json.load(open(f'{D}/rigs/default.mhskel')); W = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']; B = list(S['bones']); w = np.zeros((len(V), len(B)), np.float16)
for b, L in W.items():
    if b in B:
        for i, q in L: w[i, B.index(b)] = q
out['W'] = w; out['idx'] = np.array(json.dumps(idx)); out['bones'] = np.array(json.dumps({b: [q['parent'], q['head'], q['tail']] for b, q in S['bones'].items()})); out['joints'] = np.array(json.dumps(S['joints'])); np.savez_compressed('human.npz', **out); print(len(V), 'points', len(F), 'faces', len(idx), 'targets', names)
