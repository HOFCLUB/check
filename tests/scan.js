// finds a word left alone on the last line of anything on screen
const scan=()=>{ const out=[],seen=new Set(),vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&+c.opacity>0.05&&!e.closest('[aria-hidden=true],svg,select,textarea,.sr,.slot,.cal-g,.pfoil')};
  const block=e=>!/^(inline|contents|ruby)/.test(getComputedStyle(e).display);
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); const groups=new Map(); let n;
  while(n=w.nextNode()){ if(!n.data.trim()||!n.parentElement||!vis(n.parentElement)) continue; let b=n.parentElement; while(b&&!block(b)) b=b.parentElement; if(!b) continue; if(!groups.has(b)) groups.set(b,[]); groups.get(b).push(n); }
  for(const [b,nodes] of groups){ const words=[]; for(const t of nodes){ const re=/\S+/g; let m; while(m=re.exec(t.data)){ const r=document.createRange(); r.setStart(t,m.index); r.setEnd(t,m.index+m[0].length); const q=r.getClientRects(); if(q.length) words.push({t:m[0],y:q[q.length-1].bottom,h:q[0].height,w:q[0].width}); } }
    if(words.length<4) continue; const lines=[]; for(const x of words){ const L=lines[lines.length-1]; if(L&&Math.abs(L.y-x.y)<x.h*.6) L.w.push(x); else lines.push({y:x.y,w:[x]}); }
    if(lines.length<2) continue; const last=lines[lines.length-1], real=last.w.filter(x=>/[\p{L}\p{N}]/u.test(x.t)); if(real.length!==1) continue; const bw=b.getBoundingClientRect().width; if(last.w.reduce((a,x)=>a+x.w,0)>bw*.45) continue;
    const s=words.map(x=>x.t).join(' '); if(seen.has(s)) continue; seen.add(s); out.push((b.className||b.tagName).toString().slice(0,18)+' | …'+s.slice(-60)+' | '+lines.length+' lines'); } return out; };
module.exports=scan;
