// Escapaid app service worker. Pages: network first, but a slow network gets the saved copy after 2.5 seconds. App files (app.js?v=…): saved copy at once,
// checked in the background. Artwork, fonts and libraries: saved once and kept between releases (change KEEP's number if an icon, font or map file is ever replaced under the same name). Supabase and other sites are never touched.
const C = 'escapaid-app-v47', KEEP = 'escapaid-keep-1', WAIT = 2500;
const OTHER = /^\/(card|join|pin|confirm|team|print|check|assets|roam-demo|weekend|privacy|rules|support|delete-account|tools|tests)\//;  // HOF pages, public pages and old links: left to the network
const CORE = ['welcome.html', 'ob/tcF.webp', 'ob/tcB.webp', 'ob/tcS.webp', 'ob/stamp.webp', 'fonts/anton-latin-400-normal.woff2', 'fonts/oswald-latin-500-normal.woff2', 'fonts/oswald-latin-600-normal.woff2', 'fonts/inter-latin-wght-normal.woff2', 'fonts/big-shoulders-display-latin-700-normal.woff2', 'fonts/big-shoulders-display-latin-900-normal.woff2', 'fonts/montserrat-latin-wght-normal.woff2', 'manifest.webmanifest', 'vendor/supabase.js', 'vendor/qrcode.js', 'icons/icon-192.png', 'icons/icon-180.png', 'live.js?v=1'];
const HEAVY = /^\/(map\/|roambook\/(img|snd|fonts)\/|snd\/|xmas\/|world\.json|tt\.json|vendor\/|icons\/|fonts\/|art\/(?!art\.js)|ob\/.*\.(webp|png|jpg)$)/;
const path = u => new URL(u, self.registration.scope).pathname;
const clean = async r => r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r;   // a saved page must not carry a redirect
const box = u => caches.open(HEAVY.test(path(u)) ? KEEP : C);
async function save(u) { if (HEAVY.test(path(u)) && await caches.match(u)) return; const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); await (await box(u)).put(u, await clean(r)); }
self.addEventListener('install', e => { e.waitUntil((async () => {
  const r = await fetch('./', { cache: 'no-cache' }); if (!r.ok) throw new Error('index'); const page = await clean(r), html = await page.clone().text(), c = await caches.open(C);
  await c.put('./', page.clone()); await c.put('index.html', page);
  await Promise.all([...html.matchAll(/(?:src|href)="([^":]+\?v=\d+)"/g)].map(m => save(m[1])));   // the exact app files this page asks for
  await Promise.allSettled(CORE.map(save));
  self.skipWaiting(); })()); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== KEEP && k !== 'escapaid-board-1' && k !== 'escapaid-post-1').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Android: "Share" in Instagram or a photo gallery, then Escapaid. We keep what was shared for the app to pick up (sharedIn in app.js), and open the Send an event form with it filled in. Nothing is sent until the member taps Send. */
async function takeShare(q) { try { const f = await q.formData(), c = await caches.open('escapaid-share'), p = f.getAll('pic').find(x => x && x.size && /^image\//.test(x.type)), s = k => String(f.get(k) || '').slice(0, 600);
  await c.put('shared-text', new Response(JSON.stringify({ title: s('title'), text: s('text'), url: s('url') }))); if (p) await c.put('shared-pic', new Response(p, { headers: { 'Content-Type': p.type } })); else await c.delete('shared-pic'); } catch (x) {}
  return Response.redirect('./?go=tip&shared=1', 303); }
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method === 'POST' && u.origin === location.origin && u.pathname === path('share')) { e.respondWith(takeShare(q)); return; }
  if (q.method !== 'GET' || u.origin !== location.origin || OTHER.test(u.pathname) || q.headers.has('range')) return;
  const put = res => { if (res.ok && res.type === 'basic' && !res.redirected) { const cp = res.clone(); box(u.href).then(c => c.put(q, cp)).catch(() => {}); } return res; };
  if (HEAVY.test(u.pathname)) { e.respondWith(caches.match(q).then(r => r || fetch(q).then(put))); return; }
  const net = fetch(q, { cache: 'no-cache' }).then(put);
  if (u.searchParams.has('v') && q.mode !== 'navigate') { e.waitUntil(net.catch(() => {})); e.respondWith(caches.match(q).then(r => r || net)); return; }
  e.waitUntil(net.catch(() => {}));
  const saved = () => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' && q.destination !== 'iframe' ? caches.match('./') : undefined));
  e.respondWith(new Promise((ok, no) => { let done = false; const fin = r => { if (!done && r) { done = true; ok(r); } };
    const t = setTimeout(() => saved().then(fin), WAIT);
    net.then(r => { clearTimeout(t); fin(r); }, x => { clearTimeout(t); saved().then(r => { if (r) fin(r); else if (!done) { done = true; no(x); } }); }); }));
});

// Push notifications: Escapaid (logo) or HOF (flame); small white E mark in the status bar
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Escapaid', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Escapaid', {
    body: d.body || '', icon: d.icon || (/^gift/.test(d.tag || '') ? 'icons/gift-192.png' : (d => d >= '12-01' || d <= '01-06')(new Date(Date.now() - 144e5).toISOString().slice(5, 10)) ? 'xmas/icon-192-3.png' : 'icons/icon-192.png'), image: /^gift/.test(d.tag || '') ? 'icons/gift-wide.jpg' : undefined,   // a gift gets its own picture
     badge: d.badge || 'icons/badge-96.png',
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
