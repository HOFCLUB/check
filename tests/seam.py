# (Half a shade more is allowed: the first picture is a fresh whole one, a touch cleaner than the one before it.)
# Does the end of each film run into its beginning? The step from the last picture to the first must be no bigger than the steps around it.  python3 tests/seam.py [size, default s]
import subprocess, sys, glob, os, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../art/f1/'); z = sys.argv[1] if len(sys.argv) > 1 else 's'; bad = 0
for f in sorted(glob.glob(D + '*-' + z + '.mp4')):
    w, h = 240, 288; raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16); st = np.abs(a[1:] - a[:-1]).mean((1, 2)); join = np.abs(a[0] - a[-1]).mean(); near = max(np.median(st), st[:20].max(), st[-20:].max()); jump = st.max() / (np.median(st) + .05); ok = jump < 4 and join < near * 1.35 + .5; bad += not ok; print(f"{os.path.basename(f)[:-6]:16} step {np.median(st):.2f}  biggest {st.max():.2f} at {st.argmax()}  join {join:.2f}{'' if ok else '   NOT OK'}")
print('every film runs into its beginning' if not bad else f'{bad} NOT OK'); sys.exit(bad > 0)
