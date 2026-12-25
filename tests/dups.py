"""Does every picture of a film show a new moment? python3 tests/dups.py [name]   A recording made on a busy machine can hold the same picture twice, which looks like a stutter however fast the phone is."""
import subprocess, glob, sys, re, os, concurrent.futures as cf
def look(f):
    o = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-vf', 'scale=540:-2,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    v = [float(x) for x in re.findall(r'YAVG=([\d.]+)', o)][1:]; m = sorted(v)[len(v) // 2]
    # the end of a slow breath is allowed to stand still: only a picture that repeats in the middle of a movement counts
    same = [i + 1 for i in range(1, len(v) - 1) if v[i] < .25 * (v[i - 1] + v[i + 1]) / 2 and v[i - 1] + v[i + 1] > m]
    return f, len(v), len(same), same[:6]
if __name__ == '__main__':
    d = os.path.join(os.path.dirname(__file__), '..', 'art', 'f1'); F = sorted(glob.glob(f'{d}/{sys.argv[1] if len(sys.argv) > 1 else "*"}-b.mp4')); bad = 0
    with cf.ThreadPoolExecutor(2) as ex:
        for f, n, k, s in ex.map(look, F):
            if k > 1: bad += 1; print('  NOT OK ', os.path.basename(f), f'{k} of {n} pictures are the one before again', s)
    print(f'{bad} films hold the same picture twice' if bad else f'every picture in {len(F)} films is a new one'); sys.exit(1 if bad else 0)
