import sys, json, os
from PIL import Image
out, mood, fr = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(',')]; names = sys.argv[4:]; D = os.path.join(os.path.dirname(__file__), 'out'); rows = []
for k in names:
    j = json.load(open(f'{D}/{k}.json')); im = Image.open(f'{D}/{k}-{mood}.png'); fw = im.width // j['n']; rows.append([im.crop((int(q * j['n']) * fw, 0, int(q * j['n']) * fw + fw, im.height)) for q in fr])
W = 1900; x = y = mh = 0; o = Image.new('RGB', (W, 6000), {'day': '#9fd0cc', 'gold': '#d9713a', 'night': '#14405a'}[mood])
for r in rows:
    for f in r:
        if x + f.width > W: x, y, mh = 0, y + mh, 0
        o.paste(f, (x, y), f); x += f.width; mh = max(mh, f.height)
o.crop((0, 0, W, y + mh)).save(out)
