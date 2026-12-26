// shared harness: opens the app signed in, with mocked data and an eval hook
const { chromium } = require('playwright'); const fs=require('fs');
module.exports=async(o={})=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:o.w||390,height:o.h||844},hasTouch:true,colorScheme:o.scheme||'dark',serviceWorkers:'block',deviceScaleFactor:o.dsf||1,timezoneId:'America/Port_of_Spain'}); const p=await ctx.newPage(); const errs=[];
 p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,220))});
 const calls=[]; const J=(r,x,st=200)=>r.fulfill({status:st,contentType:'application/json',body:JSON.stringify(x)});
 await p.route(/supabase\.co/, async r=>{ const u=r.request().url(),m=/rpc\/(\w+)/.exec(u)||/rest\/v1\/(\w+)/.exec(u); const k=m&&m[1]; if(k&&/rpc|POST|PATCH|DELETE/.test(u+r.request().method()))calls.push(k+' '+(r.request().postData()||'')); 
   if(k&&o.rpc&&k in o.rpc){ const v=typeof o.rpc[k]==='function'?o.rpc[k](r.request()):o.rpc[k]; return v&&v.__err?J(r,{message:v.__err},400):J(r,v===undefined?null:v);} J(r,/auth\/v1\/token/.test(u)?{access_token:'a.b.c',refresh_token:'r',expires_in:3600,token_type:'bearer',user:{id:'me',email:'x'}}:[]); });
 await p.route(/script\.google/, r=>J(r,{ok:true})); await p.route(/raw\.githubusercontent/, r=>r.fulfill({status:200,contentType:'text/plain',headers:{'access-control-allow-origin':'*'},body:'{}'}));
 await p.route(/\/app\.js/, r=>{ let t=fs.readFileSync(__dirname+'/../app.js','utf8'); const i=t.lastIndexOf('})();'); t=t.slice(0,i)+'window.__T = f => (0, 1) && eval(f);\n'+t.slice(i); r.fulfill({status:200,contentType:'text/javascript',body:t}); });
 await p.route(/index\.html/, r=>{ let t=fs.readFileSync(__dirname+'/../index.html','utf8').replace(/script-src 'self'/,"script-src 'self' 'unsafe-eval'"); r.fulfill({status:200,contentType:'text/html',body:t}); });
 await p.goto('http://localhost:8765/index.html?noob'); await p.waitForTimeout(1200);
 await p.evaluate(([role,prof])=>__T(`user={id:'me',email:'x@example.com',user_metadata:{}}; profile=Object.assign({id:'me',display_name:'Njanu B',handle:'njanu',dob:'1995-12-16',visibility:'public',socials:{},interests:['Hikes','Swimming']},${JSON.stringify(prof||{})}); onTeam=${!!role}; isStaff=${!!role}; staffRole='${role||''}'; ls.set('wn_'+WHATS_NEW.id+'_me',1); ls.set('setup_pop_me',ttToday()); ls.set('tour1_me',1); staffTab(); show('s-main'); renderAll(); setView('${'roam'}');`),[o.role,o.profile]);
 await p.waitForTimeout(o.wait||2600);
 return {b,ctx,p,errs,calls,T:f=>p.evaluate(f=>__T(f),f),shot:n=>p.screenshot({path:__dirname+'/out/'+n+'.png'})}; };
