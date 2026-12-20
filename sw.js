// Escapaid app service worker: app files network-first (so updates land), heavy static files cache-first, Supabase never cached
const C = 'escapaid-app-v21';
const OTHER = /^\/(card|join|pin|confirm|team|print|check|assets|roam-demo)\//;  // HOF pages and old links: left to the network
const CORE = ['./', 'index.html', 'app.css', 'app.js', 'docs.js', 'trailcard.js', 'socad.js', 'socad.css', 'calendar.js', 'welcome.html', 'ob/tcF.webp', 'ob/tcB.webp', 'ob/tcS.webp', 'ob/stamp.webp', 'fonts/anton-latin-400-normal.woff2', 'fonts/oswald-latin-500-normal.woff2', 'fonts/oswald-latin-600-normal.woff2', 'art/art.js', 'manifest.webmanifest', 'vendor/supabase.js', 'vendor/qrcode.js', 'vendor/d3.min.js', 'vendor/topojson.min.js', 'icons/icon-192.png', 'icons/icon-180.png'];
const HEAVY = /(world\.json|tt\.json|vendor\/|icons\/|fonts\/)/;
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || OTHER.test(u.pathname)) return;
  const put = res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return res; };
  if (HEAVY.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(put).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

// Push notifications: Escapaid (logo) or HOF (flame); small white E mark in the status bar
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Escapaid', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Escapaid', {
    body: d.body || '', icon: d.icon || 'icons/icon-192.png', badge: d.badge || 'icons/badge-96.png',
    tag: d.tag || undefined, data: { url: d.url || './' }, renotify: !!d.tag }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.indexOf(self.registration.scope) === 0 && !OTHER.test(new URL(c.url).pathname) && 'focus' in c) { c.postMessage({ go: url }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
