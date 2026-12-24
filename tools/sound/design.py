import sys,json; sys.path.insert(0,'/tmp/claude-0/s/221184032845/scratchpad/src')
from lib import *
rg=np.random.default_rng(24)
db=lambda d:10**(d/20)
def filt(x,hp=None,lp=None,o=2):
    if hp: x=sg.sosfilt(sg.butter(o,hp,'hp',fs=SR,output='sos'),x)
    if lp: x=sg.sosfilt(sg.butter(o,lp,'lp',fs=SR,output='sos'),x)
    return x
def pitch(x,r): n=int(len(x)/r); return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def fade(x,i=.001,o=.03):
    x=x.copy(); a,b=int(i*SR),int(o*SR); a=min(a,len(x)); b=min(b,len(x)); x[:a]*=np.linspace(0,1,a); x[len(x)-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2; return x
def g(n,at=0,t=None,r=1,hp=120,lp=None,i=.001,o=.03,ss=None):   # one recording, cut to where it really starts, cleaned, faded, at a known level
    x=raw(n); x=x[(onset(x) if ss is None else int(ss*SR)):]; x=pitch(x,r) if r!=1 else x; x=filt(x,hp,lp); 
    if t: x=x[:int(t*SR)]
    x=fade(x,i,o); return x/max(1e-9,loud(x))
def loud(x): # how loud it feels: the busiest 60 ms, with the ear's weighting for phones
    y=filt(x,300,None,1); w=int(.06*SR); e=np.convolve(y**2,np.ones(w)/w,'same'); return np.sqrt(e.max())
NN={'C':0,'D':2,'E':4,'F#':6,'G':7,'A':9,'B':11}
def pan(n,t=.6,o=None,soft=0):   # a real steelpan note; every strike a hair different, like a hand
    have=[k for k in IDX if len(k)==2 and k[1] in '456' and k[0] in 'DGABE' and 'pan/' in IDX[k]]; m=lambda k:NN[k[:-1]]+12*int(k[-1]); s=min(have,key=lambda k:abs(m(k)-m(n))); x=raw(s); x=x[onset(x):]; x=pitch(x,2**((m(n)-m(s))/12)*(1+rg.uniform(-.0018,.0018)))
    x=x[:int(t*SR)]; x=filt(x,160,9000 if not soft else 4200); x=fade(x,.0008 if not soft else .004,o or t*.6); return x/loud(x)
def mix(*L):   # (sound, seconds, level in dB)
    L=[(x,max(0,a),d) for x,a,d in L]; n=max(int(a*SR)+len(x) for x,a,_ in L)+2; y=np.zeros(n)
    for x,a,d in L: k=int(a*SR); y[k:k+len(x)]+=x*db(d)
    return y
ir=rg.normal(size=int(.26*SR))*np.exp(-np.arange(int(.26*SR))/SR/.055); ir=filt(ir,350,5200); ir[:int(.006*SR)]=0; ir/=np.sqrt((ir**2).sum())
def room(x,a=.13): w=sg.fftconvolve(x,ir)*a; w[:len(x)]+=x; return w   # a small wooden room around it
def fin(x,level,hp=130,lp=11000,pk=.8,o=.04):   # even loudness, no mud a phone can't play, a softened 3 kHz so it never bites
    x=filt(x,hp,lp); b,a=sg.iirpeak(3300,1.1,fs=SR); x=x-sg.lfilter(b,a,x)*.22; e=np.where(abs(x)>abs(x).max()*.004)[0]; x=x[:e[-1]+1]; x=fade(x,.0005,min(o,len(x)/SR/3)); x=x*db(level)/loud(x); p=abs(x).max(); return x if p<pk else np.tanh(x/p*1.25)/np.tanh(1.25)*pk
hum=lambda s=.007: rg.uniform(-s,s)
run=lambda N,step,v=0,dv=0,t=.8: [(pan(n,t),max(0,i*step+hum()),v+dv*i+rg.uniform(-1.2,1.2)) for i,n in enumerate(N)]
S={}
TAP,MID,BIG=-33,-27,-21
for i,(w,r) in enumerate([('impactWood_light_000',1.5),('impactWood_light_002',1.42),('impactWood_light_003',1.55)]): S[f'tap{i}']=fin(mix((g(w,r=r,t=.06,o=.03),0,0),(g('foley-wood-touch',t=.05,r=1.3),.002,-7)),TAP,hp=240,lp=6500)
S['go']=fin(room(mix((g('impactWood_light_001',r=1.2,t=.08),0,0),(pan('G5',.3),.004,-5),(g('foley-card-touch',t=.05),0,-9)),.08),MID-3)
for i,n in enumerate(['G4','A4','B4','D5','E5']): S[f'tab{i}']=fin(room(mix((g(f'impactWood_light_00{i}',r=1.35,t=.05),0,-3),(pan(n,.34),.002,0)),.08),MID-4)
S['save']=fin(room(mix((g('foley-paper-touch',t=.12),0,-8),*run(['D5','G5'],.085,0,1.5,.75))),MID)
S['drop']=fin(room(mix((g('foley-fabric-touch',t=.12),0,-6),*run(['G5','D5'],.09,-1,-2,.4))),MID-3)
for i,n in enumerate(['card-slide-1','card-slide-5','card-slide-7']): S[f'page{i}']=fin(mix((g(n,t=.2,o=.12,hp=400,lp=7000),0,0),(g('foley-paper-slide',t=.2,o=.12),0,-10)),TAP+1,hp=350,lp=7500)
S['send']=fin(room(mix((g('whoosh-fast-soft',i=.02,t=.25,o=.1),0,-2),*[(x,a+.07,d-3) for x,a,d in run(['D5','G5','D6'],.06,0,-1,.5)])),MID-1)
S['five0']=fin(room(mix((g('clap-3',t=.18,o=.1),0,0),(g('clap-2',t=.1),.003,-4),(g('impactSoft_medium_001',t=.12,hp=150),0,-8),(pan('B5',.4),.06,-12),(pan('D6',.4),.07,-13)),.2),MID+1)
S['five1']=fin(room(mix((g('clap-2',t=.11,r=.94),0,0),(g('clap-3',t=.18,r=1.06,o=.1),.004,-3),(pan('G5',.4),.06,-12),(pan('B5',.4),.07,-13)),.2),MID+1)
S['pin']=fin(room(mix((g('pop-2',t=.14),0,-3),(g('impactWood_medium_001',t=.14,hp=150),.075,0),(pan('D5',.45),.08,-5))),MID)
S['stamp']=fin(room(mix((g('bookPlace1',t=.2,r=.9),0,0),(g('impactSoft_heavy_001',t=.22,hp=130),.004,1),(g('foley-paper-touch',t=.2),.05,-8),(pan('G5',.8),.14,-7),(pan('D6',.8),.2,-10)),.16),MID+2)
S['win']=fin(room(mix(*run(['G4','B4','D5','G5'],.088,-1,1,1.1),(pan('B5',1.2),.37,1),(pan('D6',1.4),.375,0),(pan('G4',1.2,soft=1),.37,-3),(g('chime-1',r=1.0,t=1.4,o=.8,hp=1200),.4,-12),(g('leaves-3',t=.7,i=.15,o=.4,hp=2500),.05,-15)),.2),BIG,o=.4)
x=g('paper-3',t=.67,i=.05,o=.05,r=.9); x*=np.linspace(.15,1,len(x))**1.5; S['charge']=fin(mix((x,0,0),(g('handleSmallLeather',t=.6),.08,-9)),MID-3)
S['tear']=fin(room(mix((g('cards-pack-open-2',t=.7,o=.2),0,0),(g('pop-1',t=.14),.22,-3),(pan('G5',.6),.25,-9),(pan('D6',.6),.29,-11)),.1),BIG-2)
RUN=[['G5','B5'],['E5','G5','B5'],['D5','G5','B5','D6'],['B4','D5','E5','G5','B5','D6'],['G4','B4','D5','E5','G5','A5','B5','D6']]
for k,N in enumerate(RUN): S[f'flip{k}']=fin(room(mix((g(f'card-place-{k%4+1}',t=.18),0,-3+(-1 if k>2 else 0)),*[(x,a+.05,d) for x,a,d in run(N,.07-.004*k,-2,.7,.6+.18*k)],*([(g('chime-4' if k==3 else 'magic-1',t=1.0+.4*(k-3),o=.6,hp=1500),.05+len(N)*.055,-10)] if k>2 else [])),.13+.03*k),MID+k*1.4,o=.25)
q,tk=0,[]; tick=[g('impactWood_light_004',r=2.0,t=.035,o=.02),g('impactWood_light_001',r=1.9,t=.035,o=.02)]
while q<1.98: tk.append((tick[len(tk)%2],q,-9+8*q/2+rg.uniform(-1,1))); q+=.04+.21*(q/2)**2.6
for i,(n,r) in enumerate([('footstep_snow_000',1.25),('footstep_snow_002',1.35),('footstep_snow_003',1.2)]): S[f'snow{i}']=fin(mix((g(n,t=.3,o=.18,r=r,hp=500),0,0),(g('foley-paper-touch',t=.12),0,-14)),MID-3,hp=450,lp=9000)
S['parang']=fin(room(mix(*[(g('handleSmallLeather2' if i%2 else 'leaves-1',t=.09,o=.05,hp=1800,r=1.1),i*.13+hum(.006),(-7 if i%3 else -3)) for i in range(12)],*[(x,a+.02,d-1) for x,a,d in run(['G4','B4','D5','B4','E5','D5','B4','D5','G5'],.19,-1,.2,.6)]),.16),MID,o=.3)
S['spin']=fin(mix(*tk),MID-4,hp=300)
S['ding']=fin(room(mix((g('impactWood_light_000',t=.05),0,-7),(pan('G5',1.2),0,0),(pan('D6',1.2),.09,-2),(g('chime-2',t=1,o=.6,hp=1000),.09,-14)),.2),MID+1,o=.3)
S['end']=fin(room(mix(*run(['B4','A4'],.24,-2,-1,.9),(pan('G4',1.6),.5,-1),(pan('D5',1.6),.51,-5),(g('ocean_wave-2',t=1.8,i=.4,o=.9,hp=250,lp=5000),.1,-11)),.2),MID,o=.5)
# a second of each kind of day
S['s-run']=fin(mix(*[(g(f'footstep_concrete_00{i}',t=.1),i*.34+hum(.008),rg.uniform(-2,0)) for i in range(4)],(g('breath-2',t=.5,i=.08,o=.2),.3,-12)),MID-1,hp=150)
S['s-hike']=fin(mix(*[(g(n,t=.3,o=.15),i*.46+hum(.02),rg.uniform(-3,0)) for i,n in enumerate(['footstep_grass_000','footstep_grass_002','footstep_grass_004'])],(g('leaves-3',t=.8,i=.1,o=.3),.1,-9),(g('bird-5',t=1.3,i=.05,o=.5,hp=1200),.45,-7)),MID-1,hp=180)
S['s-explore']=fin(mix((g('bird-2',t=1.9,i=.15,o=.8,hp=700),0,0),(g('leaves-2',t=1.6,i=.4,o=.6),.1,-11)),MID-2,o=.5)
S['s-swim']=fin(mix((g('splash-2',t=.57),0,0),(g('bubbles-2',t=.8,o=.4),.22,-8),(g('water_flow-1',t=1.1,i=.2,o=.6),.2,-10)),MID-1)
S['s-beach']=fin(mix((g('ocean_wave-1',t=2.6,i=.35,o=1.2,ss=.1),0,0)),MID-1,hp=170,o=.8)
S['s-ride']=fin(mix((g('mechanical-ratchet-light',t=.39,o=.05,r=1.15),0,-6),(g('mechanical-ratchet-light',t=.39,o=.1,r=1.02),.36,-8),(g('bicycle_bell-1',t=1.1,o=.7),.3,-1)),MID-2)
S['s-sport']=fin(room(mix((g('impactPunch_medium_002',t=.18,hp=130),0,0),(g('crowd-1',ss=4,t=1.7,i=.25,o=.9),.1,-6),(g('clap-3',t=.18),.62,-8),(g('clap-2',t=.1),.9,-9)),.12),MID-1,o=.4)
S['s-fitness']=fin(room(mix(*[(g('impactSoft_heavy_001',t=.24,hp=130),a+hum(),0) for a in (0,.27,1.08,1.35)],*[(g(c,t=.16),a+hum(),-2) for c,a in (('clap-3',.54),('clap-2',1.62))]),.16),MID-1)
S['s-wellness']=fin(room(mix((g('impactBell_heavy_001',r=.5,t=2.6,i=.012,o=2,lp=2600),0,0),(g('impactBell_heavy_001',r=.753,t=2.2,i=.02,o=1.8,lp=3000),.02,-9),(g('ocean_wave-2',t=2,i=.6,o=1.1,lp=3000),0,-15)),.2),MID-2,o=1.2)
# the gift
S['g-open']=fin(room(mix((g('zip-out-soft',t=.3),0,-7),(g('paper-2',t=.45,o=.15),0,-1),(g('foley-fabric-slide',t=.4,r=1.2),.08,-8),(g('props-box-open',t=.4),.4,-1),(g('pop-1',t=.14,r=.85),.45,0),*[(x,a+.5,d) for x,a,d in run(['D5','G5','B5','D6'],.06,-7,-1,.8)],(g('magic-1',t=1.5,i=.03,o=.8,hp=1500),.5,-11)),.15),BIG-2,o=.4)
for i,n in enumerate(['G4','A4','B4','D5','E5','G5','A5']): S[f'g-drop{i}']=fin(room(mix((g(f'card-place-{i%4+1}',t=.16),0,-3),(pan(n,.4),.012,-2))),MID-4)
S['g-turn']=fin(mix((g('page_turn-1',t=.5,o=.2),0,0)),MID-3)
sl=[(g('handleCoins2',r=1.5,t=.11,o=.07,hp=3200,lp=12000),i*.15+hum(.006),(0 if i%2==0 else -6)-i*.9) for i in range(9)]
S['g-bells']=fin(room(mix(*sl,*[(x,a+.12,d-3) for x,a,d in run(['G4','B4','D5','G5'],.12,0,-1,1.5)],(g('chime-3',t=1.1,o=.7,hp=900),.6,-13)),.2),MID,lp=12500,o=.5)
S['g-bye']=fin(mix((g('foley-fabric-slide',t=.4,o=.2),0,0)),TAP+2)
# three small files, each with a click at the front so the app knows exactly where it starts on any phone
O={}
for name,has in (('fx',lambda k:k[:2] not in('s-','g-')),('days',lambda k:k[:2]=='s-'),('gift',lambda k:k[:2]=='g-')):
    y=[np.zeros(int(.12*SR))]; y[0][int(.06*SR):int(.06*SR)+24]=.9; pos=len(y[0]); at={}
    for k,x in S.items():
        if not has(k): continue
        at[k]=[round(pos/SR-.06,3),round(len(x)/SR,3)]; z=np.concatenate([x,np.zeros(int(.03*SR))]); y.append(z); pos+=len(z)
    y=np.concatenate(y); (y*32767).clip(-32767,32767).astype('<i2').tofile('t.pcm'); subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','t.pcm','-b:a','80k',f'{name}-1.mp3']); O[name]=at; print(name,round(len(y)/SR,1),'s',os.path.getsize(f'{name}-1.mp3')//1024,'KB')
json.dump(O,open('fx.json','w'),separators=(',',':'))
