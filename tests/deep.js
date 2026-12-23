// a shared link opened by someone who isn't signed in must still land on the right day after they sign in. Plus a full booking with a double tap.
const { chromium } = require('playwright'); const fs=require('fs');
const uid='11111111-1111-1111-1111-111111111111',U={id:uid,aud:'authenticated',role:'authenticated',email:'k@example.com',user_metadata:{tour1:1},app_metadata:{},created_at:'2026-12-01T00:00:00Z'};
const sess=()=>({access_token:'x.'+Buffer.from(JSON.stringify({sub:uid,exp:Math.floor(Date.now()/1000)+3600})).toString('base64')+'.y',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r',user:U});
const prof={id:uid,display_name:'Kaya M',handle:'kaya',dob:'1998-01-01',visibility:'public',onboarded_at:'2026-12-10T00:00:00Z',interests:['Hikes']};
const L=JSON.parse(fs.readFileSync(__dirname+'/listings.json')).filter(l=>l.date>='2026-12-23');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.route(/supabase\.co/,r=>{ const u=r.request().url(),o=/pgrst\.object/.test(r.request().headers()['accept']||''); let x=[]; if(/auth\/v1\/token/.test(u))x=sess(); else if(/v1\/user/.test(u))x=U; else if(/v1\/profiles/.test(u))x=o?prof:[prof]; else if(/listings/.test(u))x=L; r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(x)}); });
 await p.goto('http://localhost:8765/index.html?go=cal&on=2027-01-02&ls='+L.find(l=>l.date==='2027-01-02').id); await p.waitForTimeout(5000);
 const W=p.frames().find(f=>/welcome/.test(f.url())); await W.click('#toSignIn'); await p.waitForTimeout(2000); await W.fill('#em','k@example.com'); await W.fill('#pw','roamingT&T'); await W.click('#contG'); await p.waitForTimeout(7000);
 console.log('landed on:', await p.evaluate(()=>document.querySelector('.dc-hd')?document.querySelector('.dc-hd').innerText.replace(/\n/g,' '):'no card'), errs); await p.screenshot({path:__dirname+'/out/deep.png'}); 
 await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3500); console.log('second visit opens nothing by itself:', await p.evaluate(()=>!document.querySelector('.dc'))); await b.close(); })();
