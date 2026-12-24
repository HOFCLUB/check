"""Makes a Holo card's cut-out and its smooth foil shape from a transparent PNG. Usage: python3 tools/cutout.py <picture.png> s1-026"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, cid = sys.argv[1:3]; im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float); al = np.clip((a[..., 3] - 28) / (250 - 28), 0, 1)   # drops the faint haze ChatGPT leaves behind
lab, n = nd.label(al > .5); keep = nd.binary_dilation(lab == 1 + np.argmax(nd.sum(al > .5, lab, range(1, n + 1))), iterations=6); al *= keep
ys, xs = np.where(al > .02); a[..., 3] = al * 255; b = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5); cut = Image.fromarray(a.astype('uint8')).crop(b)
pad = 90; s = np.pad(np.asarray(cut)[..., 3] > 110, pad); r = max(cut.size) / 1400; disc = lambda q: (lambda y, x: x * x + y * y <= q * q)(*np.ogrid[-q:q + 1, -q:q + 1])
s = nd.binary_fill_holes(nd.binary_closing(s, disc(int(46 * r)))); s = nd.gaussian_filter(s.astype(float), 9 * r) > .42; s = nd.gaussian_filter(s.astype(float), 1.6)[pad:-pad, pad:-pad]
def out(i, w, f): i.resize((w, round(w * i.height / i.width)), Image.LANCZOS).save(f, optimize=True)
out(cut, 1244, f'art/{cid}-cut.png'); out(cut, 640, f'art/m/{cid}-cut.png'); m = np.zeros((*s.shape, 4), 'uint8'); m[..., :3] = 255; m[..., 3] = np.clip(s * 255, 0, 255); out(Image.fromarray(m), 640, f'art/m/{cid}-mask.png'); print(cid, cut.size)
