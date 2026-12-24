"""Paper for the location cards: off-white, soft fibres, light from the top left. Seamless. Usage: python3 tools/paper/paper.py -> art/pl/paper.webp (change the file name if it's ever redrawn: phones keep it)"""
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
N = 640; r = np.random.default_rng(24); g = lambda sy, sx: (lambda a: (a - a.mean()) / a.std())(gaussian_filter(r.standard_normal((N, N)), (sy, sx), mode='wrap'))
h = 1.0 * g(5, 9) + .8 * g(2.6, 4.2) + .42 * g(1.3, 2.0) + .5 * g(1.4, 7) + .9 * g(22, 30)      # pulp, long fibres, slow swell
light = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * .9 + (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * .6
light = -light / light.std(); tone = np.clip(light, -2.6, 2.6) * 4.1 + g(1, 1) * .7 + g(60, 60) * 1.1
base = np.array([238, 233, 222], float)                                                          # off-white, a little warm
img = np.clip(base + tone[..., None] * np.array([1, 1, 1.04]), 0, 255).astype('uint8')
Image.fromarray(img).save('art/pl/paper.webp', quality=72, method=6)
