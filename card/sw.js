// HOF card app: network first so members always see live data; cached copy only when offline.
const C='hof-card-v2';
const SHELL=['./','index.html','join.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','../assets/hof.css','../assets/hof.js','../assets/flame-white.png','../assets/wordmark-chrome.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
