# packs the painted layers small: python3 pack.py from-folder to-folder  (needs Pillow)
import sys, os, collections
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
a, b = sys.argv[1:3]; tot = collections.Counter()
def go(f):
    k, l, n = f[:-4].split('-'); im = Image.open(os.path.join(a, f)); o = os.path.join(b, f[:-4] + '.webp'); solid = im.mode != 'RGBA' or im.getchannel('A').getextrema()[0] == 255
    if n in ('pa', 'pb', 'pc', 'pd', 'pe', 'pf', 'pg'):   # people are flat colour: a small palette kept exact is sharper and lighter than a lossy save
        im.quantize(112, method=2, dither=0).convert('RGBA').save(o, 'WEBP', lossless=True, quality=100, method=6); return k, l, os.path.getsize(o)
    if solid: im = im.convert('RGB')
    im.save(o, 'WEBP', quality=80 if n == 'sky' else 66 if n[0] in 'pjr' else 70, alpha_quality=100 if solid else 92 if n in ('fr', 'fr2', 'bush', 'ray', 'sh', 'beam', 'reef', 'ring', 'rays') else 70, method=6)
    return k, l, os.path.getsize(o)
with ThreadPoolExecutor(8) as p:
    for k, l, s in p.map(go, sorted(os.listdir(a))): tot[k, l] += s
for (k, l), s in sorted(tot.items()):
    if l == 'gold': print(k.ljust(9), round(s / 1024), 'KB')
print('all', round(sum(tot.values()) / 1048576, 1), 'MB')
