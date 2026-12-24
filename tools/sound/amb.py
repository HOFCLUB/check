import sys; sys.path.insert(0,'/tmp/claude-0/s/221184032845/scratchpad/src')
from lib import *
def f2(x,hp=None,lp=None):
    if hp: x=sg.sosfilt(sg.butter(2,hp,'hp',fs=SR,output='sos'),x,axis=0)
    if lp: x=sg.sosfilt(sg.butter(2,lp,'lp',fs=SR,output='sos'),x,axis=0)
    return x
def lv(x): return np.sqrt((x**2).mean())
def pick(x,L,X):   # the calmest stretch: least change in level from second to second, no sudden knocks
    n=int((L+X)*SR); m=x.mean(1); best=None
    for s in range(int(.5*SR),len(m)-n,int(.5*SR)):
        w=m[s:s+n]; e=np.sqrt((w[:len(w)//4410*4410].reshape(-1,4410)**2).mean(1)); c=e.max()/np.median(e)+abs(np.log(e[:X*10].mean()/e[-X*10:].mean()))*1.5
        if best is None or c<best[0]: best=(c,s)
    print('  steady score',round(best[0],2),'from',round(best[1]/SR,1),'s'); return x[best[1]:best[1]+n]
def ring(x,L,X):   # the end melts into the beginning, so it never seems to start again
    n,k=int(L*SR),int(X*SR); y=x[:n].copy(); a=np.linspace(0,np.pi/2,k)[:,None]; y[:k]=x[:k]*np.sin(a)+x[n:n+k]*np.cos(a); return y
def put(y,name,br,lvl):
    y=y/lv(y)*10**(lvl/20); p=abs(y).max(); y=np.tanh(y/p*1.1)*p/np.tanh(1.1) if p>.9 else y; y=np.clip(y,-.97,.97); pad=int(.15*SR); z=np.vstack([y[-pad:],y,y[:pad]]); (z*32767).astype('<i2').tofile('t.pcm'); subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','2','-i','t.pcm','-b:a',br,name]); print(name,round(len(y)/SR,2),'s',os.path.getsize(name)//1024,'KB join step',round(float(abs(y[0]-y[-1]).max()),4))
w=f2(raw('waves',2),90,9000); put(ring(pick(w,26,3),26,3),'sea-1.mp3','72k',-21)
b=f2(raw('birds',2),350,11000); wd=f2(raw('wind',2),120,2500); wl=np.vstack([wd]*3)[:int(33*SR)]; bb=pick(b,29,3); put(ring(bb/lv(bb)+wl[:len(bb)]/lv(wl)*.28,29,3),'day-1.mp3','72k',-24)
n=f2(raw('summer-night',2),300,9000); nn=pick(n,23,3); nn=nn/lv(nn); rg=np.random.default_rng(7); t=1.2
while t<21:   # tree frogs answering each other across the clearing
    k=f'frog-{rg.integers(1,5)}'; x=f2(raw(k)[:,None],300,6000)[:,0]; x=x/np.sqrt((x**2).mean()); p=rg.uniform(.15,.85); s=int(t*SR); v=rg.uniform(.5,1.1)*.55; x=x*v; nn[s:s+len(x),0]+=x*np.sqrt(1-p); nn[s:s+len(x),1]+=x*np.sqrt(p); t+=rg.uniform(1.3,3.4)
put(ring(nn,23,3),'night-1.mp3','72k',-26)
