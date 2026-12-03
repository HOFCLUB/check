// Escapaid app service worker: app files network-first (so updates land), heavy static files cache-first, Supabase never cached
const C = 'escapaid-app-v6';
const CORE = ['./', 'index.html', 'app.css', 'app.js', 'docs.js', 'trailcard.js', 'calendar.js', 'fonts/anton-latin-400-normal.woff2', 'fonts/oswald-latin-500-normal.woff2', 'fonts/oswald-latin-600-normal.woff2', 'art/art.js', 'manifest.webmanifest', 'vendor/supabase.js', 'vendor/qrcode.js', 'vendor/d3.min.js', 'vendor/topojson.min.js', 'icons/icon-192.png', 'icons/icon-180.png'];
const HEAVY = /(world\.json|tt\.json|vendor\/|icons\/|fonts\/)/;
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const put = res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return res; };
  if (HEAVY.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(put).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
