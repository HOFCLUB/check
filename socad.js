/* Escapaid Socials launch spot (V6, 16 Dec 2026): the v2 TV-spot look, rebuilt on one master timeline.
   Seven coloured scenes that wipe in like TV cuts, story bars and pills on top, the real Wild Cards,
   Trail Card, High Five icon and logo. Photos: Born to Roam S1 art (swap PHOTOS for real event photos later).
   Every track shares the same duration and loops together, so the spot pauses, scrubs and previews cleanly. */
window.SocAd = (() => {
const T = 30;
const S = { open: 0, share: 4.4, feed: 8.6, five: 12.8, cards: 16.0, safe: 20.4, end: 24.0 };
const KEYS = Object.keys(S), START = KEYS.map(k => S[k]);
const PHOTOS = { peaks: 'art/m/s1-024.webp?v=5', coast: 'art/m/s1-008.webp?v=5', falls: 'art/m/s1-020.webp?v=5', ridge: 'art/m/s1-022.webp?v=5', palms: 'art/m/s1-033.webp?v=5', wet: 'art/m/s1-035.webp?v=5' };
const E = { out: 'cubic-bezier(.16,1,.3,1)', io: 'cubic-bezier(.7,0,.2,1)', snap: 'cubic-bezier(.2,1.5,.4,1)', soft: 'cubic-bezier(.4,0,.2,1)', lin: 'linear', in: 'cubic-bezier(.6,0,.9,.4)' };
let anims = [], root = null, io = null, ro = null, running = false, visible = false, hooked = false;
const TILE = 170; // Wild Cards render at their in-app size, then scale to fit, so every label fits the sticker exactly

function track(el, frames, ease = E.out) { // frames: [[seconds, {css}, easing-to-next?], ...]
  if (!el) return; frames = frames.slice().sort((a, b) => a[0] - b[0]);
  const f = frames.map(([t, p, e]) => ({ offset: Math.min(1, Math.max(0, t / T)), easing: e || ease, ...p }));
  if (f[0].offset > 0) f.unshift({ ...f[0], offset: 0 }); if (f[f.length - 1].offset < 1) f.push({ ...f[f.length - 1], offset: 1 });
  const a = el.animate(f, { duration: T * 1000, iterations: Infinity, fill: 'both' }), key = x => JSON.stringify(Object.entries(x).filter(([k]) => k !== 'offset' && k !== 'easing').sort());
  a.when = f.slice(1).map((x, i) => key(x) === key(f[i]) ? null : [f[i].offset * T, x.offset * T]).filter(Boolean); anims.push(a);   // the stretches where this one really moves
}
const tf = (x = 0, y = 0, s = 1, r = 0) => ({ transform: `translate(${x}, ${y}) scale(${s}) rotate(${r}deg)` });
const op = o => ({ opacity: o });
const on = o => ({ opacity: o, visibility: o ? 'visible' : 'hidden' }); // scenes: hidden when off so they cost nothing to draw
// from -> to at t over d; optional reset back to "from" once its scene is off screen (only the opener needs it, for the loop)
const inn = (el, t, from, to, d = .55, ease = E.out, reset) => track(el, [[0, from], [t, from, ease], [t + d, to]].concat(reset ? [[reset, to, E.lin], [reset + .01, from]] : []));
const rise = (el, t, d = .55, reset) => inn(el, t, tf(0, '135%'), tf(), d, E.out, reset);
const fadeUp = (el, t, d = .5, reset) => inn(el, t, { ...op(0), ...tf(0, '4cqw') }, { ...op(1), ...tf() }, d, E.out, reset);
const slam = (el, t, d = .45, reset) => inn(el, t, { ...op(0), ...tf(0, 0, 1.7) }, { ...op(1), ...tf() }, d, E.snap, reset);
const $q = s => root.querySelector(s), $all = s => [...root.querySelectorAll(s)];
const ln = (t, cls = '') => `<div class="ln"><b${cls ? ` class="${cls}"` : ''}>${t}</b></div>`;

function html(o) {
  const five = o.five, pick = id => (o.design && o.design(id)) || null;
  const card = (id, name, sci, realm, rarity) => o.tile ? o.tile({ ...(pick(id) || { id, num: +id.slice(3), name, sci, realm, rarity, type: 'Fauna' }) }) : '';
  const hf = `<svg viewBox="0 0 24 24" aria-hidden="true">${five}</svg>`;
  const post = (ini, who, where, img, cap, n) => `<article class="po"><header><i>${ini}</i><span><b>${who}</b><small>${where}</small></span></header>
    ${img ? `<img src="${img}" alt="">` : '<div class="k5"><b>5K</b><small>Personal best</small></div>'}<p>${cap}</p><footer>${hf}<b>${n} High Fives</b></footer></article>`;
  const stamps = [{ events: { seq: 1, name: 'Born to Roam · Three Pools' } }, { events: { seq: 2, name: 'Born to Roam · Peechon Cove' } }];
  const conf = Array.from({ length: 14 }, (_, k) => `<i style="--c:${['#FF9900', '#F4FFAE', '#FFCF5C'][k % 3]}"></i>`).join('');
  return `<div class="stage">
  <section class="sc s-open"><i class="sun"></i>
    <svg class="hills" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 70 C50 30 95 55 140 28 S230 0 280 40 S360 50 400 30 V260 H0Z"/>
      <g class="palm"><path d="M318 96 C322 70 325 52 332 36" stroke-width="4" fill="none"/><path d="M332 36 C318 30 304 34 296 44 C310 38 322 38 332 38Z M332 36 C344 26 358 28 366 36 C352 34 342 36 332 38Z M332 36 C330 22 320 14 308 14 C320 20 326 28 330 38Z M332 36 C340 22 352 18 362 20 C350 24 340 30 333 38Z"/></g>
      <path class="h2" d="M0 120 C70 80 130 110 200 86 S320 70 400 96 V260 H0Z"/></svg>
    <svg class="birds" viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10 q5 -6 10 0 q5 -6 10 0 M34 6 q4 -5 8 0 q4 -5 8 0" fill="none" stroke-width="2" stroke-linecap="round"/></svg>
    <div class="cp"><div class="chips"><b>Get out.</b><b>Get active.</b></div>${ln('Out there,')}<div class="ln"><b class="m"><em>Together.</em><u></u></b></div></div></section>
  <section class="sc s-share"><i class="edge"></i>
    <figure class="pr a"><img src="${PHOTOS.peaks}" alt=""></figure>
    <figure class="pr c"><img src="${PHOTOS.falls}" alt=""></figure>
    <figure class="pr b"><img src="${PHOTOS.coast}" alt=""><figcaption>The coast</figcaption></figure><i class="flash"></i>
    <div class="cp">${ln('Share where')}${ln('you go')}<p>Post the trails, coastlines, road trips and new places you discover.</p></div></section>
  <section class="sc s-feed"><i class="edge"></i>
    <div class="phone"><div class="scr"><div class="bar"><b>Roamer Feed</b><span>For you</span></div><div class="list">
      ${post('KM', 'Kaya M.', 'Northern Range', PHOTOS.ridge, 'Sunrise hike with the crew', 38)}
      ${post('JR', 'Jordan R.', "Queen's Park Savannah", '', 'My first 5K, no stops', 24)}
      ${post('AS', 'Aaliyah S.', 'Blanchisseuse', PHOTOS.palms, 'Weekend reset, done right', 46)}
      ${post('DP', 'Dev P.', 'Caroni', PHOTOS.wet, 'Golden hour paddle', 31)}
    </div></div></div>
    <div class="cp">${ln('The')}${ln('Roamer')}${ln('Feed', 'm')}<p>Photos and stories from people getting outside, wherever they roam.</p></div></section>
  <section class="sc s-five"><i class="edge"></i>
    <div class="ring"><i class="w w1"></i><i class="w w2"></i><span class="hand">${hf}</span><span class="conf">${conf}</span></div>
    <div class="cp"><div class="num"><span class="ct"><b class="a">23</b><b class="b">24</b></span></div>${ln('High Fives')}<p>Cheer someone on when they share a trip, finish a run or hit a goal.</p></div></section>
  <section class="sc s-cards"><i class="edge"></i><i class="split"></i>
    <div class="tcw">${o.trail ? o.trail('Kaya M.', stamps, 0, false) : ''}</div>
    <div class="fan"><div class="wc w-l">${card('s1-017', 'Ocelot', 'Leopardus pardalis', 'Canopy', 'Legendary')}</div><div class="wc w-r">${card('s1-024', 'Main Ridge Forest Reserve', '', 'Canopy', 'Rare')}</div><div class="wc w-m">${card('s1-037', 'Pawi', 'Pipile pipile', 'Ridge', 'Holo')}</div></div>
    <div class="cp">${ln('Show your cards')}<p>Every stamp and Wild Card you earn.</p></div></section>
  <section class="sc s-safe"><i class="edge"></i>
    <div class="shield"><i class="halo"></i><svg viewBox="0 0 64 64" aria-hidden="true"><path class="sh" pathLength="1" d="M32 6 L52 13 V30 C52 43 43 52 32 57 C21 52 12 43 12 30 V13 Z"/><path class="ck" pathLength="1" d="M22 32 L29 39 L43 24"/></svg></div>
    <div class="cp">${ln('Safe by design')}<p>You choose who sees your posts. Report or block anyone, and under-18s never appear in the public feed.</p></div></section>
  <section class="sc s-end"><i class="edge"></i>
    <i class="glow"></i><div class="e-big"><b>Connect.</b><b>Share.</b><b class="m"><em>Inspire.</em></b></div>
    <div class="e-card"><div class="mk">${o.logo ? o.logo('a6-logo') : '<b>ESCAPAID</b>'}</div><div class="ln"><b class="so">Socials</b></div>
      <i class="rule"></i><div class="row"><span>Connect.</span><span>Share.</span><span class="m">Inspire.</span></div><span class="soon">Coming soon</span></div></section>
  </div>
  <div class="chrome"><div class="bars">${START.map(() => '<i><b></b></i>').join('')}</div><div class="pills"><span>Escapaid Socials</span><span class="cs">Coming soon</span></div></div>`;
}

function wipeIn(sc, a, b) { // TV cut: wipe in from the right with a mango edge, hold, then sit under the next cut
  track(sc, [[0, on(0)], [a, on(0), E.lin], [a + .001, on(1)], [b - .001, on(1), E.lin], [b, on(0)]], E.lin);
  track(sc, [[0, { clipPath: 'inset(0 0 0 100%)' }], [a, { clipPath: 'inset(0 0 0 100%)' }, E.io], [a + .6, { clipPath: 'inset(0 0 0 0%)' }]], E.io);
  const ed = sc.querySelector('.edge');
  if (ed) track(ed, [[0, { transform: 'translateX(100cqw)' }], [a, { transform: 'translateX(100cqw)' }, E.io], [a + .6, { transform: 'translateX(-12cqw)' }]], E.io);
}

function timeline() {
  const R = 5.1; // the opener resets after it's covered, ready for the next loop
  /* 1 · OPEN: sunrise over the hills, the chips slam in, the line lands */
  track($q('.s-open'), [[0, on(1)], [5.05 - .001, on(1), E.lin], [5.05, on(0)], [T - .7, on(0), E.lin], [T - .699, on(1)]], E.lin);
  track($q('.s-open .sun'), [[0, tf(0, '34cqw', .85)], [3.4, tf(0, 0, 1)], [R, tf(0, 0, 1), E.lin], [R + .01, tf(0, '34cqw', .85)]], E.soft);
  track($q('.s-open .hills .h1'), [[0, tf('-2%')], [4.4, tf('1%')], [R, tf('1%'), E.lin], [R + .01, tf('-2%')]], E.soft);
  track($q('.s-open .birds'), [[0, tf('-10cqw', '2cqw')], [4.4, tf('8cqw', '-2cqw')], [R, tf('8cqw', '-2cqw'), E.lin], [R + .01, tf('-10cqw', '2cqw')]], E.lin);
  $all('.s-open .chips b').forEach((b, k) => slam(b, .3 + k * .35, .45, R));
  $all('.s-open .ln b').forEach((b, k) => rise(b, 1.15 + k * .45, .6, R));
  inn($q('.s-open u'), 2.2, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }, .4, E.io, R);
  /* 2 · SHARE: the camera flashes, three photos drop onto the mango */
  wipeIn($q('.s-share'), S.share, S.feed + .65);
  [['.a', -7, 4.85], ['.c', 6, 5.1], ['.b', -2, 5.35]].forEach(([c, r, t]) => inn($q('.s-share ' + c), t, { ...op(0), ...tf(0, '-60cqw', 1.2, r * 4) }, { ...op(1), ...tf(0, 0, 1, r) }, .7, E.snap));
  track($q('.s-share .flash'), [[0, op(0)], [5.45, op(0), E.lin], [5.5, op(.85), E.out], [5.95, op(0)]], E.lin);
  $all('.s-share .ln b').forEach((b, k) => rise(b, 5.9 + k * .25));
  fadeUp($q('.s-share .cp p'), 6.5);
  /* 3 · FEED: the phone rises and scrolls the Roamer Feed */
  wipeIn($q('.s-feed'), S.feed, S.five + .65);
  inn($q('.s-feed .phone'), 8.9, tf(0, '70cqw', 1, -6), tf(), .75);
  $all('.s-feed .ln b').forEach((b, k) => rise(b, 9.3 + k * .2));
  fadeUp($q('.s-feed .cp p'), 10.0);
  const step = 46.4, sc = (t0, n) => [[t0, { transform: `translateY(${-(n - 1) * step}cqw)` }, 'cubic-bezier(.45,0,.15,1)'], [t0 + .6, { transform: `translateY(${-n * step}cqw)` }]];
  track($q('.s-feed .list'), [[0, { transform: 'translateY(0cqw)' }], ...sc(10.6, 1), ...sc(11.7, 2)]);
  /* 4 · HIGH FIVES: the hand slams, a shockwave, confetti, the count ticks up */
  wipeIn($q('.s-five'), S.five, S.cards + .65);
  inn($q('.s-five .hand'), 13.3, { ...op(0), ...tf(0, 0, 2.6, -30) }, { ...op(1), ...tf() }, .55, E.snap);
  $all('.s-five .w').forEach((w, k) => track(w, [[0, { ...op(0), ...tf(0, 0, .6) }], [13.6 + k * .35, { ...op(0), ...tf(0, 0, .6) }, E.lin], [13.62 + k * .35, { ...op(.9), ...tf(0, 0, .6) }, E.out], [14.6 + k * .35, { ...op(0), ...tf(0, 0, 1.7) }]]));
  $all('.s-five .conf i').forEach((c, k) => { const a = k / 14 * Math.PI * 2 + .2, d = 30 + (k % 3) * 6;
    track(c, [[0, { ...op(0), transform: 'translate(0,0) rotate(0deg)' }], [13.6, { ...op(0), transform: 'translate(0,0) rotate(0deg)' }, E.lin], [13.62, { ...op(1), transform: 'translate(0,0) rotate(0deg)' }, E.out],
      [14.5, { ...op(1), transform: `translate(${(Math.cos(a) * d).toFixed(1)}cqw, ${(Math.sin(a) * d).toFixed(1)}cqw) rotate(${200 + k * 40}deg)` }, E.lin], [14.9, { ...op(0), transform: `translate(${(Math.cos(a) * d).toFixed(1)}cqw, ${(Math.sin(a) * d + 4).toFixed(1)}cqw) rotate(${260 + k * 40}deg)` }]]); });
  inn($q('.s-five .ct .a'), 13.75, tf(), tf(0, '-110%'), .35);
  inn($q('.s-five .ct .b'), 13.75, tf(0, '110%'), tf(), .35);
  fadeUp($q('.s-five .num'), 13.45, .4);
  $all('.s-five .ln b').forEach(b => rise(b, 13.9));
  fadeUp($q('.s-five .cp p'), 14.4);
  /* 5 · CARDS: three real Wild Cards fan out, a stamp punches the Trail Card */
  wipeIn($q('.s-cards'), S.cards, S.safe + .65);
  [['.w-l', -12, 16.55], ['.w-r', 12, 16.7], ['.w-m', 0, 16.85]].forEach(([c, r, t]) => inn($q('.s-cards ' + c), t, { ...op(0), ...tf(0, '50cqw', .8, 0) }, { ...op(1), ...tf(0, 0, 1, r) }, .7, E.snap));
  inn($q('.s-cards .tcw'), 17.4, { ...op(0), ...tf('30cqw', 0, 1, 8) }, { ...op(1), ...tf(0, 0, 1, -3) }, .7);
  const imp = $q('.s-cards .tc-st.on:nth-child(2) .tc-imp');
  if (imp) track(imp, [[0, { opacity: 0, transform: 'translate(-50%, -50%) rotate(9deg) scale(2.4)' }], [18.3, { opacity: 0, transform: 'translate(-50%, -50%) rotate(9deg) scale(2.4)' }, 'cubic-bezier(.5,0,.9,.4)'],
    [18.5, { opacity: 1, transform: 'translate(-50%, -50%) rotate(9deg) scale(.92)' }, E.out], [18.7, { opacity: 1, transform: 'translate(-50%, -50%) rotate(9deg) scale(1)' }]]);
  $all('.s-cards .ln b').forEach(b => rise(b, 17.0));
  fadeUp($q('.s-cards .cp p'), 17.5);
  /* 6 · SAFE: the shield draws itself, the check lands */
  wipeIn($q('.s-safe'), S.safe, S.end + .65);
  inn($q('.s-safe .sh'), 20.9, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, .9, E.soft);
  inn($q('.s-safe .ck'), 21.7, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, .4, E.out);
  track($q('.s-safe .shield'), [[0, tf(0, 0, 1)], [21.7, tf(0, 0, 1), E.out], [21.85, tf(0, 0, 1.08), E.snap], [22.2, tf(0, 0, 1)]]);
  inn($q('.s-safe .halo'), 21.75, { ...op(0), ...tf(0, 0, .7) }, { ...op(1), ...tf() }, .6);
  $all('.s-safe .ln b').forEach(b => rise(b, 21.2));
  fadeUp($q('.s-safe .cp p'), 21.7);
  /* 7 · END: Connect. Share. Inspire. one word at a time, then the end card: logo, Socials, the line, Coming soon. Wipes off into the sunrise. */
  wipeIn($q('.s-end'), S.end, T);
  track($q('.s-end'), [[0, { clipPath: 'inset(0 0 0 100%)' }], [S.end, { clipPath: 'inset(0 0 0 100%)' }, E.io], [S.end + .6, { clipPath: 'inset(0 0 0 0%)' }], [T - .7, { clipPath: 'inset(0 0 0 0%)' }, E.io], [T - .05, { clipPath: 'inset(0 100% 0 0)' }]], E.io);
  // three words, one at a time, big and centred; then they settle into the end card under the logo
  const bw = $all('.s-end .e-big b'), up = tf(0, '-115%'), dn = tf(0, '115%');
  bw.forEach((b, k) => { const a = 24.4 + k * .8, z = k === 2 ? 26.45 : a + .55; track(b, [[0, dn], [a, dn, E.out], [a + .4, tf()], [z, tf(), E.in], [z + .22, up]]); });
  inn($q('.s-end .glow'), 26.4, { ...op(0), ...tf(0, '10cqw', .8) }, { ...op(1), ...tf() }, 1.2, E.soft);
  inn($q('.s-end .mk'), 26.7, { clipPath: 'inset(0 100% 0 0)', ...tf(0, '2cqw') }, { clipPath: 'inset(0 0% 0 0)', ...tf() }, .6, E.io);
  rise($q('.s-end .so'), 27.1, .5);
  inn($q('.s-end .rule'), 27.45, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }, .45, E.io);
  $all('.s-end .row span').forEach((w, k) => fadeUp(w, 27.6 + k * .14, .45));
  inn($q('.s-end .soon'), 28.1, { ...op(0), ...tf(0, 0, .9) }, { ...op(1), ...tf() }, .45, E.snap);
  /* chrome: one story bar per scene, pills step aside for the stamp */
  $all('.bars b').forEach((b, k) => { const a = START[k], z = START[k + 1] || T;
    track(b, [[0, { transform: 'scaleX(0)' }], [a, { transform: 'scaleX(0)' }, E.lin], [z, { transform: 'scaleX(1)' }]], E.lin); });
  track($q('.pills'), [[0, op(1)], [24.2, op(1), E.soft], [24.5, op(0)], [T - .5, op(0), E.soft], [T, op(1)]]);
}

/* One clock for the whole spot. A track only runs while it has something to move, and a scene is only laid out while it's on screen or about to cut in: about 95 tracks, but only a handful at a time */
let at = 0, since = 0, pk = 0; const clock = () => (at + (running ? performance.now() - since : 0)) % (T * 1000);
function park() { if (!root || !anims.length) return; const ms = clock(), t = ms / 1000, tl = performance.now();
  KEYS.forEach((k, i) => { const sc = root.querySelector('.s-' + k); if (!sc) return; const a = START[i] - 1, b = (START[i + 1] || T) + 1.2, on = (t >= a && t <= b) || t + T <= b || t - T >= a; if ((sc.style.display !== 'none') !== on) sc.style.display = on ? '' : 'none'; });
  for (const a of anims) { const go = a.when.some(([x, y]) => (t > x - .7 && t < y + .1) || t - T > x - .7); if (go && a.playState !== 'running') { a.play(); a.startTime = tl - ms; } else if (!go && a.playState === 'running') { a.currentTime = ms; a.pause(); } } }
function sync() { setPlaying(visible && !document.hidden && !!root && root.isConnected); }
function setPlaying(on) { if (on === running) return; clearInterval(pk); if (on) { since = performance.now(); running = true; anims.forEach(a => a.currentTime = at); park(); pk = setInterval(park, 200); } else { at = clock(); running = false; anims.forEach(a => { a.pause(); a.currentTime = at; }); } }
function seek(t) { at = (t % T) * 1000; since = performance.now(); anims.forEach(a => { a.pause(); a.currentTime = t * 1000; }); if (running) park(); }
function mount(el, o) {
  if (!el) return; root = el; anims.forEach(a => a.cancel()); anims = []; running = false; clearInterval(pk); at = 0; if (io) io.disconnect(); if (ro) ro.disconnect();
  el.className = 'ad6'; el.innerHTML = html(o); el.setAttribute('role', 'img');
  const fit = () => { el.style.setProperty('--k', (el.clientWidth * .27 / TILE).toFixed(4)); el.style.setProperty('--t', (el.clientWidth * .64 / 380).toFixed(4)); }; fit();   // --t: the Trail Card, 64% of the ad
  if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(el); }
  el.setAttribute('aria-label', 'Escapaid Socials, coming soon. Get out. Get active. Out there, together. Share where you go. The Roamer Feed. High Fives. Show your cards. Safe by design: you choose who sees your posts. Connect. Share. Inspire.');
  timeline(); anims.forEach(a => a.pause()); seek(0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(29.0); el.classList.add('still'); return; }
  const imgs = [...el.querySelectorAll('img')];
  const ready = Promise.all([document.fonts ? document.fonts.ready : 0, ...imgs.map(i => i.decode ? i.decode().catch(() => 0) : 0)]);
  visible = false; const mounted = el;
  ready.then(() => { if (root !== mounted) return; io = new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }, { threshold: .25 }); io.observe(el); });
  if (!hooked) { hooked = true; document.addEventListener('visibilitychange', sync); } // one listener for the life of the app
  el.onclick = e => { const r = el.getBoundingClientRect(), now = clock() / 1000, keys = START.concat(T);
    const cur = keys.filter(k => k <= now + .01).pop(), back = e.clientX - r.left < r.width / 3;
    seek(back ? (now - cur < 1 ? keys[Math.max(0, keys.indexOf(cur) - 1)] : cur) : keys[keys.indexOf(cur) + 1] % T); };
}
return { mount, seek, setPlaying, now: clock, scenes: S, duration: T };
})();
