// start-up behaviour: first open, second open (saved copy), offline open, slow network
const { chromium } = require('playwright'); const fs=require('fs');
const uid='11111111-1111-1111-1111-111111111111', U={id:uid,aud:'authenticated',role:'authenticated',email:'kaya@example.com',user_metadata:{tour1:1},app_metadata:{},created_at:'2026-12-01T00:00:00Z'};
const sess=(exp=3600)=>({access_token:'x.'+Buffer.from(JSON.stringify({sub:uid,exp:Math.floor(Date.now()/1000)+exp})).toString('base64')+'.y',token_type:'bearer',expires_in:exp,expires_at:Math.floor(Date.now()/1000)+exp,refresh_token:'r',user:U});
const profile={id:uid,display_name:'Kaya M',handle:'kaya',dob:'1998-01-01',visibility:'public',theme:'dark',onboarded_at:'2026-12-10T00:00:00Z'};
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,colorScheme:'dark',serviceWorkers:'block'}); 
 let mode='ok', lat=250; const errs=[];
 await ctx.route(/supabase\.co/, async r=>{ const u=r.request().url(); if(mode==='down') return r.abort('internetdisconnected'); await new Promise(x=>setTimeout(x,lat)); let body='[]',st=200;
  if(/auth\/v1\/token/.test(u)) { if(mode==='revoked'){st=400;body='{"error":"invalid_grant","error_description":"Invalid Refresh Token","code":"refresh_token_not_found"}'} else body=JSON.stringify(sess()); }
  else if(/auth\/v1\/user/.test(u)) body=JSON.stringify(U);
  else if(/rest\/v1\/profiles/.test(u)) body=JSON.stringify(/vnd\.pgrst\.object/.test(r.request().headers()['accept']||'')?profile:[profile]);
  else if(/credit_ledger/.test(u)) body='[{"delta":120}]';
  r.fulfill({status:st,contentType:'application/json',body}); });
 const run=async(name,exp)=>{ const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+' PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(name+' '+m.text().slice(0,160))});
  await p.addInitScript(([s,force])=>{ if(force||!localStorage.getItem('sb-spzynrujiehnarhvolzf-auth-token')) { if(!localStorage.getItem('__so')) localStorage.setItem('sb-spzynrujiehnarhvolzf-auth-token',JSON.stringify(s)); } },[sess(exp),exp!==3600]);
  const t=Date.now(); await p.goto('http://localhost:8765/index.html'); 
  await p.waitForFunction(()=>{const b=document.getElementById('boot');return b.hidden||b.classList.contains('out')||document.querySelector('.boot-off')||document.querySelector('iframe')},{timeout:15000}).catch(()=>{});
  const ms=Date.now()-t; await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>({main:!document.getElementById('s-main').hidden,auth:!document.getElementById('s-auth').hidden,off:!!document.querySelector('.boot-off'),bar:!!document.getElementById('offbar'),welcome:!!document.querySelector('iframe'),hello:document.getElementById('hello').textContent,cr:document.getElementById('credits').textContent,qk:document.documentElement.classList.contains('qk'),snap:Object.keys(localStorage).filter(k=>/^snap/.test(k)).length}));
  await p.screenshot({path:__dirname+'/out/boot-'+name+'.png'}); console.log(name.padEnd(22),ms+'ms',JSON.stringify(st)); return p; };
 mode='down'; let p=await run('nosnap-offline',3600); await p.close();
 mode='ok'; p=await run('first',3600); await p.close();
 p=await run('second',3600); await p.close();
 lat=6000; p=await run('slow-6s',3600); await p.close(); lat=250;
 mode='down'; p=await run('offline',3600); mode='ok'; await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await p.waitForTimeout(1200); console.log('back online bar gone:',await p.evaluate(()=>!document.getElementById('offbar'))); await p.close();
 mode='down'; p=await run('offline-expired',-100); await p.close();
 mode='revoked'; p=await run('revoked',-100); await p.close();
 console.log('errors',errs.filter(e=>!/ERR_INTERNET|Failed to load resource/.test(e))); await b.close(); })();
