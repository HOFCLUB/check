# Makes roambook/data.js: the drawings the book needs (the map's outline, the activity icons, the logo, the ready-made stickers). Run it again when the map or the icons change: python3 tools/roambook/data.py
import json,re,math,base64,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../')
A=json.load(open(R+'map/areas.json'))['features']
K=math.cos(math.radians(10.75)); lo0,la1=-61.95,11.36; sc=300/((-60.48-lo0)*K); xy=lambda p:(round((p[0]-lo0)*K*sc,1),round((la1-p[1])*sc,1)); Hh=round((la1-10.02)*sc)
def dp(P,t):
    if len(P)<3: return P
    a,z=P[0],P[-1]; dx,dy=z[0]-a[0],z[1]-a[1]; n=math.hypot(dx,dy) or 1e-9; D=[abs((q[0]-a[0])*dy-(q[1]-a[1])*dx)/n if n>1e-6 else math.hypot(q[0]-a[0],q[1]-a[1]) for q in P[1:-1]]; m=max(D); i=D.index(m)+1
    return dp(P[:i+1],t)[:-1]+dp(P[i:],t) if m>t else [a,z]
land=''
for f in A:
    d=''
    for poly in f['geometry']['coordinates']:
        r=[xy(q) for q in poly[0]]; m=len(r)//2; r=dp(r[:m+1],.7)[:-1]+dp(r[m:],.7)
        if len(r)>3: d+='M'+'L'.join(f'{x} {y}' for x,y in r)+'Z'
    land+=f'<path d="{d}"/>'
js=open(R+'map.js').read(); did=dict(re.findall(r"^  (\w+): '([^']+)'",js[js.index('const DID = {'):js.index('const shape =')],re.M)); did['beach']=re.search(r"beach: \['[^']*', '[^']*', '([^']+)'",js).group(1)
ix=open(R+'index.html').read(); logo=''.join(f'<path fill-rule="evenodd" d="{d}"/>' for d in re.findall(r'<path class="(?:bm|bl)"[^>]*? d="([^"]+)"',ix)); assert logo
act=dict(hike='Hike',run='Run',swim='Swim',ride='Ride',beach='Beach day',sport='Sport',**{'class':'Class'},explore='Exploring',lime='Lime'); miss=[k for k in act if k not in did]; print('icons missing:',miss)
prem=[dict(name=o['name'],ar=o['ar'],w=o['w'],id=re.sub('[^a-z0-9]+','-',o['name'].lower()).strip('-')[:30],src='data:image/svg+xml;base64,'+base64.b64encode(o['svg'].encode()).decode()) for o in json.load(open(R+'tools/roambook/stickers.json'))]
D=dict(did=did,act=act,logo=logo,land=land,vb=f'0 0 300 {Hh}',prem=prem)
open(R+'roambook/data.js','w').write('/* MADE BY tools/roambook/data.py. Change it there */\nwindow.BK='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+f';BK.xy=p=>[(p[0]+{-lo0})*{K*sc:.4f},({la1}-p[1])*{sc:.4f}].map(v=>Math.round(v*10)/10);\n')
print(os.path.getsize(R+'roambook/data.js')//1024,'KB',[p['id'] for p in prem])
