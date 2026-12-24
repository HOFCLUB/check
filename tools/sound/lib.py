import numpy as np, subprocess, glob, os, scipy.signal as sg
SR=44100; R='/tmp/claude-0/s/221184032845/scratchpad/src/'
IDX={}
for p in glob.glob(R+'gs/package/**/*.mp3',recursive=True)+glob.glob(R+'fm/package/sounds/**/*.*',recursive=True)+glob.glob(R+'pan/*.mp3')+glob.glob(R+'blanket/data/resources/sounds/*.ogg'): IDX.setdefault(os.path.splitext(os.path.basename(p))[0],p)
def raw(n,ch=1,ss=0,t=None):
    a=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss else [])+(['-t',str(t)] if t else [])+['-i',IDX[n],'-ac',str(ch),'-ar',str(SR),'-f','f32le','-']
    x=np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.float32).astype(float); return x if ch==1 else x.reshape(-1,ch)
def onset(x,db=-28):
    e=np.sqrt(np.convolve(x**2,np.ones(64)/64,'same')); k=np.argmax(e>e.max()*10**(db/20)); return max(0,k-40)
def cen(x): S=abs(np.fft.rfft(x)); f=np.fft.rfftfreq(len(x),1/SR); return (S*f).sum()/max(S.sum(),1e-9)
