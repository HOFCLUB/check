/* ESCAPAID app · Born to Roam Season 1 MVP (3 Dec 2026)
   Supabase does every valuable action server-side; this file only shows results. */
(() => {
const SB_URL = 'https://spzynrujiehnarhvolzf.supabase.co';
const SB_KEY = 'sb_publishable_EZ9Un3vQoNVhr2uV896bjw_k3ER6NgI'; // publishable key: safe in the browser, row level security protects the data
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
/* Where this copy is running: the website ('web'), or a store app ('android', 'ios'). Get featured stays off inside an iPhone app: Apple counts it as something sold in the app, so it's sold on escapaid.app. A store app runs from an address of its own, so any link or email we send out has to use HOME(), never the address bar.
   BUILD goes up with every update. When the database has moved on too far for an old copy, app_controls.min_build tells that copy to update (newer(), below). */
const BUILD = 47, SHELL = (() => { try { return window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() || 'web'; } catch (e) { return 'web'; } })();
const HOME = () => SHELL === 'web' ? location.origin + location.pathname : 'https://escapaid.app/';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMG_BASE = 'https://spzynrujiehnarhvolzf.supabase.co/storage/v1/object/public/avatars/';
const okImg = u => typeof u === 'string' && u.startsWith(IMG_BASE) && /^[A-Za-z0-9/_.?=&%-]+$/.test(u.slice(IMG_BASE.length)) ? u : null;
const getTheme = () => { try { return localStorage.getItem('theme') || 'system' } catch (e) { return 'system' } };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const REALMS = ['Shore', 'Canopy', 'Wetland', 'Ridge', 'Drylands'];
const REALM_COL = { Shore: ['#3d8aa3', '#1f4f61'], Canopy: ['#4f8a34', '#24421a'], Wetland: ['#c4523f', '#5e2219'], Ridge: ['#6f8693', '#2f3d46'], Drylands: ['#c98a33', '#6a4515'] };
const TARGET = 30;
const RANK = { Common: 0, Uncommon: 1, Rare: 2, Legendary: 3, Holo: 4 };

let staffRole = '', staffTitle = '', staffSub = '', onTeam = false;
const TITLES = ['Volunteer', 'Founder & Director', 'Operations Lead', 'Volunteer & Race Day Lead', 'Community & Membership Lead', 'Community & Membership Assistant', 'Admin & Systems Lead', 'Content Lead', 'Brand & Apparel Lead', 'Tech Lead', 'Stride Guide', 'Hike Guide', 'First Aider'];
let user = null, profile = null, isStaff = false, designs = [], mine = {}, packs = [], stamps = [], credits = 0, view = 'roam', sub = 'trail', calY = new Date().getFullYear(), calM = new Date().getMonth(), calEvents = [];

/* ---------- small helpers ---------- */
const BOOT_AT = performance.now(), BOOT_MIN = RM ? 0 : document.documentElement.classList.contains('qk') ? 850 : 2300; // the full logo on the first open of the day, a quicker one after that
let bootHold = false, bootPending = false, bootMinUntil = 0, onBootOut = null;
function show(id) {
  ['s-auth', 's-onboard', 's-main'].forEach(s => $(s).hidden = s !== id);
  bootPending = true; bootFade();
}
function bootFade() {
  const b = $('boot'); if (!bootPending || bootHold || b.hidden || b.dataset.leaving) return; b.dataset.leaving = 1;
  setTimeout(() => { b.classList.add('out'); if (onBootOut) { const f = onBootOut; onBootOut = null; f(); } setTimeout(() => { if (b.dataset.leaving) b.hidden = true; }, 460); },
    Math.max(0, BOOT_MIN - (performance.now() - BOOT_AT), bootMinUntil - performance.now()));
}
/* show the load screen again (fresh, so the logo draws itself) for at least `min` ms */
function bootAgain(min) {
  const old = $('boot'), b = old.cloneNode(true); delete b.dataset.leaving; b.hidden = false; b.classList.add('out'); old.replaceWith(b);
  requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('out')));
  bootPending = false; bootMinUntil = performance.now() + (min || 900);
}
/* Social handles: accept @name, name or a pasted profile link; keep letters, numbers, dots and underscores exactly (some handles end in "._") */
function soHandle(v, k) {
  v = String(v || '').trim(); const m = v.match(k === 'ig' ? /instagram\.com\/([A-Za-z0-9._]+)/i : /tiktok\.com\/@?([A-Za-z0-9._]+)/i);
  if (m) v = m[1]; return v.replace(/^@+/, '').replace(/[^A-Za-z0-9._]/g, '').toLowerCase().slice(0, 30);
}
const soUrl = (h, k) => k === 'ig' ? `https://www.instagram.com/${encodeURIComponent(h)}/` : `https://www.tiktok.com/@${encodeURIComponent(h)}`;
/* act: one thing they can do about it, like ['Undo', fn]. It stays a little longer, so there's time to reach it */
let tt; function toast(msg, act) { const t = $('toast'); t.textContent = msg; if (Array.isArray(act)) { const b = document.createElement('button'); b.textContent = act[0]; b.onclick = () => { t.hidden = true; act[1](); }; t.append(b); } t.classList.toggle('do', Array.isArray(act)); t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, Array.isArray(act) ? 7000 : 3200); }
/* ---------- Loaders: the Escapaid logo for Escapaid screens, the HOF flame for HOF screens ---------- */
let LOGO_SVG = '';
function escLoad(t) { if (!LOGO_SVG) { const g = document.querySelector('#boot .blogo'); LOGO_SVG = g ? g.outerHTML : ''; } return `<div class="ld"><div class="ld-logo">${LOGO_SVG}</div>${t ? `<small>${t}</small>` : ''}</div>`; }
function hofLoad(t) { return `<div class="ld hld"><img src="assets/flame-white.png" alt=""><small>${t || 'Loading'}</small></div>`; }
function confirmScreen(email) {
  openSheet(`<div class="bk-done" style="padding:10px 0"><div class="bk-tick">✉</div><h2>Check your email</h2><p>We sent a link to <b>${esc(email)}</b>. Tap it to confirm your account, then come back and sign in.</p>
    <p class="hint" style="margin-bottom:22px">Can't find it? <b style="color:var(--mango)">Check your spam or promotions folder.</b><br>The link comes from Escapaid.</p><button class="btn" id="cfRe" style="width:100%">Send the link again</button><div class="err" id="cfErr"></div></div>`);
  setMode('in'); if ($('aEmail')) $('aEmail').value = email;
  $('cfRe').onclick = async () => { $('cfRe').disabled = true; const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: HOME() } });
    $('cfErr').textContent = error ? friendly(error) : 'Sent. Give it a minute.'; setTimeout(() => { if ($('cfRe')) $('cfRe').disabled = false; }, 60000); };
}
function friendly(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e || '');
  if (/Invalid login/i.test(m)) return 'That email and password don\'t match.';
  if (/already registered|already exists/i.test(m)) return 'There\'s already an account with that email. Try signing in.';
  if (/Password should be/i.test(m)) return 'Use a longer password (at least 8 characters).';
  if (/row-level security/i.test(m)) return 'Not allowed yet. The photo storage rules may be missing in Supabase.';
  if (/rate limit/i.test(m)) return 'Too many tries. Wait a minute and try again.';
  if (/not confirmed/i.test(m)) return 'Confirm your email first: tap the link we sent you.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'No connection. Check your internet and try again.';
  if (/not authorised/i.test(m)) return 'Only Escapaid staff can do that.';
  if (/not checked in/i.test(m)) return 'Check this Roamer in first.';
  if (/win cap/i.test(m)) return 'This Roamer already has the maximum 2 wins for this event.';
  return m || 'Something went wrong. Try again.';
}
function age(dob) { const d = new Date(dob + 'T12:00:00'), n = new Date(); let a = n.getFullYear() - d.getFullYear(); const m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a; }
function openSheet(html) { $('sheetBody').innerHTML = html; $('sheet').hidden = false; $('sheetX').focus(); }
function closeSheet() { $('sheet').hidden = true; $('sheetBody').innerHTML = ''; stopScan(); }
$('sheetX').onclick = closeSheet; $('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
document.addEventListener('click', e => { const d = e.target.closest('[data-doc]'); if (d) { e.preventDefault(); openSheet(`<div class="doc">${ESC_DOCS[d.dataset.doc]}</div>`); } });

/* ---------- theme: system / light / dark ---------- */
function applyTheme(t) { if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; try { localStorage.setItem('theme', t || 'system') } catch (e) {} }

/* ---------- sticker frames (100 x 140). Text never sits on the frame: art window and name plate are inside the safe area ---------- */
const SHAPE = {
  Common: 'M16 6H84A12 12 0 0 1 96 18V122A12 12 0 0 1 84 134H16A12 12 0 0 1 4 122V18A12 12 0 0 1 16 6Z',
  Uncommon: 'M24 6H76L96 26V114L76 134H24L4 114V26Z',
  Rare: 'M14 6H86A10 10 0 0 0 96 16V124A10 10 0 0 0 86 134H14A10 10 0 0 0 4 124V16A10 10 0 0 0 14 6Z',
  Legendary: 'M14 6H41L50 -3L59 6H86A10 10 0 0 0 96 16V124A10 10 0 0 0 86 134H59L50 143L41 134H14A10 10 0 0 0 4 124V16A10 10 0 0 0 14 6Z',
  Holo: 'M22 6H78A18 18 0 0 1 96 24V116A18 18 0 0 1 78 134H22A18 18 0 0 1 4 116V24A18 18 0 0 1 22 6Z'
};
let gid = 0;
const RC = { Shore: '#2FA6A0', Canopy: '#4F8F2A', Wetland: '#C8442B', Ridge: '#4F6A9A', Drylands: '#E39A2D' };
const RICON = {
  Shore: '<path d="M2 6q2.5-2 5 0t5 0 5 0M2 11q2.5-2 5 0t5 0 5 0"/>',
  Canopy: '<circle cx="9.5" cy="8.5" r="6"/><path d="M9.5 1v15"/>',
  Wetland: '<path d="M4 15v-4M8 15V8M12 15V5M16 15V2"/>',
  Ridge: '<path d="M1 15l5-8 3 4 3-6 6 10z"/>',
  Drylands: '<path d="M2 15h15M4 15l2-5h7l2 5M7 10V7h5v3"/>' };
const RARICON = {
  Common: '<rect x="3" y="4" width="12" height="10" rx="2"/>',
  Uncommon: '<path d="M9 2l7 7-7 7-7-7z"/>',
  Rare: '<path d="M9 1.5l2.2 4.6 5 .7-3.6 3.5.9 5L9 12.9 4.5 15.3l.9-5L1.8 6.8l5-.7z"/>',
  Legendary: '<path d="M2 14h14l1-9-4 3-4-6-4 6-4-3z"/>',
  Holo: '<path d="M9 1c.6 4.5 3.5 7.4 8 8-4.5.6-7.4 3.5-8 8-.6-4.5-3.5-7.4-8-8 4.5-.6 7.4-3.5 8-8z"/>' };
const ico = (p, fill) => `<svg viewBox="0 0 18 18" class="ic" aria-hidden="true" ${fill ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${p}</svg>`;
const FRAME = { // outer fill, inner line
  Common: ['#F4EAD4', '#d6c49a'], Uncommon: ['#F1F3CF', null], Rare: [null, '#ffffffaa'], Legendary: [null, '#fff3c4'], Holo: [null, '#ffffffcc'] };
/* holo foil palette per realm (chrome tinted toward the realm), overridable per card with d.foil */
const FOIL = { Shore: ['#1fb5ad', '#8fe9ff', '#2a7fd4', '#c4fff3'], Canopy: ['#3f9a2e', '#c3ea62', '#1f8a6a', '#ecd977'], Wetland: ['#c8442b', '#ff9466', '#b0306e', '#ffc98a'], Ridge: ['#4f5fb0', '#a48cff', '#5ec8ff', '#dccbff'], Drylands: ['#e39a2d', '#ffd873', '#d4643a', '#fff1b8'] };
const FOIL_CARD = { 's1-037': ['#4b3aa8', '#b495ff', '#3f73ff', '#e3d6ff'] };
/* holo shards: a fixed field of prism triangles (like Kurz SB Reflex foil), split into 6 sets that flicker out of phase */
const SHARDS = (() => { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const P = [], C = 10, R = 13, sx = 120 / C, sy = 170 / R;
  for (let y = 0; y <= R; y++) { P.push([]); for (let x = 0; x <= C; x++) P[y].push([-10 + x * sx + (x && x < C ? (rnd() - .5) * sx * .8 : 0), -15 + y * sy + (y && y < R ? (rnd() - .5) * sy * .8 : 0)]); }
  const out = Array(12).fill(''), f = v => v.toFixed(1);
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const a = P[y][x], b = P[y][x + 1], c = P[y + 1][x], d = P[y + 1][x + 1];
    [[a, b, d], [a, d, c]].forEach(t => { const k = Math.floor(rnd() * 12); out[k] += `M${f(t[0][0])} ${f(t[0][1])}L${f(t[1][0])} ${f(t[1][1])}L${f(t[2][0])} ${f(t[2][1])}Z`; }); }
  return out; })();
function nameFit(n, r) { // font size (in cqw) so the name fills its space in at most 2 lines
  const W = { Uncommon: 64, Legendary: 66, Rare: 66, Holo: 74 }[r] || 70, k = .72, w = n.toUpperCase().split(/\s+/), L = Math.max(...w.map(x => x.length)), N = n.length + 2;
  return Math.min(9.4, W / (k * L), (2 * W) / (k * N) * .96).toFixed(2); }
function tileHTML(d, opts = {}) {
  /* art/m/ holds 640px copies: plenty for a card at any size on a phone or tablet, and about a quarter of the memory of the
     full 1200px paintings. Fifty full-size paintings decoded at once was enough to make iPads reload the app on their own. */
  if (!d.art_url && (window.ESC_ART || []).includes(d.id)) d.art_url = 'art/m/' + d.id + '.webp?v=5';
  if (d.rarity === 'Holo' && (window.ESC_CUT || []).includes(d.id)) { d.art_url = 'art/m/' + d.id + '-cut.png?v=5'; d.mask_url = 'art/m/' + d.id + '-mask.png?v=5'; }
  const have = (mine[d.id] || 0) > 0, locked = !have && !opts.reveal, id = 't' + (++gid), p = SHAPE[d.rarity], rc = RC[d.realm] || '#666';
  const inner = 'translate(50 70) scale(.885 .915) translate(-50 -70)';
  const sil = d.rarity === 'Holo' && !locked && !opts.flat;
  let grad = '';
  if (d.rarity === 'Rare') grad = `<linearGradient id="${id}f" class="metalG" data-sp=".35" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="70" y2="98"><stop offset="0" stop-color="#f6fbfb"/><stop offset=".35" stop-color="#bfd3d4"/><stop offset=".5" stop-color="#eef6f5"/><stop offset=".7" stop-color="#a9bcc2"/><stop offset="1" stop-color="#dfeceb"/></linearGradient>`;
  if (d.rarity === 'Legendary') grad = `<linearGradient id="${id}f" class="metalG" data-sp=".7" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="60" y2="84"><stop offset="0" stop-color="#fff0b0"/><stop offset=".35" stop-color="#e0a92e"/><stop offset=".55" stop-color="#ffe38c"/><stop offset=".8" stop-color="#b98417"/><stop offset="1" stop-color="#f6cf62"/></linearGradient>`;
  if (d.rarity === 'Holo') grad = `<linearGradient id="${id}f" class="holoG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="60" spreadMethod="repeat"><stop offset="0" stop-color="#f6d3ff"/><stop offset=".18" stop-color="#bff3ea"/><stop offset=".36" stop-color="#fff1c7"/><stop offset=".52" stop-color="#ffd0e4"/><stop offset=".7" stop-color="#cfe0ff"/><stop offset=".86" stop-color="#d9ffd6"/><stop offset="1" stop-color="#f6d3ff"/></linearGradient>`;
  const fill = locked ? 'var(--card)' : (FRAME[d.rarity][0] || `url(#${id}f)`);
  const artLayer = locked ? `<rect x="0" y="-5" width="100" height="150" fill="var(--surf)"/>`
    : d.art_url ? `<rect x="0" y="-5" width="100" height="150" fill="${rc}"/><image href="${esc(d.art_url)}" x="5.75" y="27.7" width="88.5" height="57.5" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="0" y="-5" width="100" height="150" fill="url(#${id}a)"/>`;
  const uncLine = d.rarity === 'Uncommon' && !locked ? `<path d="${p}" transform="translate(50 70) scale(.94 .955) translate(-50 -70)" fill="none" stroke="${rc}" stroke-width="1.2"/>` : '';
  const svg = `<svg class="fr" viewBox="0 0 100 140" aria-hidden="true"><defs>${grad}<linearGradient id="${id}a" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${rc}"/><stop offset="1" stop-color="#14170A"/></linearGradient><clipPath id="${id}c"><path d="${p}" transform="${inner}"/></clipPath><clipPath id="${id}o" clipPathUnits="objectBoundingBox"><path d="${p}" transform="scale(.01 .0071429)"/></clipPath><clipPath id="${id}b" clipPathUnits="objectBoundingBox"><path d="${p}" transform="scale(.01 .0071429) ${inner}"/></clipPath></defs>
    <g class="foil"><path d="${p}" fill="${fill}" ${locked ? 'stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 3"' : `stroke="${d.rarity === 'Legendary' ? '#8a6210' : d.rarity === 'Rare' ? '#7f9297' : '#c9b27a'}" stroke-width="1.2"`}/></g>${uncLine}
    <g clip-path="url(#${id}c)">${artLayer}</g>
    <path d="${p}" transform="${inner}" fill="none" stroke="${locked ? 'var(--line)' : FRAME[d.rarity][1] || rc}" stroke-width="${locked ? 1 : .9}"/></svg>`;
  const BASE = 'M14 86H86A10 10 0 0 1 96 96V126A10 10 0 0 1 86 136H14A10 10 0 0 1 4 126V96A10 10 0 0 1 14 86Z', BIN = 'M15 89H85A7.5 7.5 0 0 1 92.5 96.5V125.5A7.5 7.5 0 0 1 85 133H15A7.5 7.5 0 0 1 7.5 125.5V96.5A7.5 7.5 0 0 1 15 89Z';
  const fo = d.foil || FOIL_CARD[d.id] || FOIL[d.realm] || FOIL.Ridge;
  const silSvg = sil ? `<svg class="fr" viewBox="0 0 100 140" aria-hidden="true"><defs>
    <linearGradient id="${id}h" class="holoV" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="70" y2="48">${fo.map((c, k) => `<stop offset="${(k / fo.length).toFixed(2)}" stop-color="${c}"/>`).join('')}<stop offset="1" stop-color="${fo[0]}"/></linearGradient>
    <linearGradient id="${id}s" class="metalS" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="34" y2="22"><stop offset="0" stop-color="#5f6973"/><stop offset=".22" stop-color="#eef2f5"/><stop offset=".38" stop-color="#9aa4ae"/><stop offset=".55" stop-color="#ffffff"/><stop offset=".72" stop-color="#7c8691"/><stop offset=".9" stop-color="#d9e0e6"/><stop offset="1" stop-color="#5f6973"/></linearGradient><pattern id="${id}k" patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="1.2" cy="1.5" r=".35" fill="#fff"/><circle cx="4.6" cy="3.1" r=".25" fill="#fff"/><circle cx="2.8" cy="5.6" r=".3" fill="#fff"/><circle cx="6.1" cy="6.2" r=".2" fill="#fff"/></pattern><radialGradient id="${id}c" cx="50" cy="45" r="85" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9c2ca"/><stop offset="1" stop-color="#6f7a85"/></radialGradient><linearGradient id="${id}g" class="glintG" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="0" y2="40"><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${id}d" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.4"/><feGaussianBlur stdDeviation="1.8"/><feComponentTransfer><feFuncA type="linear" slope="9" intercept="-3.6"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="over" result="m"/><feFlood flood-color="#fff"/><feComposite in2="m" operator="in"/></filter>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="-20" y="-30" width="140" height="200">${d.art_url ? `<image href="${esc(d.mask_url || d.art_url)}" x="-6" y="-26" width="112" height="124" preserveAspectRatio="xMidYMax meet" filter="url(#${id}d)"/>` : `<rect x="4" y="6" width="92" height="96" rx="14" fill="#fff"/>`}<path d="${BASE}" fill="#fff" stroke="#fff" stroke-width="2.4"/></mask>
    <clipPath id="${id}b" clipPathUnits="objectBoundingBox"><path d="${BIN}" transform="scale(.01 .0071429)"/></clipPath></defs>
    <g mask="url(#${id}m)"><rect x="-20" y="-30" width="140" height="200" fill="url(#${id}c)"/><g class="facets" data-fo="${fo.join(',')}">${SHARDS.map((p, k) => `<path class="fc" data-k="${k}" d="${p}" fill="${fo[k % fo.length]}" opacity=".5"/>`).join('')}</g>${SHARDS.map((p, k) => k % 4 === 1 ? `<path d="${p}" fill="#0b1020" opacity="${k % 8 === 1 ? .22 : .12}"/>` : '').join('')}${SHARDS.map((p, k) => k % 3 ? '' : `<path class="hl" data-k="${k}" d="${p}" fill="#fff" opacity=".1"/>`).join('')}${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<path class="sp" data-i="${i}" d="M0 -3.6C.4 -.4 .4 -.4 3.6 0C.4 .4 .4 .4 0 3.6C-.4 .4 -.4 .4 -3.6 0C-.4 -.4 -.4 -.4 0 -3.6Z" fill="#fff" opacity="0" style="filter:drop-shadow(0 0 1.2px #fff) drop-shadow(0 0 2.5px #ffffffaa)"/>`).join('')}</g>
    ${d.art_url ? `<image class="silart" href="${esc(d.art_url)}" x="-6" y="-26" width="112" height="124" preserveAspectRatio="xMidYMax meet"/>` : `<rect x="10" y="12" width="80" height="72" rx="9" fill="${rc}"/>`}
    <path d="${BIN}" fill="none" stroke="#ffffffaa" stroke-width=".7"/></svg>` : '';
  const num = String(d.num).padStart(3, '0') + '/060';
  return `<button class="tile ${d.rarity} ${locked ? 'locked' : ''}${sil ? ' sil' : ''}" style="--rc:${locked ? 'var(--surf)' : rc}" data-id="${d.id}" aria-label="${locked ? 'Wild Card ' + num + ', ' + d.realm + ', not found yet' : esc(d.name) + ', ' + d.rarity + ', ' + num}">${sil ? silSvg : svg}
    ${!locked && !d.art_url ? `<span class="ph">${esc(d.name[0])}</span>` : locked ? '<span class="ph">?</span>' : ''}
    ${!locked && RANK[d.rarity] >= 2 && !sil ? '<div class="glint"></div>' : ''}
    ${!locked && d.rarity === 'Holo' && !sil ? `<div class="foilfx" style="clip-path:url(#${id}o);-webkit-clip-path:url(#${id}o)"></div>` : ''}
    <div class="bands" style="clip-path:url(#${id}b);-webkit-clip-path:url(#${id}b)"><div class="hd" style="--rc:${locked ? 'var(--surf)' : rc}">${ico(RICON[d.realm])}<span>${d.realm.toUpperCase()}</span></div>
    ${!locked && mine[d.id] > 1 && !opts.reveal ? `<span class="cp">×${mine[d.id]}</span>` : ''}
    <div class="pl"><b style="--nf:${nameFit(locked ? '???' : d.name, d.rarity)}">${locked ? '???' : esc(d.name)}</b>${!locked && d.sci ? `<i style="--sl:${Math.max(14, d.sci.length)}">${esc(d.sci)}</i>` : ''}<span class="ft">${ico(RARICON[d.rarity], true)}${locked ? '' : `<em class="rw">${d.rarity.toUpperCase()} ·</em>`}${num}</span></div></div>
    ${d.wonder && !locked ? `<span class="wd" title="Wonder">${ico('<circle cx="9" cy="9" r="3.6"/><path d="M9 1v3M9 14v3M1 9h3M14 9h3M3.3 3.3l2.1 2.1M12.6 12.6l2.1 2.1M3.3 14.7l2.1-2.1M12.6 5.4l2.1-2.1"/>')}</span>` : ''}</button>`;
}

/* ---------- holo foil: slow idle shimmer, faster and tilt-shifted when the device moves ---------- */
const holo = { phase: 0, speed: 0, tilt: 0, last: null, t: performance.now(), asked: false };
function onTilt(e) {
  if (e.beta == null) return; const g = e.gamma || 0, b = e.beta || 0;
  if (holo.last) holo.speed = Math.min(1, holo.speed + (Math.abs(g - holo.last[0]) + Math.abs(b - holo.last[1])) * 0.015);
  holo.last = [g, b]; holo.tilt = g * 1.2 + b * 0.4;
}
window.addEventListener('deviceorientation', onTilt);
function askMotion() { // iPhone needs a tap before it shares motion
  if (holo.asked || typeof DeviceOrientationEvent === 'undefined' || typeof DeviceOrientationEvent.requestPermission !== 'function') return;
  holo.asked = true; DeviceOrientationEvent.requestPermission().catch(() => {});
}
document.addEventListener('click', e => { if (e.target.closest('.tile.Holo, .reveal .c')) askMotion(); });
/* Only tiles on screen are animated, the shimmer variable lives on each foil (not the whole page), and time pauses cleanly while held */
const onScreen = t => { const r = t.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
holo.T = 0; holo.seen = 0; holo.vis = []; holo.moved = 0;
addEventListener('scroll', () => { holo.moved = performance.now(); }, { passive: true, capture: true });
/* It sleeps unless a shiny card is on screen: asking for frames all the time kept the whole phone awake on every screen. 30 a second is plenty for a slow shimmer, and it waits while you scroll so the scroll stays smooth */
(function holoLoop() {
  const now = performance.now(), rest = RM || holo.hold || document.hidden;
  if (!rest && holo.vis.length && (now - holo.t < 30 || now - holo.moved < 110)) return requestAnimationFrame(holoLoop);
  const dt = Math.max(0, Math.min(64, now - holo.t)); holo.t = now;
  if (rest) holo.vis = []; else if (now - holo.seen > 240 || !holo.vis.length) { holo.seen = now; holo.vis = [...document.querySelectorAll('.tile.Holo:not(.locked), .tile.Rare:not(.locked), .tile.Legendary:not(.locked)')].filter(onScreen); }
  const vis = holo.vis;
  if (vis.length) {
    holo.T += dt; const T = holo.T;
    holo.phase = (holo.phase + dt * (0.012 + holo.speed * 0.25)) % 600; holo.speed *= 0.94;
    const p = holo.phase + holo.tilt, hv = (p % 300) + '%';
    vis.forEach(t => {
      t.querySelectorAll('.foilfx').forEach(f => f.style.setProperty('--holo', hv));
      t.querySelectorAll('linearGradient.holoG').forEach(g => g.setAttribute('gradientTransform', `translate(${(p * 0.6) % 120} ${(p * 0.35) % 120})`));
      t.querySelectorAll('linearGradient.metalG').forEach(g => { const v = (T * 0.02 * g.dataset.sp) % 200; g.setAttribute('gradientTransform', `translate(${v} ${v * 1.4})`); });
      t.querySelectorAll('pattern.holoP').forEach(g => g.setAttribute('patternTransform', `translate(${(p * 0.05) % 12} ${(p * 0.03) % 12})`));
      if (!t.classList.contains('sil')) return;
      t.querySelectorAll('.facets').forEach(g => { const fo = g.dataset.fo.split(',').map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16))); g.querySelectorAll('.fc').forEach(e => { const k = +e.dataset.k, x = (((T * 0.00006 + k / 12) % 1) + 1) % 1 * fo.length, i = Math.floor(x) % fo.length, f = x - Math.floor(x), A = fo[i], B = fo[(i + 1) % fo.length], q = f * f * (3 - 2 * f); e.setAttribute('fill', `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * q)).join(',')})`); e.setAttribute('opacity', (0.58 + 0.14 * Math.sin(T * 0.0007 + k * 2.1)).toFixed(2)); }); });
      t.querySelectorAll('.hl').forEach(e => { const k = +e.dataset.k, v = Math.sin(T * 0.0011 + k * 1.7); e.setAttribute('opacity', (0.06 + 0.55 * Math.pow(Math.max(0, v), 6)).toFixed(2)); });
      t.querySelectorAll('.sp').forEach(e => { const i = +e.dataset.i, c = T / 2400 + i * 0.29, n = Math.floor(c), f = c - n, h = Math.sin((n * 12.9898 + i * 78.233) * 43758.5453), x = (h - Math.floor(h)) * 92 + 4, h2 = Math.sin((n * 39.346 + i * 11.135) * 24634.6345), y = (h2 - Math.floor(h2)) * 130 - 4, a = f < 0.3 ? Math.sin(Math.PI * f / 0.3) : 0; e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.35 + 0.65 * a).toFixed(2)}) rotate(${(f * 90).toFixed(0)})`); e.setAttribute('opacity', (a * 0.9).toFixed(2)); });
    });
  }
  if (vis.length) requestAnimationFrame(holoLoop); else setTimeout(holoLoop, 280);
})();

/* ---------- auth ---------- */
let mode = 'up';
function setMode(m) {
  mode = m; $('authTitle').textContent = m === 'up' ? 'Start roaming' : 'Welcome back';
  $('authLead').textContent = m === 'up' ? 'Create your Escapaid account to get access to your Roamer card, stamps, Wild Cards, rewards and more through our monthly Escapaid activities.' : 'Sign in to your Escapaid account.';
  $('authGo').textContent = m === 'up' ? 'Create account' : 'Sign in'; $('authSwap').textContent = m === 'up' ? 'Already have an account? Sign in' : 'New here? Create an account';
  $('aPass').autocomplete = m === 'up' ? 'new-password' : 'current-password'; $('passHint').hidden = m !== 'up'; $('authForgot').hidden = m === 'up'; $('authErr').className = 'err'; $('authErr').textContent = '';
}
$('authSwap').onclick = () => setMode(mode === 'up' ? 'in' : 'up');
$('authForgot').onclick = () => { $('authErr').className = 'err'; sendReset($('aEmail').value.trim(), $('authErr')); };
$('authForm').addEventListener('submit', async e => {
  e.preventDefault(); const email = $('aEmail').value.trim(), password = $('aPass').value;
  if (!/^\S+@\S+\.\S+$/.test(email)) return $('authErr').textContent = 'Enter a valid email.';
  if (password.length < 8) return $('authErr').textContent = 'Use at least 8 characters for your password.';
  $('authGo').disabled = true; $('authErr').textContent = '';
  try {
    const r = mode === 'up' ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: HOME() } }) : await sb.auth.signInWithPassword({ email, password });
    if (r.error) { if (/not confirmed/i.test(r.error.message)) return confirmScreen(email); throw r.error; }
    if (!r.data.session) return confirmScreen(email);
    await boot();
  } catch (err) { $('authErr').textContent = friendly(err); } finally { $('authGo').disabled = false; }
});

/* ---------- create profile ---------- */
$('oDob').addEventListener('change', () => { const v = $('oDob').value; $('guard').hidden = !(v && age(v) >= 13 && age(v) < 18); });
$('oName').addEventListener('input', () => { if (!$('oHandle').dataset.touched) $('oHandle').value = $('oName').value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20); });
$('oHandle').addEventListener('input', () => { $('oHandle').dataset.touched = 1; $('oHandle').value = $('oHandle').value.toLowerCase().replace(/[^a-z0-9_]/g, ''); });
/* the profile form keeps what's been typed if the app reloads mid-way */
{ const F = ['oName', 'oHandle', 'oDob', 'oGName', 'oGEmail'], d = (() => { try { return JSON.parse(sessionStorage.getItem('ob_form') || 'null'); } catch (e) { return null; } })();
  if (d) F.forEach(id => { if (d[id] && $(id)) $(id).value = d[id]; }); if (d && d.oHandle) $('oHandle').dataset.touched = 1; if (d && d.oDob) $('oDob').dispatchEvent(new Event('change'));
  $('obForm').addEventListener('input', () => { try { sessionStorage.setItem('ob_form', JSON.stringify(Object.fromEntries(F.map(id => [id, $(id) ? $(id).value : ''])))); } catch (e) {} }); }
$('obOut').onclick = () => signOutNow();
$('obForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('obErr'); err.textContent = '';
  const name = $('oName').value.trim(), handle = $('oHandle').value.trim(), dob = $('oDob').value;
  if (name.length < 2) return err.textContent = 'Add your display name.';
  if (!/^[a-z0-9_]{3,20}$/.test(handle)) return err.textContent = 'Usernames need 3 to 20 letters, numbers or _.';
  if (!dob) return err.textContent = 'Add your date of birth.';
  const a = age(dob); if (a < 0 || a > 110) return err.textContent = 'Check your date of birth.';
  if (a < 13) return err.textContent = 'Sorry, you need to be 13 or older for an account. You can still join Escapaid activities with a parent or guardian under their booking.';
  const minor = a < 18; const row = { id: user.id, display_name: name, handle, dob, visibility: minor ? 'private' : 'public', theme: getTheme() };
  const md = user.user_metadata || {}, lp = obPicksSaved() || {}, extra = { interests: md.ob_interests || lp.interests || null, pace: md.ob_pace || lp.pace || null, onboarded_at: new Date().toISOString() };
  if (minor) {
    const gn = $('oGName').value.trim(), ge = $('oGEmail').value.trim();
    if (!gn || !/^\S+@\S+\.\S+$/.test(ge) || !$('oGOk').checked) return err.textContent = 'Add your parent or guardian\'s name and email, and tick their consent.';
    row.guardian_name = gn; row.guardian_email = ge;
  }
  if (!$('oTerms').checked) return err.textContent = 'Tick to agree to the privacy notice and community rules.';
  $('obGo').disabled = true;
  /* make sure the saved sign-in is still live and belongs to this person before writing; an expired or missing
     session sends the insert without a user and the database refuses it (row-level security) */
  const live = async force => { let { data: { session: s } } = await sb.auth.getSession();
    if (force || !s || (s.expires_at && s.expires_at * 1000 < Date.now() + 60000)) { const r = await sb.auth.refreshSession(); s = r.data ? r.data.session : null; }
    if (s) { user = s.user; row.id = user.id; } return s; };
  if (!await live(false)) { $('obGo').disabled = false; return err.textContent = 'Your sign-in timed out. Tap Sign out, sign back in, and your details will still be here.'; }
  let ins = { ...row, ...extra }, { error } = await sb.from('profiles').insert(ins);
  if (error && (error.code === '42501' || /row-level security/i.test(error.message || '')) && await live(true)) ({ error } = await sb.from('profiles').insert({ ...row, ...extra }));
  /* the welcome fields may not exist in the database yet: retry without them */
  if (error && /interests|pace|onboarded_at|schema cache|column/i.test(error.message || '') && error.code !== '23505') ({ error } = await sb.from('profiles').insert(row));
  $('obGo').disabled = false;
  if (!error) { ls.set('ob_done_' + user.id, 1); try { sessionStorage.removeItem('ob_form'); } catch (e) {} }
  if (error) return err.textContent = error.code === '23505' ? 'That username is taken. Try another.' : (error.code === '42501' || /row-level security/i.test(error.message || '')) ? 'We couldn\'t save your profile. Tap Sign out, sign back in with your email and password, then try again.' : friendly(error);
  await boot(); arrive(); setTimeout(() => toast(`Welcome in, ${name.split(' ')[0]}. Your journey's live.`), 900);
  if (!installed()) setTimeout(() => installSheet(true), 2800);
});

/* ---------- data ---------- */
async function loadDesigns() {
  const cached = store.get('designs_v1'); if (cached && cached.length === 60) { designs = cached; if (Date.now() - ls.get('designs_at', 0) < 12 * 36e5) return; }   // card texts hardly change: ask twice a day, not on every open
  const { data, error } = await sb.from('sticker_designs').select('id,num,name,sci,type,realm,rarity,wonder,credits,info,art_url').eq('active', true).order('num');
  if (!error && data) { designs = data; store.set('designs_v1', data); if (data.length === 60) ls.set('designs_at', Date.now()); }
}
async function loadMine() {
  const [inst, pk, ci, cr] = await Promise.all([
    sb.from('sticker_instances').select('id,design_id,pack_id,created_at,tradable_after,source').eq('owner_id', user.id),
    sb.from('packs').select('id,kind,source_key,contents,opened_at,created_at').eq('user_id', user.id).order('created_at'),
    sb.from('checkins').select('event_id,created_at,events(seq,name,date)').eq('user_id', user.id),
    sb.from('credit_ledger').select('delta').eq('user_id', user.id)
  ]);
  if (inst.error || pk.error || ci.error || cr.error) return;   // keep what is on screen rather than showing zeros
  mine = {}; (inst.data || []).forEach(i => mine[i.design_id] = (mine[i.design_id] || 0) + 1);
  window.__inst = inst.data || [];
  packs = pk.data || []; stamps = (ci.data || []).filter(c => c.events).sort((a, b) => a.events.seq - b.events.seq);
  credits = (cr.data || []).reduce((s, r) => s + r.delta, 0);
}
let liveAt = 0;   // when this person's own data was last fetched
async function refresh() { await loadMine(); saveSnap(); renderAll(); }

/* ---------- views ---------- */
let socStale = true;
function setView(v) {
  const SUB = { pass: 'trail', trail: 'trail', album: 'cards', cards: 'cards', packs: 'packs', map: 'map' };
  if (SUB[v]) { sub = SUB[v]; v = 'roam'; }
  if (window.EscSound && EscSound.playing()) EscSound.sea(false);   // leaving the map leaves its world
  if (v === 'me' && meSub && typeof meGo === 'function') meGo('', true);
  view = v;
  document.querySelectorAll('.tabbar button').forEach(b => { if (b.dataset.v === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('.view').forEach(x => x.hidden = x.id !== 'v-' + v);
  if (v === 'roam') setSub(sub);
  if (v === 'social' && socStale) renderSocial();   // Socials (its ad, art and four requests) loads when it's opened, not at every start
  if (v === 'staff') renderStaff(); if (v === 'cal') { renderCal(true); calSeen(); } if (v === 'hof') renderHof(); window.scrollTo(0, 0);
  document.body.classList.toggle('hofmode', v === 'hof'); if (typeof renderAnn === 'function' && annAll.length) renderAnn();
  document.querySelector('.wordmark').textContent = v === 'hof' ? 'HOF CLUB' : 'ESCAPAID';
}
function setSub(s) {
  sub = s; const map = { trail: 'v-pass', cards: 'v-album', packs: 'v-packs', map: 'v-map', shelf: 'v-shelf' }; if (s === 'shelf' && !bookOpen()) s = sub = 'trail';
  document.querySelectorAll('#roamSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.sub === s)); pill();
  Object.entries(map).forEach(([k, id]) => $(id).hidden = k !== s);
  if (s === 'map') initMap(); if (s === 'shelf') openShelf();
}
/* the pill behind the open tab. It's measured, so the words can be any length and any language */
const segEl = $('roamSeg'); let pillUp = false; function pill() { const b = segEl.querySelector('[aria-selected=true]'); if (!b || !b.offsetWidth) return; segEl.style.setProperty('--px', b.offsetLeft + 'px'); segEl.style.setProperty('--pw', b.offsetWidth + 'px'); if (!pillUp) { pillUp = true; segEl.classList.add('seg-pl'); setTimeout(() => segEl.classList.add('seg-go'), 60); } }
if ('ResizeObserver' in window) new ResizeObserver(() => { segEl.classList.remove('seg-go'); pill(); requestAnimationFrame(() => segEl.classList.add('seg-go')); }).observe(segEl); if (document.fonts) document.fonts.ready.then(pill);
{ const g = document.createElement('i'); g.style.cssText = 'display:block;height:1px;margin-bottom:-1px;pointer-events:none'; segEl.before(g); const stick = () => { if (view !== 'roam') return; segEl.classList.toggle('seg-st', g.getBoundingClientRect().top < parseFloat(getComputedStyle(segEl).top) - 1); }; addEventListener('scroll', stick, { passive: true }); }
/* the shelf (roambook/shelf.js) lives in its own tab. o: what to do once it's there. When a book is closing behind the page it has to be there at once, so nothing waits if it's already loaded */
function openShelf(o) { const e = $('v-shelf'); $('shelfTab').hidden = false; if (window.EscRoambook && EscRoambook.ready) return EscRoambook.mount(e, o); if (!e.firstChild) e.innerHTML = `<div class="sh-w">${escLoad('Getting your shelf')}</div>`;
  bookLib().then(() => { if (!EscRoambook.on()) throw 0; return EscRoambook.mount(e, o); }).catch(() => { e.innerHTML = '<div class="panel"><p style="margin:0 0 12px">Your shelf needs a connection the first time.</p><button class="btn" id="shAgain">Try again</button></div>'; $('shAgain').onclick = () => { e.innerHTML = ''; openShelf(o); }; }); }
const goShelf = o => { if (view !== 'roam') setView('roam'); if (sub !== 'shelf') setSub('shelf'); openShelf(o); shelfTop(true); };
/* the shelf fills the screen: the tabs go up under the header, and it's right there */
const shelfTop = now => { const seg = $('roamSeg'), t = seg.previousElementSibling.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(seg).top) + 3; scrollTo({ top: Math.max(0, t), behavior: now || RM ? 'auto' : 'smooth' }); };
$('roamSeg').addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (!b) return; setSub(b.dataset.sub); if (b.dataset.sub === 'shelf') shelfTop(); else window.scrollTo(0, 0); });
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b || b.dataset.v === view) return;
  const into = b.dataset.v === 'hof', out = view === 'hof';
  if ((into || out) && !RM) { const w = $('hofwipe'); w.className = 'hofwipe ' + (into ? 'in' : 'out'); w.hidden = false;
    setTimeout(() => setView(b.dataset.v), into ? 1100 : 420); setTimeout(() => { w.hidden = true; }, into ? 2400 : 900); }
  else setView(b.dataset.v); });

function renderAll() {
  const uniq = Object.keys(mine).length, unopened = packs.filter(p => !p.opened_at).length;
  $('hello').textContent = '@' + profile.handle; $('credits').textContent = credits + ' credits'; $('credits').onclick = openWallet; $('packDot').hidden = !unopened; $('packDot2').hidden = !unopened;
  renderRoamHd(uniq); renderPass(uniq); renderAlbum(uniq); renderPacks(); renderMe(); socStale = true; if (view === 'social') renderSocial(); if (view === 'cal') renderCal(); if (view === 'roam' && sub === 'map') drawPins && drawPins();
}
function avatarHTML(cls = 'av') { return okImg(profile.avatar_url) ? `<img class="${cls}" src="${esc(profile.avatar_url)}" alt="">` : `<div class="${cls}">${esc((profile.display_name[0] || '?').toUpperCase())}</div>`; }

function renderPass(uniq) {
  let finaleAnim = false; try { const six = stamps.find(s => s.events.seq === 6); if (six && localStorage.getItem('finaleSeen') !== '1' && TrailCard.finaleOpen(stamps)) { finaleAnim = true; localStorage.setItem('finaleSeen', '1'); } } catch (e) {}
  let fresh = 0; try { const seen = +localStorage.getItem('stampsSeen') || 0; if (stamps.length > seen) fresh = Math.max(...stamps.map(s => s.events.seq)); localStorage.setItem('stampsSeen', stamps.length); } catch (e) {}
  const slots = []; for (let i = 1; i <= 6; i++) { const s = stamps.find(x => x.events.seq === i); slots.push(s ? `<div class="slot on"><div>${esc(s.events.name.split('·').pop().trim().toUpperCase())}<small>${new Date(s.events.date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></div></div>` : `<div class="slot">${i}</div>`); }
  const unopened = packs.filter(p => !p.opened_at).length;
  $('v-pass').innerHTML = `
  ${unopened ? `<div class="panel row sp"><div><h3>${unopened} pack${unopened > 1 ? 's' : ''} waiting</h3><span class="muted">Open them to fill your album.</span></div><button class="btn go" data-go="packs">Open</button></div>` : ''}
  <div id="rwTrail">${reward('panel')}</div>
  <div class="panel"><div class="row sp"><h3>Season collection</h3><b>${uniq} / ${TARGET}</b></div><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${TARGET}" aria-valuenow="${uniq}"><i style="width:${Math.min(100, uniq / TARGET * 100)}%"></i></div>
    <p class="hint">Reach 30 different Wild Cards to complete Season&nbsp;1. Showing up gets you close. Winning games at the hikes gets you there.</p></div>
  <div class="panel"><div class="row sp"><h3>Trail Card</h3><span class="muted" style="font-size:14px">${stamps.length} / 6</span></div><p class="hint" style="margin:0 0 14px">A stamp for every Born to Roam hike, scanned on the day. Tap the card to flip it.</p><div id="tcBox">${TrailCard.html(profile.display_name, stamps, fresh, finaleAnim)}</div></div>`;
  TrailCard.mount($('tcBox'));
  if (fresh || finaleAnim) setTimeout(() => { const c = document.querySelector('.tc'); if (c) c.classList.add('flipped'); }, 700);
  $('v-pass').querySelectorAll('[data-go]').forEach(b => b.onclick = () => setView(b.dataset.go));
}

function renderRoamHd(uniq) {
  const bk = bookOpen(); if ($('shelfTab').hidden === bk) { $('shelfTab').hidden = !bk; pill(); } $('roamHd').innerHTML = installBanner() + `<div class="roamhd${bk ? ' rb' : ''}">${bk ? '<div class="rb-at" id="rbRoam"></div>' : ''}<div><span class="kick">Escapaid presents</span><h2>Born to <em>Roam</em></h2><span class="muted">Season 1 · Trails, people, places</span></div>
    <div class="roamstats"><span><b>${stamps.length}</b>/6 stamps</span><span><b>${uniq}</b>/30 Wild Cards</span></div></div>
    <button class="me-lb bk-cta" id="roamBook"><span class="me-lb-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg></span><span><b>Book a hike</b><em><span class="nb">Pick a hike, see your price,</span> <span class="nb">pay and you're in</span></em></span><i>›</i></button>`;
  $('roamBook').onclick = () => openBooking();
  if (bk) bookLib().then(() => { const e = $('rbRoam'); if (e && EscRoambook.on()) EscRoambook.small(e, 86, 'roam'); }, () => {});
}
/* The Active Weekend: the first thing on the Calendar. What's on this weekend, yours first, ready to send to a friend. */
/* our own hikes: the lowest price anybody pays, since members pay less than everyone else */
const ourPrice = e => { if (e.paid === false) return 'Free'; const p = [e.price_public, e.price_member].filter(x => x != null && x !== '').map(Number); if (!p.length) return ''; const a = Math.min(...p), b = Math.max(...p); return b ? (a < b ? 'From ' : '') + 'TT$' + a : 'Free'; };
const ourClose = e => e.closes_at ? new Date(e.closes_at).toLocaleDateString('en-CA', { timeZone: 'America/Port_of_Spain' }) : '';
function wkItems() { const cat = { race: 'run', challenge: 'fitness' };
  return [...calEvents.map(e => ({ k: 'esc', id: e.id, title: e.name, date: e.date, starts: e.starts, place: e.place, cat: cat[e.kind] || e.kind, price: ourPrice(e), closes: ourClose(e), shut: !!e.closes_at && Date.parse(e.closes_at) <= Date.now() })),
    ...calList.filter(l => l.status !== 'draft').map(l => ({ k: 'out', id: l.id, title: l.title, date: l.date, end: l.end_date, starts: l.starts, place: l.venue, area: l.area, cat: l.category, price: l.price, by: l.organiser, tags: l.tags || [], region: l.region, closes: l.closes_on, note: l.note, auto: l.auto, off: l.status === 'cancelled', checked: l.checked_at ? l.checked_at.slice(0, 10) : null }))].filter(i => i.date); }
let wkTab = '', wkFl = '', wkAll = false, wkAt = 0, wkSeen = false;   // tab: end (weekend), week, mine
function weekendHTML() {
  const W = window.EscWeekend; if (!W || !ctl.weekend_panel) return ''; const td = ttToday(), all = wkItems(), s = W.split(all, td), w7 = W.split(all, td, [td, W.add(td, 6)]), mineL = [...s.now, ...s.next, ...all.filter(i => i.off && i.date > s.to)].filter(i => i.k === 'out' && saves[i.id]);
  if (!s.now.length && !s.next.length && !w7.now.length) return '';
  let tab = wkTab || ls.get('wk_tab', '') || (s.now.length || !w7.now.length ? 'end' : 'week'); if (tab === 'mine' && !mineL.length) tab = 'end'; const cur = tab === 'week' ? w7 : s;
  const mineI = profile.interests || [], liked = i => W.ints(i).some(x => mineI.includes(x)), fit = i => i.k === 'esc' || liked(i), pool = cur.now;
  const area = pool.some(i => i.region === ls.get('wk_area', '')) ? ls.get('wk_area', '') : '', fls = Object.keys(W.FILTERS).filter(k => { const n = pool.filter(W.FILTERS[k][1]).length; return n && n < pool.length; }); if (!fls.includes(wkFl)) wkFl = '';
  const kindOf = i => i.cat === 'race' ? 'run' : i.cat === 'challenge' ? 'fitness' : EscCal.CATS[i.cat] ? i.cat : 'other', kinds = Object.keys(EscCal.CATS).filter(k => pool.some(i => kindOf(i) === k)), kind = kinds.length > 1 && kinds.includes(ls.get('wk_kind', '')) ? ls.get('wk_kind', '') : '';
  const ok = i => (!kind || kindOf(i) === kind) && (!area || i.region === area || (i.k === 'esc' && !i.region)) && (!wkFl || W.FILTERS[wkFl][1](i)), narrowed = area || wkFl || kind;
  const now = cur.now.filter(ok).sort((a, b) => (a.off ? 1 : 0) - (b.off ? 1 : 0)), shown = wkAll ? now : now.slice(0, 5), nextUp = !now.length && !narrowed ? cur.next[0] : null;   // early to late, five at most until they ask for more
  const tag = !now.every(fit);   // when everything suits them, the label says nothing
  /* the one label on an event, whatever matters most first. The save button already shows what's saved, so the label doesn't repeat it */
  const chip = i => { if (i.off) return ''; const s1 = W.sign(i, td); if (s1 === 'full' || s1 === 'closed') return `<em class="wk-c no">${W.SIGNS[s1]}</em>`; if (i.k === 'esc') return '<em class="wk-c esc">Escapaid</em>'; if (i.closes && i.closes >= td && i.closes <= W.add(td, 5)) return `<em class="wk-c${i.closes === td ? ' hot' : ''}">Closes ${i.closes === td ? 'today' : W.day(i.closes, { weekday: 'short' })}</em>`; return tag && liked(i) ? '<em class="wk-c">For you</em>' : ''; };
  /* under the name: when and where, then what it costs and how long there is to sign up */
  const fact = i => { const f = i.off ? [] : W.facts(i, td); return f.length ? `<small class="wk-fx">${f.map(x => `<span class="nb">${esc(x)}</span>`).join(' · ')}</small>` : ''; };
  const row = (i, more = '') => `<button class="wk-r${i.off ? ' cx' : ''}" data-wd="${i.date}" data-wi="${i.k === 'out' ? i.id : ''}"><span class="wk-d"><small>${W.day(i.date, { weekday: 'short' })}</small><b>${+i.date.slice(8)}</b></span><span class="wk-t"><b>${esc(W.title(i))}</b><small>${i.off ? 'Cancelled by the organiser' : esc(W.line(i))}</small>${fact(i)}${crewGo[i.id] && !i.off ? `<small class="wk-crew">${esc(crewLine(i.id))}</small>` : ''}${more}</span>${chip(i)}</button>`;
  const ask = ctl.did_you_go ? Object.entries(saves).filter(([, x]) => x.went === null && x.date && x.date < td && x.date >= W.add(td, -9)).sort((a, b) => b[1].date.localeCompare(a[1].date))[0] : null, out = ctl.did_you_go ? weeksOut() : 0;
  const name = tab === 'week' ? 'This week' : ctl.t_panel || 'This weekend', tabs = `<div class="wk-tabs" role="group" aria-label="Show">${[['end', 'Weekend'], ['week', 'This week'], ...(mineL.length ? [['mine', `Your plans<b>${mineL.length}</b>`]] : [])].map(([k, t]) => `<button data-wk="${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div>`;
  const asked = ask ? `<div class="wk-ask" data-went="${ask[0]}"><span>Did you make it to <b>${esc(ask[1].title)}</b>?</span><div><button class="btn sm go" data-w="1">Yes</button><button class="btn sm" data-w="0">Not this time</button></div></div>` : '';
  if (tab === 'mine') return `<section class="wk" aria-label="Your plans"><div class="wk-h"><div><small>The Active Weekend</small><h3>Your plans</h3></div>${out > 1 ? `<span>Out ${out} weekends in a row</span>` : ''}</div>${tabs}${asked}
    ${mineL.map(i => row(i, `${saves[i.id].note ? `<small class="wk-note">${esc(saves[i.id].note)}</small>` : ''}`)).join('')}
    <p class="wk-f">Tap one to change your note or take it off the list. Signing up is still on the organiser's page.</p></section>`;
  /* the posters: one moving picture for each event, the same scenes as the day cards. Swipe sideways; the last tile helps them choose. Nothing plays by itself except the quiet background. */
  const deck = now.length ? now.slice(0, 6) : narrowed ? [] : cur.next.slice(0, 3), seenK = {};
  const poster = i => { const k = EscScenes.kind(i), v = seenK[k] = (seenK[k] ?? -1) + 1, flip = v % 2 === 1, crew = crewGo[i.id] && !i.off ? crewLine(i.id) : ''; return `<article class="wk-p${i.off ? ' cx' : ''} l-${EscScenes.light(i.starts, k)}"><button class="wk-r" data-wd="${i.date}" data-wi="${i.k === 'out' ? i.id : ''}" aria-label="${esc(W.title(i))}, ${W.day(i.date)}, ${esc(W.line(i))}"><span class="wk-a">${EscScenes.html(k, { starts: i.starts, flip, v })}</span><span class="wk-dt"><small>${W.day(i.date, { weekday: 'short' })}</small><b>${+i.date.slice(8)}</b></span>${i.off ? '<em class="wk-c">Cancelled</em>' : chip(i)}<span class="wk-x"><b${W.title(i).length > 24 ? ' class="lg"' : ''}>${esc(W.title(i))}</b><small>${esc(W.line(i))}</small>${fact(i)}${crew ? `<small class="wk-crew">${esc(crew)}</small>` : ''}</span></button>${i.k === 'out' && !i.off ? `<button class="wk-sv" data-ws="${i.id}" aria-pressed="${!!saves[i.id]}" aria-label="${saves[i.id] ? 'Saved' : 'Save'} ${esc(W.title(i))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11v16L12 15.8 6.5 20z"/></svg></button>` : ''}</article>`; };
  /* can't decide? Two buttons made as a pair, under the events: the compass for a quick fix (spin.js), or pick the details yourself (pick.js) */
  const spin = `<div class="spx" role="group" aria-labelledby="spxH"><h4 id="spxH">Can't decide?</h4><div><button class="spn" id="wkSpin"><i class="spx-g" aria-hidden="true"></i><span class="spn-d" aria-hidden="true">${window.EscSpin ? EscSpin.art() : ''}</span><span class="spx-t"><b>Quick fix</b><small>Tap to spin</small></span></button><button id="wkPick"><span class="spx-i" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><path d="M13 17h22M13 24h22M13 31h22"/><g><circle cx="29" cy="17" r="3.600"/><circle cx="18.500" cy="24" r="3.600"/><circle cx="26" cy="31" r="3.600"/></g></svg></span><span class="spx-t"><b>Get specific</b><small>Mood, day, cost</small></span></button></div></div>`;
  /* the block ends in a stub you tear off and hand to somebody: the events on screen as little cards, on their way out with the plane */
  const fan = deck.filter(i => !i.off).slice(0, 3), send = fan.length ? `<button class="wk-st" id="wkShare"><span class="wk-fan n${fan.length}" aria-hidden="true">${fan.map(i => { const k = EscScenes.kind(i); return `<img src="art/t/${k}-${EscScenes.light(i.starts, k)}.webp" alt="" width="42" height="54">`; }).join('')}</span><span class="wk-sx"><b>Send to a friend</b><small>${tab === 'week' ? 'This week' : 'This weekend'} in one message</small></span><span class="wk-pl" aria-hidden="true"><svg viewBox="0 0 92 60"><path class="tr" d="M4 47c17 9 37 6 38-8 1-11-14-12-14-2 0 13 24 11 35-6"/></svg><svg class="wk-pb" viewBox="0 0 92 60"><g class="pl"><path d="M88 5L58 19.500l9.500 4.300z"/><path class="w2" d="M88 5L67.500 23.800l5.600 9.700z"/><path class="w3" d="M67.500 23.800l.3 8.700 5.300-3.200"/></g></svg></span></button>` : '';
  const ck = W.lastChecked(now), areas = W.AREAS.filter(a => pool.some(i => i.region === a));
  const bar = pool.length > 5 && fls.length + (areas.length > 1) + (kinds.length > 1) > 1 ? `<div class="wk-fl">${kinds.length > 1 ? `<select id="wkKind" aria-label="Type"><option value="">Anything</option>${kinds.map(k => `<option value="${k}" ${k === kind ? 'selected' : ''}>${EscCal.CATS[k][0]}</option>`).join('')}</select>` : ''}${areas.length > 1 ? `<select id="wkArea" aria-label="Area"><option value="">Anywhere</option>${areas.map(a => `<option ${a === area ? 'selected' : ''}>${a}</option>`).join('')}</select>` : ''}${fls.map(k => `<button data-wf="${k}" aria-pressed="${wkFl === k}">${W.FILTERS[k][0]}</button>`).join('')}</div>` : '';
  return `<section class="wk wk2" aria-label="${esc(name)}"><div class="wk-h"><div><h3>${esc(name)}</h3><span>${W.span(cur.from, cur.to).replace(/([A-Z][a-z]{2})[a-z]+$/, '$1')}</span></div></div>${tabs}${asked}${bar}
    ${now.length ? '' : `<p class="wk-n">${narrowed ? 'Nothing like that here.' : `Nothing listed for ${tab === 'week' ? 'this week' : 'this weekend'} yet.`}${nextUp ? ' Coming up next:' : ''}</p>`}${deck.length ? `<div class="wk-dk${deck.length === 1 ? ' one' : ''}${wkSeen ? '' : ' in'}" id="wkDk">${deck.map(poster).join('')}</div>` : ''}${now.length > 6 ? (wkAll ? now.slice(6).map(i => row(i)).join('') : `<button class="wk-all" id="wkAll">See all ${now.length}</button>`) : ''}
    ${spin}<p class="wk-f">${ck ? `Outside events were last checked on ${W.said(ck)}. ` : ''}Organisers can change things, so look at their page before you go.</p>${send}</section>`; }
function wireWeekend(box) {
  box.querySelectorAll('.wk-r').forEach(b => b.onclick = () => openOn(b.dataset.wd, b.dataset.wi || null));
  if ($('wkKind')) $('wkKind').onchange = e => { ls.set('wk_kind', e.target.value); renderCal(false); };
  if ($('wkArea')) $('wkArea').onchange = e => { ls.set('wk_area', e.target.value); renderCal(false); };
  box.querySelectorAll('[data-wf]').forEach(b => b.onclick = () => { wkFl = wkFl === b.dataset.wf ? '' : b.dataset.wf; renderCal(false); });
  box.querySelectorAll('[data-went] [data-w]').forEach(b => b.onclick = async () => { const id = b.closest('[data-went]').dataset.went, yes = b.dataset.w === '1'; b.disabled = true; const { error } = await sb.rpc('plan_went', { p_id: id, p_went: yes }); if (error) { b.disabled = false; return toast(friendly(error)); }
    saves[id].went = yes; saveSnap(); const n = weeksOut(); toast(yes ? n > 1 ? `Nice. That's ${n} weekends out in a row.` : 'Nice. Glad you got out there.' : 'No stress. There\'s always another one.'); renderCal(false); });
  box.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { wkTab = b.dataset.wk; wkAll = false; wkFl = ''; if (wkTab !== 'mine') ls.set('wk_tab', wkTab); renderCal(false); });
  if ($('wkAll')) $('wkAll').onclick = () => { wkAll = true; renderCal(false); };
  if ($('wkPick')) $('wkPick').onclick = openPick;
  /* the floating sound button steps aside while the two buttons are under it */
  const hb = $('hSnd'), sx = document.querySelector('.spx>div'); if (openSpin.eye) openSpin.eye.disconnect(); if (hb && sx && 'IntersectionObserver' in window) { openSpin.eye = new IntersectionObserver(L => hb.classList.toggle('duck', L[L.length - 1].isIntersecting), { rootMargin: `-${Math.max(0, innerHeight - 146)}px 0px -76px 0px` }); openSpin.eye.observe(sx); } else if (hb) hb.classList.remove('duck');
  const sp = $('wkSpin'); if (sp) { sp.onclick = () => openSpin(sp); if (!sp.querySelector('svg')) loadLib('spin.js?v=1', () => window.EscSpin).then(() => { sp.querySelector('.spn-d').innerHTML = EscSpin.art(); }, () => {}); if (!openSpin.seen && !RM && 'IntersectionObserver' in window) { const io = new IntersectionObserver(L => { if (view !== 'cal' || !L.some(x => x.isIntersecting)) return; io.disconnect(); openSpin.seen = true; setTimeout(() => sp.classList.add('hey'), 500); sp.addEventListener('animationend', e => { if (e.animationName === 'spnD') sp.classList.remove('hey'); }); }, { threshold: .7 }); io.observe(sp); } }
  box.querySelectorAll('[data-ws]').forEach(b => b.onclick = async () => { const id = b.dataset.ws, on = !saves[id]; b.disabled = true; b.setAttribute('aria-pressed', on); const e = on ? await savePlan(id) : await dropPlan(id); b.disabled = false; if (e) { b.setAttribute('aria-pressed', !on); return toast(friendly(e)); } saveSnap(); toast(on ? 'Saved to your plans' : 'Off your plans'); if ($('wkDk')) wkAt = $('wkDk').scrollLeft; renderCal(false); });
  const dk = $('wkDk'); if (dk) { if (view === 'cal') wkSeen = true; if (wkAt) dk.scrollLeft = wkAt; wkAt = 0; if ('IntersectionObserver' in window) { const io = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle('ds-off', x.intersectionRatio < .2)), { threshold: [0, .2] }); dk.querySelectorAll('.wk-p').forEach(c => io.observe(c)); }
    }
  if ($('wkShare')) $('wkShare').onclick = async () => { const st = $('wkShare'); if (st.dataset.busy) return; st.dataset.busy = 1; const W = window.EscWeekend, td = ttToday(), wk = (wkTab || ls.get('wk_tab', '')) === 'week', text = wk ? W.share(W.split(wkItems(), td, [td, W.add(td, 6)]), 'This week') : W.share(W.split(wkItems(), td));
    st.classList.remove('back'); st.classList.add('rdy'); snd('tap'); if (!RM) await new Promise(ok => setTimeout(ok, 330)); let off = false;
    try { if (!navigator.share) throw 0; await navigator.share({ text: text + '\n' + W.url }); } catch (e) { if (e && e.name === 'AbortError') off = true; else window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + W.url), '_blank', 'noopener'); }
    sentStub(st, off); }; }
/* what the stub does after: the plane goes and it says so for a moment, or everything settles back because they changed their mind */
function sentStub(st, off) { const done = () => { st.classList.remove('rdy', 'sent'); delete st.dataset.busy; }; if (off || !st.isConnected) return done(); const b = st.querySelector('.wk-sx b'), s = st.querySelector('.wk-sx small'), was = [b.textContent, s.textContent]; st.classList.add('sent'); snd('go'); b.textContent = 'On its way'; s.textContent = 'Now see who says yes';
  setTimeout(() => { b.textContent = was[0]; s.textContent = was[1]; done(); st.classList.add('back'); setTimeout(() => st.classList.remove('back'), 800); }, 2600); }
/* Pick by mood, day or cost (pick.js) and the compass (spin.js), loaded the first time they're needed */
async function pickLib() { await loadLib('pick.js?v=2', () => window.EscPick); if (!pickLib.up) { pickLib.up = true; EscPick.init({ W: EscWeekend, esc, toast, friendly, openFull, openOn, ls, still: RM, today: ttToday, interests: INTERESTS, icon: intIcon, profile: () => profile, items: wkItems, saved: id => !!saves[id], crew: id => crewGo[id], crewLine, cat: i => (EscCal.CATS[i.cat === 'race' ? 'run' : i.cat === 'challenge' ? 'fitness' : i.cat] || EscCal.CATS.other)[0],
  savedBy: i => ((calCounts[i.date.slice(0, 4) + '-' + (+i.date.slice(5, 7) - 1)] || {})[i.id] || {}).interested || 0, scene: i => EscScenes.html(EscScenes.kind(i), { starts: i.starts }), save: id => savePlan(id), send: id => { const l = calList.find(x => x.id === id); if (l) sendEvent(l); }, ideas: () => ctl.t_ideas, canSend: () => !!ctl.tips, sendIn: () => sendIn() }); } return EscPick; }
/* events saved on escapaid.app/weekend before signing in (kept on this phone): put them in their plans once, then forget them */
async function takePicks() { const P = store.get('wk_picks'); if (!Array.isArray(P) || !P.length || !user) return; const go = P.filter(x => x && !saves[x.id] && calList.some(l => l.id === x.id && l.status === 'published' && l.date >= ttToday())); let n = 0; for (const x of go.slice(0, 20)) { const e = await savePlan(x.id); if (e) return; n++; } try { localStorage.removeItem('wk_picks'); } catch (e) {} if (n) { saveSnap(); toast(n === 1 ? 'Your pick is in your plans' : `Your ${n} picks are in your plans`); if (view === 'cal') renderCal(false); } }
/* ---------- Featured: the place at the top of the calendar (featured.js), only while the founder's switch is on ---------- */
let feat = { at: 0, items: [], el: null, sig: '' };
const featOf = id => ctl.featured === true && window.EscFeatured ? feat.items.find(f => f.id === id) : null, featPic = f => `${SB_URL}/storage/v1/object/public/featured/${f.photo.p}`;
async function loadFeatured() { if (ctl.featured !== true || !user || Date.now() - feat.at < 3e5) return; feat.at = Date.now(); if (!feat.sig) { const h = ls.get('feat', null); if (h && h.length) { feat.items = h; feat.sig = JSON.stringify(h); featUp(); } }
  const { data, error } = await sb.rpc('featured_now'); if (error || !data) return; const L = (data.on && data.items) || [], sig = JSON.stringify(L); if (sig === feat.sig) return; feat.items = L; feat.sig = sig; feat.el = null; ls.set('feat', L); featUp(); }
async function featUp() { if (!feat.items.length) { if (view === 'cal' && document.querySelector('#v-cal .ft-box')) renderCal(false); return; } try { if (!$('ftCss')) await new Promise(ok => { const l = document.createElement('link'); l.id = 'ftCss'; l.rel = 'stylesheet'; l.href = 'featured.css?v=1'; l.onload = l.onerror = ok; document.head.appendChild(l); }); await loadLib('featured.js?v=1', () => window.EscFeatured); } catch (e) { return; } if (view === 'cal' && !document.querySelector('.dc,.full,.spn-o')) { if ($('wkDk')) wkAt = $('wkDk').scrollLeft; renderCal(false); } }
/* made once and kept, so it doesn't start again every time the calendar is redrawn */
function putFeatured(box) { loadFeatured().catch(() => {}); if (ctl.featured !== true || !window.EscFeatured) return; const td = ttToday(), L = feat.items.filter(f => (f.end || f.date) >= td); if (!L.length) return; const F = EscFeatured;
  if (!feat.el) { const d = document.createElement('div'), T = F.turn(L), S = window.EscScenes; d.innerHTML = F.strip(T, { photo: featPic, scene: x => S ? S.html(S.kind({ category: x.cat, title: x.title }), { starts: x.starts }) : '', saved: saves, place: x => EscWeekend.spot({ place: x.place, area: x.area }) }); feat.el = d.firstElementChild; const hit = (x, w) => sb.rpc('featured_hit', { p_id: x.fid, p_what: w }).then(() => {}, () => {});
    F.run(feat.el, T, { seen: x => { const k = 'ftd_' + x.fid; if (ls.get(k, '') === ttToday()) return; ls.set(k, ttToday()); hit(x, 'seen'); }, open: x => { hit(x, 'open'); openOn(x.date, x.id); }, register: x => { if (x.k === 'esc') return openBooking(x.id); sb.rpc('listing_click', { p_id: x.id }).then(() => {}, () => {}); window.open(x.link, '_blank', 'noopener'); },
      save: async (x, b) => { const on = !saves[x.id]; b.disabled = true; const e = on ? await savePlan(x.id) : await dropPlan(x.id); b.disabled = false; if (e) return toast(friendly(e)); saveSnap(); toast(on ? 'Saved to your plans' : 'Off your plans'); } }); }
  F.saved(feat.el, saves); box.prepend(feat.el); if (feat.el._at) feat.el.querySelector('.ft-t').scrollLeft = feat.el._at; F.mark(box, L.filter(x => x.k === 'out')); }
async function openSpin(from) { ls.set('spun', 1); try { const P = await pickLib(); await loadLib('spin.js?v=1', () => window.EscSpin); EscSpin.init({ ...P.x(), snd }); loadSound().catch(() => {}); EscSpin.open(from && from.id ? from : $('wkSpin')); } catch (e) { toast('No connection. Try again in a moment.'); } }
async function openPick() { try { return (await pickLib()).open(); } catch (e) { toast('No connection. Try again in a moment.'); } }
/* open a day's card from anywhere, on the right month */
function openOn(day, id) { const y = +day.slice(0, 4), m = +day.slice(5, 7) - 1; if (view !== 'cal') setView('cal'); if (calY !== y || calM !== m) { calY = y; calM = m; calFl = 'all'; renderCal(false); } openDayCard(day, null, id); }
/* Send an event (sendin.js) and the once-a-day "opened the calendar" mark that tells us if it's worth coming back to */
const hostWait = async on => { const { data, error } = await sb.rpc('host_wait_me', on === undefined ? {} : { p_on: on }); if (error) throw error; return data; };
async function sendLib() { await loadLib('links.js?v=1', () => window.EscLinks); await loadLib('getfeatured.js?v=2', () => window.EscFeat); await loadLib('sendin.js?v=6', () => window.EscSendIn); if (!sendLib.up) { sendLib.up = true; EscSendIn.init({ sb, esc, toast, friendly, openFull, shrink, openOn, today: ttToday, cats: EscCal.CATS, userId: () => user.id, day: d => EscWeekend.day(d), featOn: () => ctl.featured === true, wait: () => 'featured' in ctl ? hostWait : null, step: w => 'featured' in ctl && sb.rpc('host_step', { p_what: w, p_from: 'app' }).then(() => {}, () => {}), sent: () => { ls.set('sentin', 1); if (view === 'cal') renderCal(false); } }); } return EscSendIn; }
/* something shared to Escapaid from another app (Android): sw.js keeps it for a moment, we pick it up once */
async function sharedIn() { try { const c = await caches.open('escapaid-share'), t = await c.match('shared-text'), f = await c.match('shared-pic'); if (!t && !f) return null; const s = t ? await t.json() : {}; if (f) s.pic = await f.blob(); await caches.delete('escapaid-share'); return s; } catch (e) { return null; } }
async function sendIn(mine, sh) { try { (await sendLib()).form(mine, sh); } catch (e) { toast('No connection. Try again in a moment.'); } }
function calSeen() { if (!user || !('tips' in ctl) || ls.get('calday_' + user.id, '') === ttToday()) return; const from = ls.get('cal_from', null); sb.rpc('cal_seen', { p_from: from }).then(({ error }) => { if (!error) { ls.set('calday_' + user.id, ttToday()); ls.set('cal_from', null); } }, () => {}); }
function renderCal(animate) {
  const box = $('v-cal'); if (!box) return;
  const info = e => { const p = PLACES.find(x => x.seq && e.name && e.name.includes(x.name)), parts = (e.name || '').split('·');
    return { title: (parts[1] || parts[0]).trim(), tag: /born to roam/i.test(e.name) ? 'Born to Roam' : 'Escapaid', detail: [parts.length > 1 ? parts[0].trim() : '', p ? p.area : ''].filter(Boolean).join(' · '), place: p }; };
  const cnt = calCounts[calY + '-' + calM] || {};
  box.innerHTML = weekendHTML() + EscCal.html(calY, calM, calEvents, info, { list: calList, counts: cnt, filter: calFl, months: ctl.t_months, watch: ctl.t_watch, days: ctl.t_days }) + (ctl.tips ? '<section class="hst" aria-label="For hosts"><h3>Hosting something?</h3><p>' + (SHELL === 'ios' ? 'Listing it is free. We check it, add it, and tell you when it\'s live.' : ctl.featured === true ? 'Put it where people look first. Featured keeps it at the top all week.' : 'Put it where people look first. Featured is coming soon.') + '</p>' + (SHELL === 'ios' ? '' : '<button class="btn go wide fe-b" id="calFeat"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 3.500l2.500 5.300 5.800.800-4.200 4 1 5.800L12 16.600l-5.100 2.800 1-5.800-4.200-4 5.800-.800z"/></svg>Get featured</button>') + '<button class="btn wide" id="calHost">Add my event, free</button></section><section class="hst sco" aria-label="Send in an event"><h3>Seen something we don\'t have?</h3><p>Send the link or a screenshot. We check it, add it, and tell you when it\'s live.</p><button class="btn wide" id="calSend">Send it in</button></section><div class="panel" id="calSent" hidden></div>' : calList.length ? `<a class="cal-sug" href="https://ig.me/m/official.escapaid" target="_blank" rel="noopener">Know an event we should add? <b>Message us</b></a>` : '');
  putFeatured(box); wireWeekend(box); if ($('calSend')) { $('calSend').onclick = () => sendIn(false); $('calHost').onclick = () => sendIn(true); if ($('calFeat')) $('calFeat').onclick = async () => { try { (await sendLib()).featured(); } catch (e) { toast('No connection. Try again in a moment.'); } }; if (ls.get('sentin', 0)) sendLib().then(E => E.list($('calSent'))).catch(() => {}); }
  if (!animate || RM) box.querySelector('.calp').classList.add('still');
  const yr = box.querySelector('.cal-yr'), yc = yr.querySelector('[aria-current]'); if (yc) yr.scrollLeft = yc.offsetLeft - yr.offsetLeft - (yr.clientWidth - yc.offsetWidth) / 2;
  yr.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => { calFl = 'all'; calY = +b.dataset.ym.slice(0, 4); calM = +b.dataset.ym.slice(5) - 1; renderCal(true); });
  box.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { calFl = 'all'; calM += +b.dataset.mv; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } renderCal(true); });
  box.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { const e = calEvents.find(x => x.id === b.dataset.ev); if (!e) return; const f = info(e), dt = new Date(e.date + 'T12:00:00'), done = stamps.some(s => s.event_id === e.id);
    openSheet(`<span class="pill ${done ? 'done' : ''}">${done ? 'Roamed ✓' : f.tag}</span><h2 style="margin-top:12px">${esc(f.title)}</h2>
      <p class="muted" style="margin:0 0 10px">${dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <dl class="kv">${f.detail ? `<dt>Where</dt><dd>${esc(f.detail)}</dd>` : ''}${e.mission || (f.place && f.place.mission) ? `<dt>Mission</dt><dd>${esc(e.mission || f.place.mission)}</dd>` : ''}<dt>Earn</dt><dd>${earnLine(e, f)}</dd></dl>${!done && e.date >= new Date().toISOString().slice(0, 10) ? '<button class="btn go" id="evBook" style="width:100%;margin-top:12px">Book</button>' : ''}`);
    if ($('evBook')) $('evBook').onclick = () => { $('sheet').hidden = true; openBooking(e.id); }; });
  calInfo = info;
  box.querySelectorAll('.cal-c[data-ev], .cal-row[data-ev]').forEach(b => { const e = calEvents.find(x => x.id === b.dataset.ev); if (e) b.onclick = () => b.classList.contains('cal-c') ? openDayCard(e.date, b) : openDayCard(e.date, null, e.id); });
  box.querySelectorAll('.cal-c[data-day]').forEach(b => b.onclick = () => openDayCard(b.dataset.day, b)); box.querySelectorAll('[data-hol]').forEach(b => b.onclick = () => openDayCard(b.dataset.hol, b));
  box.querySelectorAll('.cal-row[data-ls]').forEach(b => { const l = calList.find(x => x.id === b.dataset.ls); if (l) b.onclick = () => openDayCard(l.date, null, l.id); });
  box.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => { calFl = b.dataset.fl; renderCal(false); });
  decorateCalBdays(box, calY, calM);
  if (!calCounts[calY + '-' + calM] && calList.some(l => l.date.slice(0, 7) === isoD(new Date(calY, calM, 1)).slice(0, 7))) { const y = calY, m = calM;
    loadListingCounts(y, m).then(c => { if (calY !== y || calM !== m || !box.isConnected) return; // fill in the interested counts without restarting the animation
      box.querySelectorAll('.cal-row[data-ls]').forEach(r => { const n = c[r.dataset.ls]; if (n && n.interested) { const sm = r.querySelector('.cal-rx small'); if (sm && !/ saved/.test(sm.textContent)) sm.textContent += ` · ${n.interested} saved`; } }); }); }
}
/* ---------- HOF: card linked to the Escapaid account ---------- */
const HOF_API = 'https://script.google.com/macros/s/AKfycbzHBD01gUyM6oNEaT3wwxbyH5_n4590y8AdHduJ-TRCKZXuKxFt-5qaOXFMQ6krSAFNVQ/exec';
const LINKS = {
  escIg: 'https://www.instagram.com/official.escapaid', escTt: 'https://www.tiktok.com/@official.escapaid', wa: 'https://chat.whatsapp.com/J7PL4q75PH00j7wbGVphYX',
  hofIg: 'https://www.instagram.com/hofclub.official', hofTt: 'https://www.tiktok.com/@hofclub.official'
};
let hof = { loaded: false, id: null, status: '', mode: 'home', email: '', sent: false, noTable: false };
async function hofCall(action, data) {
  const r = await fetch(HOF_API, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action }, data || {})) });
  const d = await r.json(); if (!d.ok) throw new Error(d.error || 'Something went wrong.'); return d;
}
async function loadHofLink() {
  const { data, error } = await sb.from('hof_links').select('member_id').eq('user_id', user.id).maybeSingle();
  if (error && isNet(error)) return;
  hof.noTable = !!error; hof.id = data ? data.member_id : null; hof.loaded = true;
  if (hof.id) hofCall('card', { id: hof.id }).then(d => { hof.status = String(d.status || '').toUpperCase(); hof.type = String(d.type || '').toUpperCase(); if (view === 'hof') renderHofLinks(); loadTeam2(); teamSync(); }).catch(() => {});
}
async function saveHofLink(id) {
  const { error } = await sb.from('hof_links').upsert({ user_id: user.id, member_id: id });
  if (error) throw new Error(/hof_links/.test(error.message) ? 'The app isn\'t set up for HOF cards yet. Ask the HOF team.' : friendly(error));
  hof.id = id; hof.mode = 'home';
}
window.HOF_PREFILL = null;
window.hofJoined = id => { saveHofLink(id).catch(() => {}); };
window.hofOpenTeam = url => { const o = openFull(`<div class="full-hd"><small>HOF</small><h2>Team</h2></div><iframe class="team-frame" src="${esc(url)}" title="HOF team"></iframe>`, 'hof'); };
const hofBtn = (href, label, sub) => `<a class="hof-link" href="${href}" target="_blank" rel="noopener"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><i>›</i></a>`;
function fitFrame(f) {
  let ro = null;
  const fit = () => { try { const d = f.contentDocument; if (!d || !d.body) return; const cs = f.contentWindow.getComputedStyle(d.body); f.style.height = Math.max(320, Math.ceil(d.body.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom))) + 'px'; } catch (e) {} };
  f.addEventListener('load', () => { const l = document.getElementById('hofFl'); if (l) l.remove(); f.classList.add('ready'); fit(); try { ro && ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(f.contentDocument.body); new MutationObserver(fit).observe(f.contentDocument.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); } catch (e) {} });
}
function renderHof() {
  const v = $('v-hof');
  if (!hof.loaded) { v.innerHTML = '<div class="hofp">' + hofLoad() + '</div>'; loadHofLink().then(() => view === 'hof' && renderHof()); return; }
  if (hof.mode === 'join') {
    window.HOF_PREFILL = { name: profile.display_name || '', email: user.email || '' };
    v.innerHTML = `<div class="hof-bar"><button class="hof-back" id="hofBack">‹ HOF</button><span>JOIN HOF</span></div><div class="hof-fl" id="hofFl">${hofLoad()}</div><iframe class="hof-frame" id="hofF" src="card/join.html" title="Join HOF"></iframe>`;
    fitFrame($('hofF')); $('hofBack').onclick = () => { hof.mode = 'home'; renderHof(); }; return;
  }
  if (hof.id) {
    const POD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21V11h8v10M2 21v-6h6M16 21v-8h6v8M1 21h22"/><path d="m12 3 1.2 2.5 2.7.3-2 1.8.6 2.6L12 8.9l-2.5 1.3.6-2.6-2-1.8 2.7-.3z"/></svg>';
    const CARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M6 16c.6-1.6 1.8-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 13h3"/></svg>';
    v.innerHTML = `<div class="hof-tabs"><button data-hv="card" class="${hof.view !== 'board' ? 'on' : ''}">${CARD}CARD</button><button data-hv="board" class="${hof.view === 'board' ? 'on' : ''}">${POD}LEADERBOARD</button></div><div id="hofView"></div>`;
    v.querySelectorAll('[data-hv]').forEach(b => b.onclick = () => { hof.view = b.dataset.hv; renderHof(); });
    const hv = $('hofView');
    if (hof.view === 'board') {
      if (hof.status === 'ACTIVE') { hv.innerHTML = '<div id="hofBoard"></div>'; mountBoard($('hofBoard'), 'hof', HOF_BOARDS, loadHofBoard, { podium: true }); }
      else hv.innerHTML = `<div class="hof-wall"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><p>${hof.status ? 'The leaderboard is for active members.' : 'Checking your membership…'}</p></div>`;
      if (!hof.status) setTimeout(() => view === 'hof' && hof.view === 'board' && renderHof(), 1500);
      return;
    }
    hv.innerHTML = `<div class="hof-bar"><span>YOUR HOF CARD</span><button class="hof-back" id="hofRef">Refresh</button></div>
      <div class="hof-fl" id="hofFl">${hofLoad('Opening your card')}</div><iframe class="hof-frame" id="hofF" src="card/?id=${encodeURIComponent(hof.id)}" title="Your HOF card"></iframe>
      <div class="hofp hof-mem" id="hofLinks"></div>`;
    fitFrame($('hofF')); $('hofRef').onclick = () => { $('hofF').src = $('hofF').src; };
    renderHofLinks(); hofWelcome(); return;
  }
  v.innerHTML = `<div class="hofp"><div class="hof-grid"></div>
    <div class="hof-lock"><img src="assets/flame-white.png" alt=""><span>BE<br>THE<br>PROOF.</span></div>
    <div class="hof-k">HOF CLUB · PORTAL</div>
    <h2 class="hof-h">Heart of <em>Fire.</em></h2>
    <div class="hof-rule"></div>
    <p class="hof-b"><b class="hof-fit">HOF is the fitness side of Escapaid.</b> It is returning as a membership club. A home for the people who put in the work, session after session.</p>
    <div class="hof-slogan">Believe. Begin. <em>Burn.</em> Become.</div>
    <div class="hof-btns"><button class="hof-pill" id="hofJoin">JOIN HOF</button><button class="hof-ghost" id="hofHave">I'M A MEMBER</button></div>
    <p class="hof-small hof-teamhint">Joined the HOF team and still finishing up? Tap <b>I'M A MEMBER</b> to link your sign-up. Your next step shows right here.</p>
    <div id="hofLinkBox"></div>
    <div class="hof-lab"><i></i>FOLLOW HOF<i></i></div>
    <div class="hof-links">${hofBtn(LINKS.hofIg, 'Instagram', '@hofclub.official')}${hofBtn(LINKS.hofTt, 'TikTok', '@hofclub.official')}</div>
    <div class="hof-lab"><i></i>ADDED SOON<i></i></div>
    <div class="hof-soon"><div><span>01</span><b>Sessions</b><small>The members' calendar, live.</small></div>
      <div><span>02</span><b>Club updates</b><small>Announcements from the club, first.</small></div></div>
    <div class="hof-foot">EVERY SESSION COUNTS · TRINIDAD &amp; TOBAGO</div></div>`;
  $('hofJoin').onclick = () => { if (INTAKE1_CLOSED()) return window.open(FORMS.intake.url, '_blank', 'noopener'); hof.mode = 'join'; renderHof(); window.scrollTo(0, 0); };
  if (INTAKE1_CLOSED()) $('hofJoin').textContent = 'JOIN THE NEXT INTAKE';
  $('hofHave').onclick = () => { hof.mode = 'link'; renderLinkBox(); };
  if (hof.mode === 'link') renderLinkBox();
}
function hofWelcome() {
  const k = 'hofwel_' + hof.id; let seen = false; try { seen = localStorage.getItem(k); } catch (e) {}
  if (seen || hof.status !== 'ACTIVE') { if (!hof.status) setTimeout(() => view === 'hof' && hof.status === 'ACTIVE' && hofWelcome(), 2000); return; }
  try { localStorage.setItem(k, '1'); } catch (e) {}
  const team = ['EXEC', 'VOLUNTEER'].includes(hof.type);
  const o = openFull(`<div class="hwel"><img src="assets/flame-white.png" alt=""><small>HOF CLUB</small><h2>${team ? 'You\'re on the team.' : 'You\'re in.'}</h2>
    <p>${team ? 'Your place on the HOF team is official. Your card is right here in the HOF tab.' : 'Your membership is confirmed. Welcome to HOF Run Club.'}</p>
    <ul><li><b>Your card</b><span>In the HOF tab, any device you sign in on. Show the QR at every session.</span></li>
    <li><b>Members' chat</b><span>We're adding you to HOF • Run Club Members on WhatsApp.</span></li>
    <li><b>Strava club</b><span>The link is in your members area. Tap Join and we'll let you in.</span></li>
    ${new Date() < new Date('2027-01-17T00:00:00-04:00') ? '<li><b>First session</b><span>Sunday 17 January 2027, Aranguez Savannah.</span></li>' : ''}</ul>
    <div class="hwel-s">Believe. Begin. <em>Burn.</em> Become.</div><button class="hof-pill" id="hwGo">OPEN MY CARD</button></div>`, 'hof');
  o.querySelector('#hwGo').onclick = () => o.querySelector('.full-x').click();
}
function renderLinkBox() {
  const b = $('hofLinkBox'); if (!b) return;
  if (hof.noTable) { b.innerHTML = '<div class="hof-form"><p>Linking HOF cards isn\'t switched on yet. Check back soon.</p></div>'; return; }
  b.innerHTML = `<div class="hof-form"><b>Link your HOF card</b><p>Enter the email you joined HOF with. We'll email you a 6-digit code.</p>
    <input id="hlE" type="email" inputmode="email" autocomplete="email" value="${esc(hof.email || user.email || '')}">
    <button class="hof-pill" id="hlSend">${hof.sent ? 'SEND A NEW CODE' : 'SEND MY CODE'}</button>
    ${hof.sent ? `<p>Code sent. It works for 15 minutes.</p><input id="hlC" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code" class="hof-code"><button class="hof-pill" id="hlGo">LINK MY CARD</button>` : ''}
    <div class="err" id="hlErr"></div><p class="hof-small">Not a member yet? Tap JOIN HOF above.</p></div>`;
  const err = m => $('hlErr').textContent = m;
  $('hlSend').onclick = async () => { hof.email = $('hlE').value.trim(); $('hlSend').disabled = true; err('');
    try { await hofCall('linkStart', { email: hof.email }); hof.sent = true; renderLinkBox(); $('hlC') && $('hlC').focus(); }
    catch (e) { err(/Unknown request/.test(e.message) ? 'Linking isn\'t switched on yet. Check back soon.' : e.message); $('hlSend').disabled = false; } };
  if ($('hlGo')) $('hlGo').onclick = async () => { $('hlGo').disabled = true; err('');
    try { const d = await hofCall('linkVerify', { email: hof.email, code: $('hlC').value }); await saveHofLink(d.id); hof.status = String(d.status || '').toUpperCase(); hof.sent = false; toast('Your HOF card is linked'); renderHof(); window.scrollTo(0, 0); }
    catch (e) { err(e.message); $('hlGo').disabled = false; } };
}
function renderHofLinks() {
  const b = $('hofLinks'); if (!b) return; const active = hof.status === 'ACTIVE';
  const locked = { PENDING: 'Your members area opens once your registration is confirmed.', INACTIVE: 'Your membership isn\'t active right now, so the members area is locked. Once your dues are paid and confirmed, it opens again.' }[hof.status] || (hof.status ? 'Your members area is locked. Please contact the HOF team.' : 'Checking your membership…');
  b.innerHTML = `${hof.status === 'PENDING' ? '<div id="hofTeam"></div>' : ''}<div class="hof-lab" style="margin-top:0"><i></i>MEMBERS<i></i></div>
    ${active ? `<div class="hof-links" id="hofML">${hofLoad('Loading your members\' links')}</div>` : `<div class="hof-wall"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><p>${locked}</p></div>`}
    ${hof.status && hof.status !== 'PENDING' ? `<div class="hof-lab"><i></i>FORMS<i></i></div><div class="hof-links">${formBtn('dues', 1)}${['VOLUNTEER', 'EXEC'].includes(hof.type) ? formBtn('tops', 1) : volOK ? formBtn('volunteer', 1) : ''}<button class="hof-link" id="hofBook" style="width:100%;text-align:left;cursor:pointer;font:inherit"><span><b>Book a hike</b><small>Member prices applied in the app.</small></span><i>›</i></button></div>` : ''}
    <div class="hof-lab"><i></i>FOLLOW HOF<i></i></div>
    <div class="hof-links">${hofBtn(LINKS.hofIg, 'Instagram', '@hofclub.official')}${hofBtn(LINKS.hofTt, 'TikTok', '@hofclub.official')}</div>
    <button class="hof-unlink" id="hofUn">Unlink this card from my account</button>`;
  if (hof.status === 'PENDING') loadTeam2().then(drawTeam);
  if (volOK === null && hof.status && hof.status !== 'PENDING') checkVolunteer().then(ok => ok && renderHofLinks());
  if ($('hofBook')) $('hofBook').onclick = () => openBooking();
  if (active) hofCall('memberLinks', { id: hof.id }).then(d => { const el = $('hofML'); if (!el) return;
    el.innerHTML = (d.chat ? hofBtn(d.chat, 'Run Club members\' chat', 'WhatsApp · Members only') : '') + (d.strava ? hofBtn(d.strava, 'HOF Strava club', 'Members only. Tap Join and we\'ll let you in.') : ''); })
    .catch(() => { const el = $('hofML'); if (el) el.innerHTML = '<p class="hof-small" style="text-align:center">Members\' links will show here soon.</p>'; });
  let armed = false; $('hofUn').onclick = async () => { if (!armed) { armed = true; $('hofUn').textContent = 'Tap again to unlink'; return; }
    await sb.from('hof_links').delete().eq('user_id', user.id); hof.id = null; hof.status = ''; toast('Card unlinked'); renderHof(); };
}
/* ---------- Leaderboards (shared by Escapaid and HOF) ---------- */
// boards: [{ key, label, unit, empty }]; load(key) -> rows [{ name, sub, photo, n, staff, me }] already in order.
// Staff are listed (labelled) but skipped for numbering and medals, so medals always go to the top three members.
function mountBoard(el, theme, boards, load, opts) {
  el.addEventListener('click', e => { const t = e.target.closest('[data-h]'); if (t && el.contains(t)) openProfile(t.dataset.h); });
  opts = opts || {}; let i = 0;
  const initials = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const draw = async () => {
    el.dispatchEvent(new Event('lbdraw')); const b = boards[i];
    el.innerHTML = `<div class="lb lb-${theme} ${opts.podium ? 'lb-full' : ''}"><div class="lb-hd"><button class="lb-arw" data-d="-1" aria-label="Previous leaderboard">‹</button>
      <div class="lb-t"><small>Leaderboard${boards.length > 1 ? ` · ${i + 1} of ${boards.length}` : ''}</small><b>${esc(b.label)}</b></div>
      <button class="lb-arw" data-d="1" aria-label="Next leaderboard">›</button></div><ol class="lb-list"><li class="lb-msg">${theme === 'hof' ? hofLoad() : escLoad()}</li></ol></div>`;
    el.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { i = (i + +x.dataset.d + boards.length) % boards.length; draw(); });
    let rows; try { rows = await load(b.key); } catch (e) { rows = null; el.querySelector('.lb-list').innerHTML = `<li class="lb-msg">${esc(e.message || 'Couldn\'t load the leaderboard.')}</li>`; return; }
    if (boards[i] !== b) return;
    let pos = 0;
    const list = el.querySelector('.lb-list');
    if (opts.podium && rows.length) {
      const top = rows.filter(r => !r.staff && r.n > 0).slice(0, 3);   // medals need a real score; everyone else starts at 0
      if (top.length) {
        const order = [top[1], top[0], top[2]], cls = ['silver', 'gold', 'bronze'], place = [2, 1, 3];
        /* The rest of the board slides in first, then the podium base, then the bars grow up from it: 3rd, 2nd, then 1st.
           Each name appears once its bar fills; 1st place lands with a buzz and one big pulse. */
        const below = rows.filter(r => top.indexOf(r) < 0).length, start = .35 + Math.min(below, 8) * .05 + .3, grow = { bronze: start, silver: start + .5, gold: start + 1 };
        if (!RM && top[0]) { const tm = setTimeout(() => { if (el.isConnected && !document.hidden) buzz([16, 50, 28]); }, (grow.gold + .7) * 1000); el.addEventListener('lbdraw', () => clearTimeout(tm), { once: true }); }
        list.insertAdjacentHTML('beforebegin', `<div class="pod" style="--b:${(start - .25).toFixed(2)}s">${order.map((r, j) => r ? `<div class="pod-c ${cls[j]} ${r.me ? 'me' : ''} ${r.handle ? 'tap' : ''}" style="--g:${grow[cls[j]].toFixed(2)}s" ${r.handle ? `data-h="${esc(r.handle)}"` : ''}><span class="pod-a">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : initials(r.name)}</span><b>${esc(r.name)}</b><small>${r.n} ${esc(b.unit)}</small><div class="pod-b"><i>${place[j]}</i></div>${cls[j] === 'gold' ? '<span class="pod-ring"></span>' : ''}</div>` : '<div class="pod-c empty"></div>').join('')}<i class="pod-base"></i></div>`);
        rows = rows.filter(r => top.indexOf(r) < 0); pos = top.length;
        if (!rows.length) { list.remove(); return; }
      }
    }
    list.innerHTML = rows.length ? rows.map((r, k) => { if (!r.staff) pos++; const m = !r.staff && r.n > 0 && pos <= 3 ? ['gold', 'silver', 'bronze'][pos - 1] : '';
      return `<li class="lb-r ${m} ${r.me ? 'me' : ''} ${r.staff ? 'staff' : ''} ${r.handle ? 'tap' : ''}" style="--k:${k}" ${r.handle ? `data-h="${esc(r.handle)}"` : ''}><span class="lb-p">${r.staff ? 'TEAM' : pos}</span>
        <span class="lb-a">${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : initials(r.name)}</span>
        <span class="lb-n"><b>${esc(r.name)}${r.me ? ' <em>you</em>' : ''}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span>
        <span class="lb-v"><b>${r.n}</b><small>${esc(b.unit)}</small></span></li>`; }).join('') : `<li class="lb-msg">${esc(b.empty)}</li>`;
  };
  draw();
}
const ESC_BOARDS = [
  { key: 'wildcards', label: 'Wild Cards collected', unit: 'cards', empty: 'No Wild Cards opened yet. Open your first pack to get on the board.' },
  { key: 'stamps', label: 'Hikes this season', unit: 'hikes', empty: 'No hikes logged yet this season.' }
];
const loadEscBoard = async k => { const { data, error } = await sb.rpc('leaderboard', { p_kind: k });
  if (error) throw new Error(/leaderboard/.test(error.message) ? 'Leaderboards switch on soon.' : friendly(error));
  return (data || []).map(r => ({ handle: r.handle, name: r.display_name, sub: r.is_staff ? 'Escapaid team' : r.handle ? '@' + r.handle : 'Roamer', photo: r.avatar_url, n: r.n, staff: r.is_staff, me: r.is_me })); };
const HOF_BOARDS = [
  { key: 'sessions', label: 'Sessions this month', unit: 'sessions', empty: 'No sessions logged this month yet.' },
  { key: 'heat', label: 'Heat · last month', unit: 'heat', empty: 'Heat shows here once the first Specs are published.' },
  { key: 'heatlife', label: 'Lifetime Heat', unit: 'heat', empty: 'Heat shows here once the first Specs are published.' }
];
const loadHofBoard = async k => (await hofCall('hofBoard', { id: hof.id, kind: k })).rows.map(r => ({ name: r.name, sub: r.team ? (r.role || 'Team') : r.num, photo: r.photo, n: r.n, staff: r.team, me: r.me }));
/* ---------- Full-screen panels ---------- */
function openFull(html, theme) {
  const o = document.createElement('div'); o.className = 'full full-' + (theme || 'esc');
  o.innerHTML = `<div class="full-in"><button class="full-x" aria-label="Close">×</button>${html}</div>`;
  document.body.appendChild(o); document.body.classList.add('noscroll');
  const close = () => { o.classList.add('out'); document.body.classList.remove('noscroll'); setTimeout(() => o.remove(), 260); };
  o.querySelector('.full-x').onclick = close; return o;
}
function openEscBoard() {
  const o = openFull('<div class="full-hd"><small>Escapaid</small><h2>Leaderboard</h2></div><div id="fullBoard"></div>');
  mountBoard(o.querySelector('#fullBoard'), 'esc', ESC_BOARDS, loadEscBoard, { podium: true });
}

/* ---------- Wallet ---------- */
const LADDER = [[25, 5], [45, 10], [60, 15], [78, 20], [95, 30]];
async function openWallet() {
  const o = openFull(`<div class="full-hd"><small>Escapaid</small><h2>Wallet</h2></div><div id="wal">${escLoad()}</div>`);
  const [led, ins] = await Promise.all([sb.from('credit_ledger').select('delta,kind,ref,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(60),
    sb.from('sticker_instances').select('id,design_id').eq('owner_id', user.id)]);
  const rows = led.data || [], bal = rows.reduce((s, r) => s + r.delta, 0) || credits, dmap = {};
  (ins.data || []).forEach(x => dmap[x.id] = designs.find(d => d.id === x.design_id));
  const next = LADDER.find(l => bal < l[0]), prev = [...LADDER].reverse().find(l => bal >= l[0]);
  const pct = next ? Math.round(100 * (bal - (prev ? prev[0] : 0)) / (next[0] - (prev ? prev[0] : 0))) : 100;
  const label = r => { const d = r.ref && r.ref.startsWith('inst:') ? dmap[r.ref.slice(5)] : null;
    return { earn: d ? `${d.rarity} Wild Card · ${d.name}` : 'Earned', redeem: 'Redeemed for a discount', reserve: 'Held for a hike reward', release: 'Credits returned', reverse: 'Corrected' }[r.kind] || r.kind; };
  o.querySelector('#wal').innerHTML = `
    <div class="wal-card"><small>Trail credits</small><b class="wal-bal">${bal}</b>
      <div class="wal-bar"><i style="width:${Math.min(100, Math.max(4, pct))}%"></i></div>
      <p>${next ? `<b>${next[0] - bal}</b> more for <b>${next[1]}% off</b> a hike` : 'You\'ve reached the top reward: <b>30% off</b> a hike'}${prev ? ` · you've unlocked ${prev[1]}% off` : ''}</p></div>
    ${onTeam ? '<div class="wal-note">You collect credits like everyone, but team members don\'t redeem them. Your team perks already cover your place.</div>' : '<div id="walUse"></div>'}
    <h3>Rewards</h3><ol class="wal-lad">${LADDER.map(([c, p]) => `<li class="${bal >= c ? 'on' : ''}"><span>${c}</span><b>${p}% off</b><i>${bal >= c ? 'Unlocked' : (c - bal) + ' to go'}</i></li>`).join('')}</ol>
    <p class="hint">Off the hike price (up to TT$175). Transport isn't included and discounts don't stack.</p>
    <h3>How you earn</h3><p class="muted" style="margin-top:4px">Every Wild Card you pull adds credits: Common 1, Uncommon 2, Rare 3, Legendary 5, Holo 8. Trades don't add credits.</p>
    <h3>History</h3><ul class="wal-hist">${rows.length ? rows.map(r => `<li><span>${esc(label(r))}<small>${new Date(r.created_at).toLocaleDateString('en-TT', { day: 'numeric', month: 'short' })}</small></span><b class="${r.delta < 0 ? 'neg' : ''}">${r.delta > 0 ? '+' : ''}${r.delta}</b></li>`).join('') : '<li class="hint">No credits yet. Check in at a hike to get your first pack.</li>'}</ul>`;
  if (!onTeam) renderUse(o.querySelector('#walUse'), bal);
}
async function renderUse(el, bal) {
  if (!el) return;
  const today = new Date().toISOString().slice(0, 10);
  let ev = await sb.from('events').select('id,name,date,paid,price_public,price_member').gte('date', today).order('date');
  if (ev.error) ev = await sb.from('events').select('id,name,date,paid').gte('date', today).order('date');
  if (ev.error) ev = await sb.from('events').select('id,name,date').gte('date', today).order('date');
  const held = await sb.from('redemptions').select('code,status,pct,credits,event_id,events(name,date)').order('created_at', { ascending: false });
  if (held.error) { el.innerHTML = '<div class="wal-note">Redeeming opens soon. You\'ll be able to use your credits for money off a hike.</div>'; return; }
  const events = (ev.data || []).filter(e => e.paid !== false), active = (held.data || []).filter(h => h.status === 'held');
  const tiers = LADDER.filter(([c]) => bal >= c), title = e => (e.name || '').split('·').pop().trim();
  el.innerHTML = `<h3>Use your credits</h3>
    ${active.map(h => `<div class="wal-code"><small>${h.pct}% off · ${esc(title(h.events || {}))} · ${(h.events || {}).date || ''}</small><b>${esc(h.code)}</b>
      <p>Book in the app and it's applied for you. On the web form, type it in the <b>Credit code</b> box and pay the reduced price${(() => { const e = events.find(x => x.date === (h.events || {}).date && x.name === (h.events || {}).name); return e && e.price_public > 0 ? `: <b>TT$${(e.price_public - Math.min(e.price_public, 175) * h.pct / 100).toFixed(2).replace(/\.00$/, '')}</b>${e.price_member > 0 ? ` (members TT$${(e.price_member - Math.min(e.price_member, 175) * h.pct / 100).toFixed(2).replace(/\.00$/, '')})` : ''} for the ticket` : ''; })()}. ${h.credits} credits are held for it.</p>
      <div class="row"><button class="btn sm" data-cp="${esc(h.code)}">Copy code</button><button class="btn sm" data-bk="${esc(h.event_id || '')}">Book now</button><button class="link" data-rc="${esc(h.code)}">Cancel</button></div></div>`).join('')}
    ${!tiers.length ? `<div class="wal-note">Your first reward unlocks at 25 credits.</div>` : !events.length ? '<div class="wal-note">No upcoming hikes to use credits on yet.</div>' : `<div class="panel"><label class="f" for="uEv" style="margin-top:0">Hike</label>
      <select id="uEv">${events.map(e => `<option value="${e.id}">${esc(title(e))} · ${e.date}</option>`).join('')}</select>
      <label class="f" for="uT">Reward</label><select id="uT">${tiers.slice().reverse().map(([c, p]) => `<option value="${p}">${p}% off · uses ${c} credits</option>`).join('')}</select>
      <div id="uPrice"></div>
      <p class="hint">One reward per hike, on the hike ticket only (counted on up to TT$175). Transport isn't included and it doesn't combine with bundles or other discounts. Cancel at least 72 hours before the hike to get your credits back. Later cancellations and no-shows use them up.</p>
      <button class="btn go" id="uGo" style="width:100%">Hold my reward</button><div class="err" id="uErr"></div></div>`}`;
  el.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copyTxt(b.dataset.cp));
  el.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => { document.querySelector('.full .full-x').click(); setTimeout(() => openBooking(b.dataset.bk), 300); });
  el.querySelectorAll('[data-rc]').forEach(b => twoTap(b, 'Tap again to cancel', async () => { const { error } = await sb.rpc('redeem_cancel', { p_code: b.dataset.rc }); if (error) throw new Error(error.message.replace(/^.*?:\s/, '')); toast('Cancelled. Your credits are back.'); await refresh(); document.querySelector('.full .full-x').click(); setTimeout(openWallet, 300); }));
  const money = n => 'TT$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
  const showPrice = () => { const box = $('uPrice'); if (!box) return; const e = events.find(x => x.id === $('uEv').value) || {}, pct = +$('uT').value;
    const rows = [['Ticket', e.price_public], ['Member ticket', e.price_member]].filter(r => r[1] > 0);
    if (!rows.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="wal-price"><b>${pct}% off this hike</b>${rows.map(([l, p]) => { const off = Math.min(p, 175) * pct / 100; return `<div><span>${l}</span><s>${money(p)}</s><em>${money(p - off)}</em><small>save ${money(off)}</small></div>`; }).join('')}
      <details><summary>See every reward</summary><table>${LADDER.map(([c, p2]) => `<tr class="${bal >= c ? '' : 'lock'}"><td>${p2}% · ${c} cr</td>${rows.map(([, p]) => `<td>${money(p - Math.min(p, 175) * p2 / 100)}</td>`).join('')}</tr>`).join('')}</table>${rows.length > 1 ? '<p class="hint">Columns: ticket, member ticket.</p>' : ''}</details>
      <p class="hint">Transport is separate and stays full price.</p></div>`; };
  if ($('uEv')) { $('uEv').onchange = showPrice; $('uT').onchange = showPrice; showPrice(); }
  if ($('uGo')) $('uGo').onclick = async () => { $('uGo').disabled = true; $('uErr').textContent = '';
    const { error } = await sb.rpc('redeem_hold', { p_event: $('uEv').value, p_pct: +$('uT').value });
    if (error) { $('uErr').textContent = /redeem_hold/.test(error.message) ? 'Redeeming opens soon.' : error.message.replace(/^.*?:\s/, ''); $('uGo').disabled = false; return; }
    toast('Reward held. Here is your code.'); await refresh(); document.querySelector('.full .full-x').click(); setTimeout(openWallet, 300); };
}
/* ---------- Trading ---------- */
// 1-for-1, same rarity, spares only (you always keep one), opened cards only, 7-day lock after a trade, 18+.
// Everything is checked again on the server; the app only makes it easy.
const dOf = id => designs.find(d => d.id === id);
const mini = (d, extra) => d ? `<div class="tmini">${tileHTML(d)}${extra || ''}</div>` : '<div class="tmini tany"></div>';
function mySpares() {
  const opened = new Set(packs.filter(p => p.opened_at).map(p => p.id)), now = Date.now();
  const by = {}; (window.__inst || []).forEach(x => (by[x.design_id] = by[x.design_id] || []).push(x));
  const out = [];
  Object.keys(by).forEach(id => { if (by[id].length < 2) return;
    const ok = by[id].filter(x => (x.source === 'trade' || opened.has(x.pack_id)) && (!x.tradable_after || new Date(x.tradable_after).getTime() <= now));
    if (ok.length) out.push({ design: id, inst: ok[0].id, copies: by[id].length }); });
  return out;
}
async function openTrade(tab, focusDesign) {
  if (profile.dob && age(profile.dob) < 18) { openFull('<div class="full-hd"><small>Wild Cards</small><h2>Trade</h2></div><div class="panel"><p style="margin:0">Trading is for Roamers 18 and over. You can still collect every Wild Card from packs.</p></div>'); return; }
  const o = openFull(`<div class="full-hd"><small>Wild Cards</small><h2>Trade</h2></div>
    <p class="tr-how"><b>How trading works:</b> swap one card for one card of the same rarity. Only spares can be traded, so you always keep at least one of each. Traded cards stay with their new owner for 7 days before they can be traded again.</p>
    <div class="reg-seg" id="trSeg"><button data-t="board">Trade board</button><button data-t="offer">Offer a spare</button><button data-t="mine">My trades</button></div><div id="trBody"></div>`);
  let t = tab || 'board';
  const B = o.querySelector('#trBody');
  const go = k => { t = k; o.querySelectorAll('#trSeg [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); ({ board, offer, mineT })[k === 'mine' ? 'mineT' : k](); };
  o.querySelectorAll('#trSeg [data-t]').forEach(b => b.onclick = () => go(b.dataset.t));
  const err = e => { const m = e && e.message || ''; return /create_offer|trade_board|my_trades/.test(m) ? 'Trading switches on soon.' : m.replace(/^.*?:\s/, ''); };

  async function board() {
    B.innerHTML = escLoad('Loading offers');
    const { data, error } = await sb.rpc('trade_board'); if (error) return B.innerHTML = `<div class="panel"><p style="margin:0">${esc(err(error))}</p></div>`;
    const spares = mySpares();
    B.innerHTML = (data || []).length ? data.map(r => { const g = dOf(r.give_design), w = dOf(r.want_design);
      const can = r.mine ? [] : spares.filter(x => { const xd = dOf(x.design); return xd && g && xd.rarity === g.rarity && x.design !== r.give_design && (!w || x.design === w.id); });
      return `<div class="panel tr-offer"><div class="tr-who">${okImg(r.avatar_url) ? `<img src="${esc(r.avatar_url)}" alt="">` : '<i></i>'}<b>${r.mine ? 'Your offer' : esc(r.display_name)}</b>${r.handle && !r.mine ? `<small>@${esc(r.handle)}</small>` : ''}</div>
        <div class="tr-swap">${mini(g, '<em>Gives</em>')}<span class="tr-arrow">⇄</span>${w ? mini(w, '<em>Wants</em>') : `<div class="tmini tany"><b>Any ${g ? g.rarity : ''}</b><em>Wants</em></div>`}</div>
        ${r.mine ? `<button class="btn sm" data-cx="${r.id}">Cancel offer</button>` : can.length ? `<button class="btn go" data-ac="${r.id}">Trade</button>` : `<p class="hint" style="margin:0">${w ? `You need a spare ${esc(w.name)}.` : `You need a spare ${g ? g.rarity : ''} card.`}</p>`}</div>`; }).join('')
      : '<div class="panel"><p style="margin:0">No open offers yet. Be the first: offer one of your spares.</p></div>';
    B.querySelectorAll('[data-cx]').forEach(b => twoTap(b, 'Tap again to cancel', async () => { const { error } = await sb.rpc('cancel_offer', { p_offer: b.dataset.cx }); if (error) throw new Error(err(error)); toast('Offer cancelled'); board(); }));
    B.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const r = data.find(x => x.id === b.dataset.ac); pickGive(r, spares); });
  }
  function pickGive(r, spares) {
    const g = dOf(r.give_design), w = dOf(r.want_design);
    const can = spares.filter(x => { const xd = dOf(x.design); return xd && g && xd.rarity === g.rarity && x.design !== r.give_design && (!w || x.design === w.id); });
    B.innerHTML = `<button class="link" id="trBack">‹ Back to the board</button><h3>Pick the card you'll give</h3><div class="tr-grid">${can.map(x => `<div class="tr-pick" role="button" tabindex="0" data-i="${x.inst}" data-d="${x.design}">${mini(dOf(x.design), `<em>${x.copies} copies</em>`)}</div>`).join('')}</div><div id="trConfirm"></div>`;
    $('trBack').onclick = board;
    B.querySelectorAll('.tr-pick').forEach(p => p.onclick = () => {
      B.querySelectorAll('.tr-pick').forEach(x => x.classList.toggle('on', x === p));
      const mine = dOf(p.dataset.d);
      $('trConfirm').innerHTML = `<div class="panel tr-final"><div class="tr-swap">${mini(mine, '<em>You give</em>')}<span class="tr-arrow">⇄</span>${mini(g, '<em>You get</em>')}</div>
        <p class="hint">Both cards lock for 7 days after the trade. You keep at least one ${esc(mine.name)}.</p><button class="btn go" id="trGo">Trade</button></div>`;
      twoTap($('trGo'), 'Tap again to confirm the trade', async () => { const { error } = await sb.rpc('accept_trade', { p_offer: r.id, p_take: p.dataset.i });
        if (error) throw new Error(err(error));
        $('trConfirm').innerHTML = `<div class="panel tr-done"><div class="tr-swap done">${mini(g, '<em>New</em>')}</div><h3 style="margin:8px 0 0">Trade done</h3><p class="muted">${esc(g.name)} is in your album.</p></div>`;
        await refresh(); setTimeout(board, 2200); });
    });
  }
  function offer(pre) {
    const spares = mySpares();
    if (!spares.length) { B.innerHTML = '<div class="panel"><p style="margin:0">You have no spares to trade yet. Spares are extra copies of a card from opened packs (cards you just got in a trade stay locked for 7 days).</p></div>'; return; }
    B.innerHTML = `<h3>Pick a spare to offer</h3><div class="tr-grid">${spares.map(x => `<div class="tr-pick" role="button" tabindex="0" data-i="${x.inst}" data-d="${x.design}">${mini(dOf(x.design), `<em>${x.copies} copies</em>`)}</div>`).join('')}</div><div id="trWant"></div>`;
    const choose = p => {
      B.querySelectorAll('.tr-pick').forEach(x => x.classList.toggle('on', x === p));
      const g = dOf(p.dataset.d), same = designs.filter(d => d.rarity === g.rarity && d.id !== g.id);
      $('trWant').innerHTML = `<div class="panel"><label class="f" for="trW" style="margin-top:0">What do you want for it? (${g.rarity} only)</label>
        <select id="trW"><option value="">Any ${g.rarity} card</option>${same.map(d => `<option value="${d.id}">${String(d.num).padStart(3, '0')} · ${esc(d.name)}${mine[d.id] ? '' : ' (you need this)'}</option>`).join('')}</select>
        <button class="btn go" id="trPost" style="margin-top:12px;width:100%">Post offer</button><div class="err" id="trErr"></div></div>`;
      $('trPost').onclick = async () => { $('trPost').disabled = true; const { error } = await sb.rpc('create_offer', { p_give: p.dataset.i, p_want: $('trW').value || null });
        if (error) { $('trErr').textContent = err(error); $('trPost').disabled = false; return; } toast('Offer posted'); go2('mine'); };
    };
    B.querySelectorAll('.tr-pick').forEach(p => p.onclick = () => choose(p));
    if (pre) { const p = B.querySelector(`.tr-pick[data-d="${pre}"]`); if (p) choose(p); }
  }
  async function mineT() {
    B.innerHTML = escLoad();
    const { data, error } = await sb.rpc('my_trades'); if (error) return B.innerHTML = `<div class="panel"><p style="margin:0">${esc(err(error))}</p></div>`;
    const open = (data || []).filter(x => x.status === 'open'), done = (data || []).filter(x => x.status !== 'open');
    B.innerHTML = `<h3>Open offers</h3>${open.length ? open.map(x => `<div class="panel tr-offer"><div class="tr-swap">${mini(dOf(x.gave), '<em>Giving</em>')}<span class="tr-arrow">⇄</span>${x.want ? mini(dOf(x.want), '<em>Wants</em>') : `<div class="tmini tany"><b>Any ${(dOf(x.gave) || {}).rarity || ''}</b><em>Wants</em></div>`}</div><button class="btn sm" data-cx="${x.id}">Cancel offer</button></div>`).join('') : '<p class="hint">No open offers.</p>'}
      <h3>History</h3><ul class="wal-hist">${done.length ? done.map(x => `<li><span>${x.status === 'accepted' ? `Gave ${esc((dOf(x.gave) || {}).name || '')}, got ${esc((dOf(x.got) || {}).name || '')}` : `Cancelled: ${esc((dOf(x.gave) || {}).name || '')}`}<small>${x.status === 'accepted' && x.other ? 'with ' + esc(x.other) + ' · ' : ''}${new Date(x.at).toLocaleDateString('en-TT', { day: 'numeric', month: 'short' })}</small></span><b>${x.status === 'accepted' ? '⇄' : '×'}</b></li>`).join('') : '<li class="hint">No trades yet.</li>'}</ul>`;
    B.querySelectorAll('[data-cx]').forEach(b => twoTap(b, 'Tap again to cancel', async () => { const { error } = await sb.rpc('cancel_offer', { p_offer: b.dataset.cx }); if (error) throw new Error(err(error)); toast('Offer cancelled'); mineT(); }));
  }
  const fns = { board, offer: () => offer(focusDesign), mineT };
  const go2 = k => { t = k; o.querySelectorAll('#trSeg [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); (k === 'mine' ? fns.mineT : fns[k])(); };
  o.querySelectorAll('#trSeg [data-t]').forEach(b => b.onclick = () => go2(b.dataset.t));
  go2(t);
}
/* ---------- Booking (in the app; the JotForm stays as the backup) ---------- */
let bankCfg = null;
const KINDS = { hike: 'Hike', outing: 'Outing', race: 'Race day', challenge: 'Challenge day', run: 'Group run', social: 'Social', other: 'Event' };
const QS = { emergency: 'Emergency contact', swim: 'Can you swim?', food: 'Food allergies or dietary needs', health: 'Health conditions', pickup: 'Pickup ride and points', shirt: 'Shirt size' };
const evTitle = e => (e.name || '').split('·').pop().trim();
const ttDate = (d, o) => new Date(d).toLocaleString('en-TT', Object.assign({ timeZone: 'America/Port_of_Spain' }, o));
function logBooking(ref) { sb.auth.getSession().then(({ data: { session } }) => session && hofCall('logBooking', { token: session.access_token, ref }).catch(() => {})); }
async function openBooking(preEvent) {
  const o = openFull(`<div class="full-hd"><small>Escapaid</small><h2>Book</h2></div><div id="bk">${escLoad()}</div>`);
  const el = o.querySelector('#bk'), today = new Date().toISOString().slice(0, 10);
  const [ev, seas, mineB, held, sp] = await Promise.all([
    sb.from('events').select('*').gte('date', today).order('date'),
    sb.from('seasons').select('rules').eq('active', true).maybeSingle(),
    sb.from('event_bookings').select('event_id,status').in('status', ['submitted', 'paid', 'waitlist']),
    sb.from('redemptions').select('code,pct,event_id,status').eq('status', 'held'),
    sb.rpc('event_spots')]);
  if (ev.error || mineB.error) { el.innerHTML = `<div class="panel"><p style="margin:0">Bookings didn't load. Check your connection and try again. If it keeps happening, message us.</p><a class="btn go" style="margin-top:12px" href="https://ig.me/m/official.escapaid" target="_blank" rel="noopener">Message us on Instagram</a></div>`; return; }
  if (!bankCfg) hofCall('appConfig').then(c => { bankCfg = c; draw(); }).catch(() => {});
  const now = Date.now(), booked = new Set((mineB.data || []).map(b => b.event_id)), taken = {};
  (Array.isArray(sp.data) ? sp.data : []).forEach(x => taken[x.event_id] = x.taken);
  const all = (ev.data || []).filter(e => e.published !== false && (e.paid === false || e.price_public != null));
  const closed = e => (e.closes_at && new Date(e.closes_at).getTime() <= now);
  const full = e => e.capacity != null && (taken[e.id] || 0) >= e.capacity;
  const left = e => e.capacity != null ? Math.max(e.capacity - (taken[e.id] || 0), 0) : null;
  const pass = ((seas.data || {}).rules || {}).roamPass, member = hof.status === 'ACTIVE', a = profile.dob ? age(profile.dob) : 99;
  const day = d => new Date(d + 'T12:00:00').toLocaleDateString('en-TT', { weekday: 'short', day: 'numeric', month: 'short' });
  const money = n => 'TT$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);
  if (a < 16) { el.innerHTML = '<div class="panel"><p style="margin:0">Escapaid events are for ages 16 and over.</p></div>'; return; }
  if (!all.length) { el.innerHTML = '<div class="panel"><p style="margin:0">Nothing open for booking right now. New events land in the Calendar first.</p></div>'; return; }
  const open = e => !closed(e) && !booked.has(e.id);
  const bal = credits;
  const teamExec = ['founder', 'admin'].includes(staffRole) || (onTeam && !VOL_TITLES.includes(staffTitle));
  const S = { team: onTeam ? 'duty' : '', kind: 'hike', event: (all.find(e => e.id === preEvent) || all.find(open) || all[0]).id, option: 'hike', pct: '', mode: 'solo', file: null };
  const P = { full_name: profile.display_name || '', whatsapp: '', email: user.email || '', guardian: '', emergency: '', swim: '', allergies: '', health: '', pickup: '', shirt: '', friends: '', pass_holder: '', decl: false, terms: false, consent: true };
  /* Draft: if the phone reloads the app (common while switching to a bank app to pay, or picking a receipt photo),
     everything they filled in comes back, receipt included. Kept for 24 hours, cleared once the booking goes in. */
  const DK = 'bk_draft_' + user.id, DR = ls.get(DK, null);
  let restored = false;
  if (DR && Date.now() - DR.t < 864e5 && (!preEvent || DR.S.event === preEvent) && all.some(x => x.id === DR.S.event) && !booked.has(DR.S.event)) {
    Object.assign(S, DR.S, { file: null }); Object.assign(P, DR.P); restored = true;
    idbGet('bk_receipt_' + user.id).then(f => { if (f && f.blob && Date.now() - f.t < 864e5) { S.file = new File([f.blob], f.name, { type: f.type }); draw(); } }).catch(() => {});
  }
  const saveDraft = () => { try { ls.set(DK, { t: Date.now(), S: Object.assign({}, S, { file: null }), P }); ls.set('bk_open', { t: Date.now(), event: S.event }); } catch (e) {} };
  const E = () => all.find(x => x.id === S.event) || {};
  const rideFor = (e, t) => t === 0 && e.ride_only != null ? +e.ride_only : ((member ? (e.ride_member ?? e.ride_public) : e.ride_public) || 0); // ride on its own (no ticket) uses the ride-only price (patch 16)
  function price() {
    const e = E(), paid = e.paid !== false;
    let t = 0, rd = 0, disc = 0;
    if (S.kind === 'hike') { if (paid) t = (member ? (e.price_member ?? e.price_public) : e.price_public) || 0; if (S.option === 'ride') rd = (member ? (e.ride_member ?? e.ride_public) : e.ride_public) || 0;
      const h = (held.data || []).find(x => x.event_id === S.event); const pct = h ? h.pct : +S.pct || 0; if (e.credit_ok !== false) disc = Math.round(Math.min(t, 175) * pct) / 100;
      if (S.team && paid) { t = teamExec || S.team === 'duty' ? 0 : Math.min(t, e.team_price ?? 60); disc = 0; }
      if (S.option === 'ride') rd = rideFor(e, t); }
    else if (S.kind === 'pass') t = pass ? (member ? pass.member : pass.public) : 0;
    return { e, t, rd, disc, total: Math.max(t + rd - disc, 0) };
  }
  function draw() {
    const pr = price(), e = pr.e, q = e.questions || ['emergency', 'swim', 'food', 'health', 'pickup'], has = x => q.includes(x);
    if (S.kind !== 'hike' && !e.pass_ok) S.kind = 'hike';
    if (!has('pickup')) S.option = 'hike';
    const needPickup = has('pickup') && (S.kind !== 'hike' || S.option === 'ride'), h = (held.data || []).find(x => x.event_id === S.event);
    const tiers = LADDER.filter(([c]) => bal >= c), b = (bankCfg || {}).bank || {}, free = S.kind === 'guest' || pr.t + pr.rd === 0;
    const isClosed = closed(e), isBooked = booked.has(e.id), isFull = full(e), wait = isFull && e.waitlist !== false;
    let n = 1;
    const head = `<section class="bk-sec"><h3><span>${n++}</span>Your event</h3>
      <div class="bk-evs">${all.map(x => `<button data-e="${x.id}" class="bk-ev ${S.event === x.id ? 'on' : ''} ${closed(x) ? 'shut' : ''}"><small class="bk-k">${KINDS[x.kind] || 'Event'}</small><b>${esc(evTitle(x))}</b><small>${day(x.date)}</small><small>${esc(x.starts || 'Time TBA')}</small>${booked.has(x.id) ? '<em>Booked</em>' : closed(x) ? '<em class="cl">Closed</em>' : full(x) ? `<em class="cl">${x.waitlist !== false ? 'Waitlist' : 'Full'}</em>` : `<em>${x.paid === false ? 'Free' : money(member ? (x.price_member ?? x.price_public) : x.price_public)}</em>`}${left(x) !== null && !closed(x) && !full(x) && left(x) <= 10 ? `<small class="bk-left">${left(x)} place${left(x) === 1 ? '' : 's'} left</small>` : ''}</button>`).join('')}</div>
      ${e.place || e.info ? `<p class="hint">${e.place ? '<b>' + esc(e.place) + '.</b> ' : ''}${esc(e.info || '')}</p>` : ''}
`;
    if (isClosed || isBooked) {
      el.innerHTML = head + `<div class="bk-closed"><b>${isBooked ? 'You\'re booked on this one' : 'Bookings for ' + esc(evTitle(e)) + ' have closed'}</b><p>${isBooked ? 'See it in Me → My bookings.' : esc(e.closed_note || 'Thanks for the interest. Keep an eye on the Calendar and the community chat: the next one is never far away.')}</p>${isBooked ? '<button class="btn" id="bkMine">My bookings</button>' : `<a class="btn" href="${LINKS.wa}" target="_blank" rel="noopener">Community chat</a>`}</div></section>`;
      el.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { S.event = x.dataset.e; draw(); });
      if ($('bkMine')) $('bkMine').onclick = () => { o.querySelector('.full-x').click(); setTimeout(openMyBookings, 300); };
      return;
    }
    el.innerHTML = head + `
      ${e.closes_at ? `<p class="hint">Bookings close ${ttDate(e.closes_at, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}${e.capacity != null ? ', or sooner if places fill' : ''}.</p>` : ''}
      ${wait ? '<div class="bk-closed"><b>This one is full</b><p>Join the waitlist and we\'ll message you if a place opens. No payment until then.</p></div>' : ''}
      ${onTeam && S.kind === 'hike' && e.paid !== false && !wait ? `<div class="bk-team"><b>You're on the team</b><div class="bk-kinds">${[['duty', 'On duty'], ['guest', 'Coming as a guest']].map(([k, l]) => `<button data-tm="${k}" class="${S.team === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <p class="hint">${S.team === 'duty' ? 'Working this hike (sweep, check-in, first aid, photos). Entry is free' + (teamExec ? '.' : ' and it counts toward your events this month.') : teamExec ? 'Execs come free either way.' : 'Coming for yourself at the team price.'} Rides are paid as normal. Team prices are never shown to the public.</p></div>` : ''}
      ${e.pass_ok && pass && !wait ? `<div class="bk-kinds">${[['hike', 'Single ticket'], ['pass', 'Roam Pass'], ['guest', 'Roam Pass guest']].map(([k, l]) => `<button data-k="${k}" class="${S.kind === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        ${S.kind === 'pass' ? `<p class="hint">4 hikes for you, or 1 hike for you plus ${pass.friends} friends. Rides included. Using all 4? Pick the first one you're coming to.</p>` : S.kind === 'guest' ? '<p class="hint">A friend bought a Roam Pass and added you. No payment needed.</p>' : ''}` : ''}
      ${S.kind === 'hike' && has('pickup') && !wait ? `<div class="bk-opts">${[['hike', e.kind === 'hike' ? 'Hike only' : 'Ticket only', pr.t || 0], ['ride', 'With pickup ride', (pr.t || 0) + rideFor(e, pr.t || 0)]].map(([k, l, v]) => `<button data-o="${k}" class="${S.option === k ? 'on' : ''}"><b>${l}</b><em>${e.paid === false && !v ? 'Free' : money(v)}</em></button>`).join('')}</div>` : ''}
      ${S.kind === 'pass' ? `<div class="bk-opts">${[['solo', 'Just me', '4 hikes'], ['friends', 'Me + friends', `1 hike, up to ${pass.friends} friends`]].map(([k, l, v]) => `<button data-m="${k}" class="${S.mode === k ? 'on' : ''}"><b>${l}</b><em>${v}</em></button>`).join('')}</div>
        ${S.mode === 'friends' ? `<label class="f" for="bFriends">Your friends' names</label><input id="bFriends" value="${esc(P.friends)}" placeholder="Each friend books in the app as a Roam Pass guest">` : ''}` : ''}
      ${S.kind === 'guest' ? `<label class="f" for="bHolder">Pass holder's full name</label><input id="bHolder" value="${esc(P.pass_holder)}" placeholder="The friend who bought the Roam Pass">` : ''}
      ${e.paid !== false ? `<p class="bk-mem">${member ? 'HOF member price applied' : 'Standard price. HOF members get member prices once their card is linked in the HOF tab.'}</p>` : ''}
    </section>
    <section class="bk-sec"><h3><span>${n++}</span>About you</h3>
      <label class="f" for="bName">Full name</label><input id="bName" value="${esc(P.full_name)}" autocomplete="name">
      <label class="f" for="bWa">WhatsApp number</label><input id="bWa" value="${esc(P.whatsapp)}" inputmode="tel" autocomplete="tel" placeholder="(868) 000-0000">
      <label class="f" for="bEm">Email</label><input id="bEm" value="${esc(P.email)}" inputmode="email" autocomplete="email">
      ${a < 18 ? `<label class="f" for="bGu">Parent or guardian's full name</label><input id="bGu" value="${esc(P.guardian)}"><p class="hint">You're 16 or 17, so a parent or guardian completes this booking with you.</p>` : ''}
      ${has('emergency') ? `<label class="f" for="bEmg">Emergency contact (name, relationship, number)</label><input id="bEmg" value="${esc(P.emergency)}">` : ''}
      ${has('swim') ? `<label class="f">Can you swim?</label><div class="bk-chips">${['Yes', 'A little', 'No'].map(v => `<button data-sw="${v}" class="${P.swim === v ? 'on' : ''}">${v}</button>`).join('')}</div>` : ''}
      ${has('shirt') ? `<label class="f">Shirt size</label><div class="bk-chips">${['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'].map(v => `<button data-sh="${v}" class="${P.shirt === v ? 'on' : ''}">${v}</button>`).join('')}</div>` : ''}
      ${has('food') ? `<label class="f" for="bAl">Food allergies or dietary needs</label><input id="bAl" value="${esc(P.allergies)}" placeholder="None, or tell us">` : ''}
      ${has('health') ? `<label class="f" for="bHe">Health conditions we should know about</label><input id="bHe" value="${esc(P.health)}" placeholder="None, or tell us"><p class="hint">Kept private and used only for your safety.</p>` : ''}
      <label class="chk"><input type="checkbox" id="bDecl" ${P.decl ? 'checked' : ''}><span>My details are true, and I'll tell Escapaid if anything changes before the day.</span></label>
    </section>
    ${needPickup ? `<section class="bk-sec"><h3><span>${n++}</span>Getting there</h3><label class="f" for="bPu">Pickup point</label><select id="bPu"><option value="">Pick one</option>${(e.pickups || []).map(x => `<option ${P.pickup === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><p class="hint">Pickup times and what to bring are shared in the community chat after booking.</p></section>` : ''}
    ${S.kind === 'hike' && !wait && !onTeam && pr.t > 0 && e.credit_ok !== false && (h || tiers.length) ? `<section class="bk-sec"><h3><span>★</span>Use your credits</h3>${h ? `<p>Your <b>${h.pct}% off</b> reward (${esc(h.code)}) is applied.</p>` : `<select id="bPct"><option value="">No reward this time</option>${tiers.slice().reverse().map(([c, p]) => `<option value="${p}" ${+S.pct === p ? 'selected' : ''}>${p}% off · uses ${c} credits · save ${money(Math.min(pr.t, 175) * p / 100)}</option>`).join('')}</select><p class="hint">You have ${bal} credits. On the ticket only${has('pickup') ? '; the ride stays full price' : ''}.</p>`}</section>` : ''}
    ${!free && !wait ? `<section class="bk-sec"><h3><span>${n++}</span>Payment</h3>
      <div class="bk-bank">${bankCfg ? `<b>Bank transfer</b><dl><dt>Account name</dt><dd>${esc(b.name)}</dd><dt>Bank</dt><dd>${esc(b.bank)}${b.branch ? ', ' + esc(b.branch) : ''}</dd><dt>Account type</dt><dd>${esc(b.type)}</dd><dt>Account number</dt><dd><button class="link" id="bCopy">${esc(b.number)}</button></dd><dt>Currency</dt><dd>${esc(b.currency || 'TTD')}</dd><dt>Reference</dt><dd>${esc(P.full_name || 'Your name')}, ${S.kind === 'pass' ? 'Roam Pass' : esc(evTitle(e))}</dd></dl><p class="hint">Payments only go to Escapaid Health and Wellness Ltd. We will never ask you to pay a person.</p>` : escLoad('Loading payment details')}</div>
      <label class="f" for="bRc">Payment receipt</label><input type="file" id="bRc" accept="image/*,application/pdf">${S.file ? `<p class="hint">Attached: ${esc(S.file.name)}</p>` : ''}</section>` : ''}
    <section class="bk-sec"><label class="chk"><input type="checkbox" id="bTerms" ${P.terms ? 'checked' : ''}><span>I agree to the <a href="${(bankCfg || {}).terms || '#'}" target="_blank" rel="noopener">Escapaid and HOF Terms and Conditions</a>.</span></label>
      <label class="chk"><input type="checkbox" id="bCons" ${P.consent ? 'checked' : ''}><span>Photos and videos of me can be used for recaps and socials. (Opt out any time by messaging @official.escapaid.)</span></label>
      ${!free ? '<p class="hint">Places are confirmed in order of payment. Cancel up to 72 hours before for a full refund. If Escapaid moves or cancels an event, you get a full refund or credit.</p>' : ''}</section>
    <div class="bk-bar"><div class="bk-sum">${wait ? '<b>Waitlist</b><small>No payment until a place opens</small>' : free ? `<b>Free</b><small>${S.kind === 'guest' ? 'Roam Pass guest' : 'No payment needed'}</small>` : `${pr.disc ? `<small><s>${money(pr.t + pr.rd)}</s> · reward −${money(pr.disc)}</small>` : `<small>${S.kind === 'pass' ? 'Roam Pass' : S.option === 'ride' ? `Ticket ${money(pr.t)} + ride ${money(pr.rd)}` : 'Ticket'}</small>`}<b>${money(pr.total)}</b>`}</div><button class="btn go" id="bGo">${wait ? 'Join the waitlist' : 'Book my place'}</button></div><div class="err" id="bErr"></div>`;
    const keep = () => { ['full_name:bName', 'whatsapp:bWa', 'email:bEm', 'guardian:bGu', 'emergency:bEmg', 'allergies:bAl', 'health:bHe', 'pickup:bPu', 'friends:bFriends', 'pass_holder:bHolder'].forEach(x => { const [k, id] = x.split(':'); if ($(id)) P[k] = $(id).value; });
      ['decl:bDecl', 'terms:bTerms', 'consent:bCons'].forEach(x => { const [k, id] = x.split(':'); if ($(id)) P[k] = $(id).checked; }); if ($('bPct')) S.pct = $('bPct').value; saveDraft(); };
    const re = () => { keep(); const y = o.scrollTop; draw(); o.scrollTop = y; };
    el.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { S.kind = x.dataset.k; re(); });
    el.querySelectorAll('[data-tm]').forEach(x => x.onclick = () => { S.team = x.dataset.tm; re(); });
    el.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { S.event = x.dataset.e; S.pct = ''; re(); });
    el.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { S.option = x.dataset.o; re(); });
    el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { S.mode = x.dataset.m; re(); });
    el.querySelectorAll('[data-sw]').forEach(x => x.onclick = () => { P.swim = x.dataset.sw; re(); });
    el.querySelectorAll('[data-sh]').forEach(x => x.onclick = () => { P.shirt = x.dataset.sh; re(); });
    if ($('bPct')) $('bPct').onchange = re; if ($('bName')) $('bName').onchange = re;
    if ($('bRc')) $('bRc').onchange = ev2 => { S.file = ev2.target.files[0] || null; if (S.file && S.file.size < 8e6) idbSet('bk_receipt_' + user.id, { t: Date.now(), name: S.file.name, type: S.file.type, blob: S.file }).catch(() => {}); re(); };
    if ($('bCopy')) $('bCopy').onclick = () => copyTxt(b.number);
    $('bGo').onclick = async () => { keep(); const er = m => { $('bErr').textContent = m; $('bErr').scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      if (!P.full_name || !P.whatsapp) return er('Fill in your name and WhatsApp.');
      if (has('emergency') && !P.emergency) return er('Add an emergency contact.');
      if (has('swim') && !P.swim) return er('Tell us if you can swim.');
      if (has('shirt') && !P.shirt) return er('Pick your shirt size.');
      if (!P.decl) return er('Tick the declaration.');
      if (needPickup && !P.pickup) return er('Pick your pickup point.');
      if (!free && !wait && !S.file) return er('Upload your payment receipt.');
      if (!P.terms) return er('Please agree to the terms.');
      const btn = $('bGo'); btn.disabled = true; btn.textContent = wait ? 'Joining…' : 'Booking…';
      try {
        let path = null;
        if (S.file && !wait) { if (S.file.size > 8e6) throw new Error('That receipt is too big. Try a screenshot.'); const ext = (S.file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
          path = `${user.id}/${Date.now()}.${ext}`; const up = await sb.storage.from('receipts').upload(path, S.file, { contentType: S.file.type || ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf' })[ext] || 'image/jpeg' }); if (up.error) throw new Error('The receipt didn\'t upload. Check your signal and try again.'); }
        const { data, error } = await sb.rpc('book_event', { p: Object.assign({}, P, { team: S.kind === 'hike' && onTeam ? S.team : null, kind: S.kind, event_id: S.event, option: S.option, pass_mode: S.kind === 'pass' ? S.mode : null, member, member_no: member ? hof.id : null, pct: wait ? null : S.pct || null, redemption_code: h && !wait ? h.code : null, receipt_path: path, waitlist: wait }) });
        if (error) throw new Error(error.message.replace(/^.*?:\s/, ''));
        logBooking(data.ref); ls.set(DK, null); ls.set('bk_open', null); idbSet('bk_receipt_' + user.id, null).catch(() => {}); await refresh();
        const thanks = data.status === 'waitlist' ? 'You\'re on the waitlist. If a place opens, the team will message you on WhatsApp with what to pay.'
          : e.thanks || (free ? 'Your place is saved. See you out there.' : 'Your booking is in. The team checks your receipt and confirms your place, in order of payment.');
        el.innerHTML = `<div class="bk-done"><div class="bk-tick">✓</div><h2>${data.status === 'waitlist' ? 'You\'re on the list' : 'You\'re booked in'}</h2><p><b>${esc(evTitle(e))}</b> · ${day(e.date)} · ${esc(e.starts || 'Time TBA')}</p><p>Booking <b>${esc(data.ref)}</b>${!free && data.status !== 'waitlist' ? ` · ${money(+data.total)}` : ''}</p><p class="muted">${esc(thanks)}${needPickup ? ' Pickup times and what to bring go out in the community chat.' : ''}</p>
          <a class="btn go" href="${LINKS.wa}" target="_blank" rel="noopener">Join the community chat</a><button class="btn" id="bMine" style="margin-top:8px">My bookings</button><div id="bPush" style="margin-top:12px;text-align:left"></div></div>`;
        mySub().then(sb2 => { if (!sb2) renderPushPanel($('bPush')); });
        $('bMine').onclick = () => { o.querySelector('.full-x').click(); setTimeout(openMyBookings, 300); };
      } catch (x) { er(x.message); btn.disabled = false; btn.textContent = wait ? 'Join the waitlist' : 'Book my place'; }
    };
  }
  draw();
  /* typing, leaving the app (to pay) and closing the page all save the draft; closing the panel means they're done with it */
  let dt = null; el.addEventListener('input', () => { clearTimeout(dt); dt = setTimeout(() => { const y = o.scrollTop; keepOnly(); o.scrollTop = y; }, 400); });
  const keepOnly = () => { ['full_name:bName', 'whatsapp:bWa', 'email:bEm', 'guardian:bGu', 'emergency:bEmg', 'allergies:bAl', 'health:bHe', 'pickup:bPu', 'friends:bFriends', 'pass_holder:bHolder'].forEach(x => { const [k, id] = x.split(':'); if ($(id)) P[k] = $(id).value; });
    ['decl:bDecl', 'terms:bTerms', 'consent:bCons'].forEach(x => { const [k, id] = x.split(':'); if ($(id)) P[k] = $(id).checked; }); if ($('bPct')) S.pct = $('bPct').value; saveDraft(); };
  const onHide = () => { if (document.hidden && o.isConnected) keepOnly(); };
  document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', keepOnly);
  saveDraft();
  o.querySelector('.full-x').addEventListener('click', () => { ls.set('bk_open', null); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', keepOnly); });
  if (restored) setTimeout(() => toast('Picked up where you left off.'), 500);
}
/* tiny IndexedDB store, so a chosen receipt photo survives the app being reloaded */
function idbOpen() { return new Promise((res, rej) => { const r = indexedDB.open('escapaid', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbSet(k, v) { const d = await idbOpen(); return new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); v == null ? t.objectStore('kv').delete(k) : t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function idbGet(k) { const d = await idbOpen(); return new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function openMyBookings() {
  markBookingsSeen();
  const o = openFull(`<div class="full-hd"><small>Escapaid</small><h2>My bookings</h2></div><div id="mb">${escLoad()}</div>`);
  const { data, error } = await sb.from('event_bookings').select('ref,kind,option,pass_mode,total,discount,status,pickup,created_at,events(name,date,starts)').order('created_at', { ascending: false });
  const el = o.querySelector('#mb'); if (error) { el.innerHTML = '<div class="panel"><p style="margin:0">Bookings in the app switch on soon.</p></div>'; return; }
  const lab = { submitted: 'Checking payment', paid: 'Confirmed', cancelled: 'Cancelled', refunded: 'Refunded', waitlist: 'Waitlist' };
  el.innerHTML = (data || []).length ? data.map(b => `<div class="panel reg-card"><div class="row sp"><b>${b.kind === 'pass' ? 'Roam Pass' : esc(((b.events || {}).name || '').split('·').pop().trim())}</b><span class="chip ${b.status === 'paid' ? 'active' : b.status === 'submitted' ? 'pend' : 'inactive'}">${lab[b.status]}</span></div>
    <div class="muted">${b.events ? (b.events.date + ' · ' + esc(b.events.starts || 'Time TBA')) : ''}${b.kind === 'hike' ? ' · ' + (b.option === 'ride' ? 'Hike + ride' : 'Hike only') : b.kind === 'guest' ? ' · Roam Pass guest' : ''}${b.pickup ? ' · ' + esc(b.pickup) : ''}</div>
    <div class="muted">${esc(b.ref)}${b.kind !== 'guest' ? ' · TT$' + (+b.total) : ''}${+b.discount ? ' (reward −TT$' + (+b.discount) + ')' : ''}</div>
    ${['submitted', 'paid', 'waitlist'].includes(b.status) && b.events ? `<button class="link" data-cb="${esc(b.ref)}" style="margin-top:6px">Cancel booking</button>` : ''}</div>`).join('') : '<div class="panel"><p style="margin:0">No bookings yet.</p></div>';
  el.querySelectorAll('[data-cb]').forEach(b => twoTap(b, 'Tap again to cancel', async () => { const { error } = await sb.rpc('cancel_booking', { p_ref: b.dataset.cb }); if (error) throw new Error(error.message.replace(/^.*?:\s/, '') || friendly(error)); toast('Booking cancelled. The team will refund you.'); await refresh(); o.querySelector('.full-x').click(); setTimeout(openMyBookings, 300); }));
}
/* ---------- Staff > Events: add and edit events (founder and execs) ---------- */
async function renderEvents(el) {
  el.innerHTML = escLoad('Loading events');
  const { data, error } = await sb.from('events').select('*').order('date', { ascending: false });
  if (error) { el.innerHTML = `<div class="panel"><p style="margin:0">${esc(error.message)}</p></div>`; return; }
  const today = new Date().toISOString().slice(0, 10), up = (data || []).filter(e => e.date >= today).reverse(), past = (data || []).filter(e => e.date < today);
  const card = e => `<button class="ev-row" data-ed="${e.id}"><span class="ev-d"><b>${new Date(e.date + 'T12:00:00').getDate()}</b><small>${new Date(e.date + 'T12:00:00').toLocaleDateString('en-TT', { month: 'short' })}</small></span><span class="ev-m"><b>${esc(evTitle(e))}</b><small>${KINDS[e.kind] || 'Event'}${e.season_id ? ' · Born to Roam' : ''} · ${e.paid === false ? 'Free' : e.price_public != null ? 'TT$' + e.price_public : 'no price yet'}${e.published === false ? ' · hidden' : ''}</small></span><i>Edit ›</i></button>`;
  el.innerHTML = `<button class="btn go" id="evNew" style="width:100%;margin-bottom:12px">+ New event</button>
    <h3>Upcoming</h3>${up.length ? up.map(card).join('') : '<p class="hint">Nothing upcoming.</p>'}
    ${past.length ? `<details style="margin-top:12px"><summary class="muted">Past events (${past.length})</summary>${past.map(card).join('')}</details>` : ''}`;
  $('evNew').onclick = () => openEventEditor(null, () => renderEvents(el));
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => openEventEditor((data || []).find(e => e.id === b.dataset.ed), () => renderEvents(el)));
}
function openEventEditor(e, done) {
  e = e || { kind: 'hike', paid: true, waitlist: true, credit_ok: true, pass_ok: false, published: true, questions: ['emergency', 'swim', 'food', 'health', 'pickup'], pickups: [] };
  const q = e.questions || [], local = iso => { if (!iso) return ''; const d = new Date(iso); const t = new Date(d.getTime() - 4 * 3600e3); return t.toISOString().slice(0, 16); };
  const o = openFull(`<div class="full-hd"><small>Staff</small><h2>${e.id ? 'Edit event' : 'New event'}</h2></div>
    <div class="bk-sec"><h3><span>1</span>The event</h3>
      <label class="f" for="eName">Name</label><input id="eName" value="${esc(e.name || '')}" placeholder="e.g. Born to Roam Pt. 3 · Rio Seco">
      <label class="f" for="eKind">Type</label><select id="eKind">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${e.kind === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <div class="row"><div style="flex:1"><label class="f" for="eDate">Date</label><input id="eDate" type="date" value="${e.date || ''}"></div><div style="flex:1"><label class="f" for="eStart">Start time</label><input id="eStart" value="${esc(e.starts || '')}" placeholder="7:00 AM"></div></div>
      <label class="f" for="ePlace">Where</label><input id="ePlace" value="${esc(e.place || '')}" placeholder="e.g. Blanchisseuse">
      <label class="f" for="eInfo">What's included / short note</label><textarea id="eInfo" rows="3">${esc(e.info || '')}</textarea>
      <label class="f" for="eMis">Mission (optional)</label><textarea id="eMis" rows="2" maxlength="160" placeholder="e.g. Get your shot of the cove, post it and tag @official.escapaid on Instagram.">${esc(e.mission || '')}</textarea>
      <p class="hint">Shows on the event and on the Born to Roam map.${'proofs' in ctl ? '' : ' Reward it with a win pack in Staff › Check-in.'}</p><div id="eRwBox"></div>
      <label class="chk"><input type="checkbox" id="eBtr" ${e.season_id ? 'checked' : ''}><span>Born to Roam Season 1 hike (Trail Card stamp and Wild Card packs at check-in)</span></label>
      <label class="chk"><input type="checkbox" id="ePub" ${e.published !== false ? 'checked' : ''}><span>Show in the Calendar and Book</span></label></div>
    <div class="bk-sec"><h3><span>2</span>Price</h3>
      <label class="chk"><input type="checkbox" id="ePaid" ${e.paid !== false ? 'checked' : ''}><span>Paid event</span></label>
      <div class="row" id="ePrices"><div style="flex:1"><label class="f" for="eP1">Standard (TT$)</label><input id="eP1" inputmode="decimal" value="${e.price_public ?? ''}"></div><div style="flex:1"><label class="f" for="eP2">HOF members (TT$)</label><input id="eP2" inputmode="decimal" value="${e.price_member ?? ''}"></div></div>
      <label class="chk"><input type="checkbox" id="eCred" ${e.credit_ok !== false ? 'checked' : ''}><span>Credit rewards can be used</span></label>
      <label class="chk"><input type="checkbox" id="ePass" ${e.pass_ok ? 'checked' : ''}><span>Roam Pass can be used</span></label></div>
    <div class="bk-sec"><h3><span>3</span>Getting there</h3>
      <label class="chk"><input type="checkbox" id="eRide" ${q.includes('pickup') ? 'checked' : ''}><span>Offer a pickup ride</span></label>
      <div id="eRideBox"><div class="row"><div style="flex:1"><label class="f" for="eR1">Ride, standard (TT$)</label><input id="eR1" inputmode="decimal" value="${e.ride_public ?? ''}"></div><div style="flex:1"><label class="f" for="eR2">Ride, members (TT$)</label><input id="eR2" inputmode="decimal" value="${e.ride_member ?? ''}"></div></div>
      <label class="f" for="eR3">Ride only, no ticket (TT$)</label><input id="eR3" inputmode="decimal" value="${e.ride_only ?? 100}"><p class="hint">What anyone who only takes the ride pays, like execs and volunteers on duty.</p>
      <label class="f" for="ePick">Pickup points (one per line)</label><textarea id="ePick" rows="4">${esc((e.pickups || []).join('\n'))}</textarea></div></div>
    <div class="bk-sec"><h3><span>4</span>Places and closing</h3>
      <label class="f" for="eClose">Bookings close</label><input id="eClose" type="datetime-local" value="${local(e.closes_at)}">
      <div class="row"><div style="flex:1"><label class="f" for="eCap">Places (blank = no limit)</label><input id="eCap" inputmode="numeric" value="${e.capacity ?? ''}"></div></div>
      <label class="chk"><input type="checkbox" id="eWait" ${e.waitlist !== false ? 'checked' : ''}><span>Waitlist when full</span></label>
      <div class="row"><div style="flex:1"><label class="f" for="eTP">Team price, off duty (TT$)</label><input id="eTP" inputmode="decimal" value="${e.team_price ?? 60}"></div><div style="flex:1"><label class="f" for="eTC">Team duty spots (blank = open)</label><input id="eTC" inputmode="numeric" value="${e.team_cap ?? ''}"></div></div>
      <p class="hint">Only the team sees these. Execs come free; volunteers come free on duty and pay the team price as guests. Anyone with no ticket pays the ride-only price.</p></div>
    <div class="bk-sec"><h3><span>5</span>Questions to ask</h3>${['emergency', 'swim', 'food', 'health', 'shirt'].map(k => `<label class="chk"><input type="checkbox" data-q="${k}" ${q.includes(k) ? 'checked' : ''}><span>${QS[k]}</span></label>`).join('')}
      <p class="hint">Name, WhatsApp, email, the declaration, terms and photo consent are always asked.</p></div>
    <div class="bk-sec"><h3><span>6</span>Messages</h3>
      <label class="f" for="eThx">Thank-you message after booking (blank = standard)</label><textarea id="eThx" rows="3">${esc(e.thanks || '')}</textarea>
      <label class="f" for="eShut">Message once bookings close (blank = standard)</label><textarea id="eShut" rows="3">${esc(e.closed_note || '')}</textarea></div>
    ${'proofs' in ctl ? '<div class="bk-sec" id="eCard"></div>' : ''}
    <button class="btn go" id="eSave" style="width:100%">Save event</button><div class="err" id="eErr"></div>`);
  const sync = () => { $('ePrices').style.display = $('ePaid').checked ? '' : 'none'; $('eRideBox').style.display = $('eRide').checked ? '' : 'none'; };
  $('ePaid').onchange = sync; $('eRide').onchange = sync; sync();
  let saveCard = null; if ('proofs' in ctl) missionLib().then(() => { if (o.isConnected) saveCard = EscStaffMission.editor($('eRwBox'), $('eCard'), e); }, () => {});   // what the mission earns, and the location card (staffmission.js)
  $('eSave').onclick = async () => {
    const qs = [...o.querySelectorAll('[data-q]')].filter(x => x.checked).map(x => x.dataset.q); if ($('eRide').checked) qs.push('pickup');
    const cl = $('eClose').value;
    const p = { id: e.id || '', name: $('eName').value.trim(), kind: $('eKind').value, date: $('eDate').value, starts: $('eStart').value.trim(), place: $('ePlace').value.trim(), info: $('eInfo').value.trim(),
      season_id: $('eBtr').checked ? (e.season_id || 1) : '', published: $('ePub').checked, paid: $('ePaid').checked,
      price_public: $('ePaid').checked ? $('eP1').value.trim() : '', price_member: $('ePaid').checked ? $('eP2').value.trim() : '',
      ride_public: $('eRide').checked ? $('eR1').value.trim() : '', ride_member: $('eRide').checked ? $('eR2').value.trim() : '',
      pickups: $('eRide').checked ? $('ePick').value.split('\n').map(x => x.trim()).filter(Boolean) : [],
      closes_at: cl ? cl + ':00-04:00' : '', capacity: $('eCap').value.trim(), waitlist: $('eWait').checked, questions: qs,
      credit_ok: $('eCred').checked, pass_ok: $('ePass').checked, thanks: $('eThx').value.trim(), closed_note: $('eShut').value.trim() };
    if (!p.name || !p.date) return $('eErr').textContent = 'Add a name and a date.';
    if (p.paid && !p.price_public) return $('eErr').textContent = 'Add the standard price, or untick Paid event.';
    $('eSave').disabled = true;
    const { data: savedId, error } = await sb.rpc('staff_save_event', { p });
    if (!error && (savedId || e.id)) { const tr = await sb.rpc('staff_save_event_team', { p_id: savedId || e.id, p_price: +$('eTP').value || 60, p_cap: +$('eTC').value || 0 }); if (tr.error && !/staff_save_event_team/.test(tr.error.message)) toast(tr.error.message);
      if ($('eRide').checked) { const rr = await sb.rpc('staff_save_event_ride', { p_id: savedId || e.id, p_price: $('eR3').value.trim() === '' ? null : +$('eR3').value }); if (rr.error) toast(/staff_save_event_ride/.test(rr.error.message) ? 'Ride-only price not saved: run patch-16.sql in Supabase.' : rr.error.message); }
      const mr = await sb.rpc('staff_save_event_mission', { p_id: savedId || e.id, p_mission: $('eMis').value.trim() }); if (mr.error) toast(/staff_save_event_mission/.test(mr.error.message) ? 'Mission not saved: run patch-15.sql in Supabase.' : mr.error.message); }
    if (error) { $('eErr').textContent = /staff_save_event/.test(error.message) ? 'Run patch-7.sql in Supabase to turn this on.' : error.message.replace(/^.*?:\s/, ''); $('eSave').disabled = false; return; }
    const cardErr = saveCard ? await saveCard(savedId || e.id) : ''; if (cardErr) { $('eErr').textContent = 'The event is saved. ' + cardErr; $('eSave').disabled = false; e.id = savedId || e.id; done && done(); return; }
    toast('Event saved'); o.querySelector('.full-x').click();
    sb.from('events').select('*').order('date').then(r => { calEvents = (r.data || []).filter(x => x.published !== false); });
    done && done();
  };
}
/* ---------- Push notifications ---------- */
const PUSH_FN = 'https://spzynrujiehnarhvolzf.supabase.co/functions/v1/push';
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushOK = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function mySub() { try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch (e) { return null; } }
async function enablePush() {
  if (isIOS && !standalone()) throw new Error('On iPhone and iPad, first add Escapaid to your Home Screen (Share → Add to Home Screen), open it from there, then turn notifications on.');
  if (!pushOK()) throw new Error('This browser can\'t show notifications. Try Chrome, Edge or Firefox, or the Home Screen app on iPhone and iPad.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Notifications are blocked. Allow them for Escapaid in ' + (isIOS ? 'Settings → Notifications → Escapaid' : 'your browser\'s site settings') + ', then try again.');
  const r = await fetch(PUSH_FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'key' }) });
  const { key } = await r.json(); if (!key) throw new Error('Notifications switch on soon.');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
  const j = sub.toJSON();
  const { error } = await sb.from('push_subs').upsert({ user_id: user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
  if (error) throw new Error(/push_subs/.test(error.message) ? 'Notifications switch on soon.' : friendly(error));
  return true;
}
async function renderPushPanel(el) {
  if (!el) return;
  const sub = await mySub(), on = !!sub && Notification.permission === 'granted';
  let row = null; if (on) { const r = await sb.from('push_subs').select('esc,hof').eq('endpoint', sub.endpoint).maybeSingle(); row = r.data; }
  el.innerHTML = `<div class="panel push-p"><div class="row sp"><b>Notifications</b>${on && row ? '<span class="chip active">ON</span>' : ''}</div>
    ${on && row ? `<p class="muted" style="margin:6px 0 10px">On this device. Choose what you get:</p>
      <label class="chk"><input type="checkbox" id="pEsc" ${row.esc ? 'checked' : ''}><span>Escapaid: bookings, check-ins, packs, trades, hike reminders</span></label>
      <label class="chk"><input type="checkbox" id="pHof" ${row.hof ? 'checked' : ''}><span>HOF: membership, dues and club updates</span></label>`
    : `<p class="muted" style="margin:6px 0 12px">Get a heads-up when you're confirmed, when packs land, when a trade goes through and before every hike.${isIOS && !standalone() ? ' On iPhone and iPad, add Escapaid to your Home Screen first.' : ''}</p><button class="btn go" id="pOn" style="width:100%">Turn on notifications</button>`}<div class="err" id="pErr"></div></div>`;
  if ($('pOn')) focusOnce($('pOn'), 'push');
  if ($('pOn')) $('pOn').onclick = async () => { $('pOn').disabled = true; try { await enablePush(); toast('Notifications are on'); renderPushPanel(el); } catch (e) { $('pErr').textContent = e.message; $('pOn').disabled = false; } };
  const upd = async () => { await sb.from('push_subs').update({ esc: $('pEsc').checked, hof: $('pHof').checked }).eq('endpoint', sub.endpoint); toast('Saved'); };
  if ($('pEsc')) { $('pEsc').onchange = upd; $('pHof').onchange = upd; }
}
function handleGo(q) {
  const p = new URLSearchParams(q || ''), go = p.get('go'); if (!go) return;
  if (p.get('from') === 'w') ls.set('cal_from', 'weekend');
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  if (go === 'registry' && isStaff) { const sc = p.get('sec'); reg.secs = reg.secs || {}; if (sc === 'bookings' || sc === 'credits') { staffSub = sc === 'bookings' ? 'events' : 'people'; reg.secs[staffSub] = sc; } else if (sc === 'members' || sc === 'accounts') { staffSub = 'people'; reg.secs.people = 'everyone'; } else staffSub = 'todo'; setView('staff'); }
  else if (go === 'tip') { setView('cal'); setTimeout(async () => ctl.tips ? sendIn(p.get('mine') === '1', p.get('shared') ? await sharedIn() : null) : toast('This switches on soon. For now, message us on Instagram.'), 300); }
  else if (go === 'sentin' && ['founder', 'admin'].includes(staffRole)) { window.__calTab = 'sent'; reg.secs = reg.secs || {}; reg.secs.events = 'calendar'; staffSub = 'events'; setView('staff'); }
  else if (go === 'roambook') { setView('roam'); openBook({ add: p.get('add') === '1' }); }
  else if (go === 'meet') bookOpen() ? meetBook(true).catch(() => toast('No connection. Try again in a moment.')) : 0;
  else if (go === 'post') { setView('social'); cardsOpen() && cardsLib().then(C => C.open(), () => {}); }
  else if (go === 'board') { setView('social'); setTimeout(openEscBoard, 120); }
  else if (go === 'gift') openGift(true).catch(() => toast('No connection. Try again in a moment.'));
  else if (go === 'missions' && ['founder', 'admin'].includes(staffRole)) staffGo('missions');
  else if (go === 'routine' && isStaff) { setView('staff'); setTimeout(openRoutine, 80); }
  else if (go === 'bookings') openMyBookings();
  else if (go === 'activity') { setView('me'); loadSocial().then(() => window.EscSocial && EscSocial.open()); }
  else if (go === 'book') openBooking(p.get('ev') || undefined);
  else if (go === 'packs' || go === 'cards' || go === 'roam' || go === 'hof' || go === 'cal' || go === 'me') { setView(go === 'cards' ? 'album' : go === 'packs' ? 'packs' : go); if (['packs', 'cards', 'roam'].includes(go) && liveAt && Date.now() - liveAt > 15000) refresh().then(() => { liveAt = Date.now(); return loadRewards(); }, () => {}); }
  else if (go === 'wallet') openWallet();
  else if (go === 'safety' && ['founder', 'admin'].includes(staffRole)) { reg.secs = reg.secs || {}; reg.secs.people = 'safety'; staffSub = 'people'; setView('staff'); }
  if (go === 'cal' && /^\d{4}-\d\d-\d\d$/.test(p.get('on') || '')) setTimeout(async () => { const id = p.get('ls'); if (p.get('save') === '1' && id && !saves[id] && calList.some(l => l.id === id)) { const e = await savePlan(id); if (!e) toast('Saved to your plans'); } openOn(p.get('on'), id); }, 60);
  if (go === 'cal' && p.get('day') === 'today') { // from a birthday notification: open today's card once the calendar has loaded
    let n = 0; const t = setInterval(() => { const k = calY + '-' + calM; if (calBd[k] || ++n > 30) { clearInterval(t); if (calBd[k]) openDayCard(ttToday(), null); } }, 150); }
}
/* ---------- Birthdays (16 Dec, v2): on the calendar by default (opt out), a birthday moment, a yearly badge,
   a story card, tap-to-send wishes, a Staff list, and "Set up your account".
   Preview: team only until the founder approves (flip BDAY_LIVE). No credits, packs or discounts. ---------- */
const BDAY_LIVE = true; // switched on for everyone 16 Dec (Njanu)
const bdayOK = () => onTeam || (BDAY_LIVE && !!profile && 'bday_cal' in profile); // members only once the birthday patch has run
const BD_ROSE = '#FFCF5C'; // birthday gold: birthdays have one fixed colour on the calendar; mango stays for Escapaid events
const bdayCol = () => BD_ROSE;
let calInfo = null;
/* Outside events ("Around T&T", patch 25): other organisers' 5Ks, hikes, rides and fitness events on the calendar.
   Escapaid only lists them: View & register opens the organiser's own page and each tap is counted for later organiser reports. */
let calList = [], calCounts = {}, calFl = 'all';
/* Switches and wording the founder and admins change in Staff, Events, Calendar, Controls (patch 32). These are the values until that loads. */
const CTL0 = { weekend_panel: true, public_page: true, public_next: 3, crew_going: true, did_you_go: true, rides: false, reminders: false, reminder_day: 4, reminder_hour: 18, feed_no: '', t_months: '', t_watch: '', t_panel: '', t_headline: '', t_intro: '', t_push_title: '', t_push_end: '' };
let ctl = { ...CTL0, crew_going: false, did_you_go: false };
async function loadControls() { const { data, error } = await sb.from('app_controls').select('k,v'); if (!error && data && data.length) ctl = { ...CTL0, ...Object.fromEntries(data.map(r => [r.k, r.v])) }; if (+ctl.min_build > BUILD) newer(); }
/* This copy is older than the database can work with. On the website: fetch the new one and open it, once by itself, then by a tap. In a store app: send them to their store. */
async function newer() {
  if ($('newer')) return; const web = SHELL === 'web', go = async () => { try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await Promise.race([r.update(), new Promise(ok => setTimeout(ok, 6000))]); } catch (e) {} setTimeout(() => location.reload(), 900); };
  if (web && navigator.onLine !== false && ls.get('newer_for', 0) !== +ctl.min_build) { ls.set('newer_for', +ctl.min_build); return go(); }
  const d = document.createElement('div'); d.id = 'newer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Update Escapaid');
  d.innerHTML = `<div><svg viewBox="23 17 1957 707" width="132" aria-hidden="true"><use href="#escMark"/></svg><h2>There's a newer Escapaid</h2><p>Update to carry on. Your plans, cards and bookings are all safe.</p>${web ? '<button class="btn go" type="button">Update now</button>' : `<p class="muted">Open ${SHELL === 'ios' ? 'the App Store' : 'the Play Store'} and tap Update.</p>`}</div>`;
  document.body.appendChild(d); const b = d.querySelector('button'); if (b) { b.onclick = () => { b.disabled = true; b.textContent = 'Updating…'; go(); }; b.focus(); }
}
/* Saved plans: outside events a member saved, with a private note, and whether their Crew can see they're going */
let saves = {}, crewGo = {};
const grown = () => !(profile.dob && age(profile.dob) < 18);
async function loadSaves() { let r = await sb.from('listing_saves').select('*,listings(title,date)').eq('user_id', user.id); if (r.error) r = await sb.from('listing_saves').select('*').eq('user_id', user.id);
  if (!r.error) saves = Object.fromEntries((r.data || []).map(x => [x.listing_id, { note: x.note || '', ride: x.ride || '', crew: !!x.crew, went: x.went === undefined ? null : x.went, date: x.listings ? x.listings.date : '', title: x.listings ? x.listings.title : '' }])); }
async function loadCrewGo() { if (!ctl.crew_going || !grown()) { crewGo = {}; return; } const { data, error } = await sb.rpc('crew_going', { p_from: ttToday(), p_to: EscWeekend.add(ttToday(), 60) }); if (error) return; crewGo = {}; (data || []).forEach(r => (crewGo[r.listing_id] = crewGo[r.listing_id] || []).push(r)); }
const crewLine = id => { const c = crewGo[id] || []; if (!c.length) return ''; const n = c.map(x => String(x.display_name).split(/\s+/)[0]); return n.length === 1 ? n[0] + ' is going' : n.length === 2 ? n.join(' and ') + ' are going' : `${n[0]}, ${n[1]} and ${n.length - 2} more are going`; };
async function savePlan(id, v = {}) { const o = saves[id], w = { note: '', ride: '', crew: false, went: null, ...(o || {}), ...v };
  let { error } = await sb.rpc('save_plan', { p_id: id, p_note: w.note || null, p_ride: w.ride || null, p_crew: !!w.crew });
  if (error && /save_plan|schema cache/i.test(error.message)) ({ error } = await sb.from('listing_saves').insert({ listing_id: id, user_id: user.id }));   // before patch 32: a plain save
  if (error && error.code !== '23505') return error; if (!o) snd('save'); if (!o) Object.values(calCounts).forEach(c => { if (c[id]) c[id].interested = (c[id].interested || 0) + 1; }); const l = calList.find(x => x.id === id); if (l) { w.date = l.date; w.title = l.title; } saves[id] = w; saveSnap(); if (view === 'cal') renderCal(false); return null; }
async function dropPlan(id) { const { error } = await sb.from('listing_saves').delete().eq('listing_id', id).eq('user_id', user.id); if (error) return error; snd('drop'); delete saves[id]; Object.values(calCounts).forEach(c => { if (c[id]) c[id].interested = Math.max(0, (c[id].interested || 0) - 1); }); saveSnap(); if (view === 'cal') renderCal(false); return null; }
/* weekends out in a row: events they say they made it to, plus Escapaid check-ins */
function weeksOut() { const mon = d => { const w = (new Date(d + 'T12:00:00').getDay() + 6) % 7; return EscWeekend.add(d, -w); }, set = new Set([...Object.values(saves).filter(x => x.went && x.date).map(x => mon(x.date)), ...stamps.filter(x => x.events && x.events.date).map(x => mon(x.events.date))]);
  let w = mon(ttToday()), n = 0; if (!set.has(w)) w = EscWeekend.add(w, -7); while (set.has(w)) { n++; w = EscWeekend.add(w, -7); } return n; }
async function loadListings() {
  const from = new Date(Date.now() - 62 * 864e5).toISOString().slice(0, 10);
  const { data, error } = await sb.from('listings').select('*').gte('date', from).order('date');
  if (error) return; calList = data || []; const W = window.EscWeekend; if (!W || !W.daily) return;
  /* what the daily check read since: sign-up closed, full or open again. What we already have goes on straight away, anything newer a moment later */
  const k = W.kept(); if (k) W.fresh(calList, k.m); const L = calList; W.daily().then(m => { if (L === calList && W.fresh(L, m) && view === 'cal' && !document.querySelector('.dc,.full,.spn-o')) { if ($('wkDk')) wkAt = $('wkDk').scrollLeft; renderCal(false); } }).catch(() => {});
}
async function loadListingCounts(y, m) {
  const key = y + '-' + m; if (calCounts[key]) return calCounts[key];
  const { data, error } = await sb.rpc('listing_counts', { p_from: isoD(new Date(y, m, 1)), p_to: isoD(new Date(y, m + 1, 0)) });
  const o = {}; (error ? [] : data || []).forEach(r => o[r.id] = r); return (calCounts[key] = o);
}
const lsCat = l => (EscCal.CATS[l.category] || EscCal.CATS.other)[0];
const BD_DECO = {
  cake: ['Cake', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="11" y="3.6" width="2" height="5" rx=".8" fill="currentColor"/><path d="M12 .6c1.3 1.5 1.3 2.8 0 3.4-1.3-.6-1.3-1.9 0-3.4z" fill="#F4FFAE"/><rect x="5.5" y="9" width="13" height="5.4" rx="1.6" fill="currentColor"/><rect x="3" y="14" width="18" height="7.4" rx="1.8" fill="currentColor"/><path d="M3 16.2c1.5 0 1.5 1.4 3 1.4s1.5-1.4 3-1.4 1.5 1.4 3 1.4 1.5-1.4 3-1.4 1.5 1.4 3 1.4 1.5-1.4 3-1.4" stroke="#262C02" stroke-opacity=".45" stroke-width="1.4" fill="none"/><path d="M5.5 11.2c1.1 0 1.1 1.1 2.2 1.1s1.1-1.1 2.2-1.1 1.1 1.1 2.1 1.1 1.1-1.1 2.2-1.1 1.1 1.1 2.2 1.1 1.1-1.1 2.1-1.1" stroke="#262C02" stroke-opacity=".45" stroke-width="1.2" fill="none"/></svg>'],
  gift: ['Gift', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.4C10.2 3.2 6.2 3.4 6.6 6c.3 1.6 3 1.6 5.4 1.4zm0 0c1.8-4.2 5.8-4 5.4-1.4-.3 1.6-3 1.6-5.4 1.4z" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="7.6" width="18" height="4.6" rx="1.2" fill="currentColor"/><rect x="4.4" y="12.2" width="15.2" height="9.2" rx="1.4" fill="currentColor"/><rect x="10.8" y="7.6" width="2.4" height="13.8" fill="#262C02" fill-opacity=".45"/></svg>'],
  balloon: ['Balloon', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6c3.9 0 6.4 3 6.4 6.6 0 4.2-3.3 7.6-6.4 8.2-3.1-.6-6.4-4-6.4-8.2 0-3.6 2.5-6.6 6.4-6.6z" fill="currentColor"/><path d="M10.6 16.2h2.8L12 18z" fill="currentColor"/><path d="M12 18c-1.6 1.6 1.4 2.4-.3 4.4" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M8.8 5.6c.6-1 1.5-1.6 2.6-1.8" stroke="#F4FFAE" stroke-opacity=".8" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'],
  cupcake: ['Cupcake', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c1.2 1.4 1.2 2.6 0 3.2-1.2-.6-1.2-1.8 0-3.2z" fill="#F4FFAE"/><path d="M5 12.2c0-3.6 3-6 7-6s7 2.4 7 6z" fill="currentColor"/><path d="M5.6 13h12.8l-1.8 8.4H7.4z" fill="currentColor" fill-opacity=".75"/><path d="M9.4 13.4l.6 7.6M14.6 13.4l-.6 7.6M12 13.4v7.6" stroke="#262C02" stroke-opacity=".4" stroke-width="1.1"/></svg>'],
  candle: ['Candle', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6c2.2 2.6 2.2 5 0 6.2-2.2-1.2-2.2-3.6 0-6.2z" fill="currentColor"/><path d="M12 4.4c.9 1.1.9 2.2 0 2.7-.9-.5-.9-1.6 0-2.7z" fill="#F4FFAE"/><rect x="9" y="9" width="6" height="12.6" rx="1.4" fill="currentColor"/><path d="M9 12.4l6-2.2M9 16.4l6-2.2M9 20.4l6-2.2" stroke="#262C02" stroke-opacity=".4" stroke-width="1.2"/></svg>'],
  crown: ['Crown', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.4l4.6 4L12 5.2l4.4 7.2L21 8.4l-1.8 10H4.8z" fill="currentColor"/><rect x="4.8" y="18.6" width="14.4" height="2.6" rx="1" fill="currentColor"/><circle cx="12" cy="4.4" r="1.4" fill="#F4FFAE"/><circle cx="3" cy="7.6" r="1.2" fill="currentColor"/><circle cx="21" cy="7.6" r="1.2" fill="currentColor"/><circle cx="12" cy="14.6" r="1.4" fill="#262C02" fill-opacity=".45"/></svg>'],
  confetti: ['Confetti', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="4" height="2.2" rx=".6" transform="rotate(-25 5 5)" fill="currentColor"/><rect x="15" y="3" width="4" height="2.2" rx=".6" transform="rotate(30 17 4)" fill="currentColor"/><rect x="9.6" y="10" width="4" height="2.2" rx=".6" transform="rotate(60 11.6 11)" fill="currentColor"/><rect x="4" y="15.6" width="4" height="2.2" rx=".6" transform="rotate(15 6 16.7)" fill="currentColor"/><rect x="16" y="15" width="4" height="2.2" rx=".6" transform="rotate(-40 18 16)" fill="currentColor"/><circle cx="12" cy="4" r="1.3" fill="#F4FFAE"/><circle cx="20" cy="10" r="1.2" fill="#F4FFAE"/><circle cx="3.6" cy="11" r="1.1" fill="currentColor"/><circle cx="11.6" cy="20" r="1.3" fill="currentColor"/></svg>'],
  sparkle: ['Sparkle', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2.4l1.9 6.1 6.1 1.9-6.1 1.9L10 18.4l-1.9-6.1L2 10.4l6.1-1.9z" fill="currentColor"/><path d="M18.4 13.6l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill="currentColor"/><circle cx="18.6" cy="4.6" r="1.4" fill="currentColor"/></svg>']
};
const bdDeco = k => (BD_DECO[k] || BD_DECO.cake)[1], bdK = k => BD_DECO[k] ? k : 'cake';
const TWIN_LINES = ['Same day, same cake. Go say hi.', 'Born on the same day. Coincidence? We think not.', 'Cosmic. You two share a birthday.', 'Your birthday twin is out here roaming. Follow them?', 'Double the cake, double the energy.'];
let bdTwins = null;
async function loadTwins() { if (bdTwins) return bdTwins; const { data, error } = await sb.rpc('birthday_twins'); bdTwins = error ? [] : data || []; return bdTwins; }
const viewerMinor = () => !!(profile && profile.dob && age(profile.dob) < 18);
const bdHead = (k, t) => `<div class="bd-dh"><small>${k}</small><h2>${t}</h2></div>`;
const dayHead = (day, extra) => { const d = new Date(day + 'T12:00:00'); return bdHead(d.toLocaleDateString('en-GB', { weekday: 'long' }) + (extra ? ' · ' + extra : ''), d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })); };
const WISHES = { bday: 'Happy birthday, Roamer!', trails: "Here's to a year of new adventures.", summit: "Can't wait to move with you this year.", roam: 'Keep roaming. Have the best day.', proud: 'Proud to roam with you.' };
const ttToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Port_of_Spain' });
const ttPlus = n => { const d = new Date(ttToday() + 'T12:00:00'); d.setDate(d.getDate() + n); return d; };
const leap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
function bdayIn(dob, y) { const [, m, d] = dob.split('-').map(Number); return m === 2 && d === 29 && !leap(y) ? `${y}-02-28` : `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }
const isBdayToday = dob => !!dob && bdayIn(dob, +ttToday().slice(0, 4)) === ttToday();
const firstName = () => esc(String(profile.display_name || 'Roamer').trim().split(/\s+/)[0]);
const bdIni = t => esc(String(t || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase());
const bdAv = (url, name) => okImg(url) ? `<img src="${esc(url)}" alt="" loading="lazy">` : bdIni(name);
function bdayBadge(y) { const k = 'bday_' + y; if (!BADGES[k]) BADGES[k] = { name: 'Birthday ' + y, how: 'Roamed into ' + y, line: 'Another year in motion. This one is yours.' }; return k; }
/* The birthday badge: a starburst seal with ribbons and a lit cake, unlike every other badge */
function bdaySVG(k, cls) {
  const yr = k.slice(5), pts = []; for (let i = 0; i < 48; i++) { const a = Math.PI * i / 24 - Math.PI / 2, r = i % 2 ? 44 : 50; pts.push((60 + r * Math.cos(a)).toFixed(1) + ' ' + (56 + r * Math.sin(a)).toFixed(1)); }
  return `<svg class="bdg bdg-bday ${cls}" viewBox="0 0 120 124" aria-hidden="true"><defs>
    <linearGradient id="bdG${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7A3"/><stop offset=".45" stop-color="#FFB547"/><stop offset="1" stop-color="#FF9900"/></linearGradient>
    <radialGradient id="bdC${k}" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#55631a"/><stop offset="1" stop-color="#171b02"/></radialGradient></defs>
    <path d="M44 84 33 121l12-6 9 9 7-34z" fill="#C8442B"/><path d="M76 84l11 37-12-6-9 9-7-34z" fill="#FF9900"/>
    <path d="M${pts.join('L')}Z" fill="url(#bdG${k})"/><circle cx="60" cy="56" r="38" fill="url(#bdC${k})"/>
    <circle cx="60" cy="56" r="38" fill="none" stroke="#FFE7A3" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="1 4"/>
    <g fill="#F4FFAE"><circle cx="34" cy="40" r="1.6"/><circle cx="86" cy="36" r="1.3"/><circle cx="88" cy="58" r="1.6"/><circle cx="31" cy="62" r="1.2"/></g>
    <g fill="#FF9900"><rect x="38" y="30" width="4" height="2" transform="rotate(30 40 31)"/><rect x="78" y="46" width="4" height="2" transform="rotate(-25 80 47)"/></g>
    <rect x="39" y="61" width="42" height="14" rx="3" fill="#F4FFAE"/><rect x="45" y="50" width="30" height="12" rx="3" fill="#FFE7A3"/>
    <path d="M45 54c3 0 3 4 6 4s3-4 6-4 3 4 6 4 3-4 6-4 3 4 6 4v-4H45z" fill="#FF9900"/><path d="M39 65c3.5 0 3.5 3.5 7 3.5s3.5-3.5 7-3.5 3.5 3.5 7 3.5 3.5-3.5 7-3.5 3.5 3.5 7 3.5 3.5-3.5 7-3.5v-3H39z" fill="#C8442B" opacity=".85"/>
    <g fill="#F4FFAE"><rect x="51" y="40" width="3" height="10" rx="1"/><rect x="58.5" y="38" width="3" height="12" rx="1"/><rect x="66" y="40" width="3" height="10" rx="1"/></g>
    <g class="bd-fl"><path d="M52.5 33c2 2.5 2 5-.1 6.3-2-1.3-2-3.8.1-6.3z" fill="#FF9900"/><path d="M60 30.5c2 2.5 2 5-.1 6.3-2-1.3-2-3.8.1-6.3z" fill="#FFB547"/><path d="M67.5 33c2 2.5 2 5-.1 6.3-2-1.3-2-3.8.1-6.3z" fill="#FF9900"/></g>
    <path d="M30 80h60l-5 9 5 9H30l5-9z" fill="#FF9900"/><text x="60" y="92.6" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="900" font-size="10" letter-spacing="2.4" fill="#262C02">${esc(yr)}</text></svg>`;
}
function yearInMotion() {
  const since = new Date(); since.setFullYear(since.getFullYear() - 1); const s = since.toISOString();
  const st = stamps.filter(x => (x.created_at || '') >= s);
  return { hikes: st.length, places: new Set(st.map(x => (x.events.name || '').split('·').pop().trim())).size,
    cards: (window.__inst || []).filter(i => (i.created_at || '') >= s).length, badges: myBadges.length };
}
async function checkBirthday(force) {
  if (!profile || !bdayOK()) return;
  if (!force && (profile.bday_on === false || !isBdayToday(profile.dob))) return;
  const seen = 'bday_seen_' + user.id + '_' + ttToday();
  if (!force && ls.get(seen, 0)) return;
  if (!force && document.querySelector('#tour, .full, .bdg-cel')) return setTimeout(() => checkBirthday(), 4000);
  const { data, error } = await sb.rpc('my_birthday');
  if (error && !force) return;
  const d = error ? { wishes: [], year: +ttToday().slice(0, 4) } : data;
  if (!force && !d.is_today) return;
  if (!force) ls.set(seen, 1);
  openBirthday(d, force && !d.is_today);
}
function openBirthday(d, preview) {
  const k = bdayBadge(d.year || +ttToday().slice(0, 4)), y = yearInMotion(), w = d.wishes || [];
  const conf = RM ? '' : Array.from({ length: 30 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.35}s;--r:${(i * 53) % 360}deg;--c:${['#FF9900', '#F4FFAE', '#7FD1C7', '#FFB547', '#FF7A59'][i % 5]}"></i>`).join('');
  const tile = (n, l) => `<div class="bd-t"><b>${n}</b><small>${l}</small></div>`;
  const o = openFull(`<div class="bd">${conf ? `<div class="bd-conf" aria-hidden="true">${conf}</div>` : ''}
    <small class="bd-k">${preview ? 'Preview · ' : ''}It's your day</small>
    <h2 class="bd-h">Happy birthday,<span>${firstName()}</span></h2>
    <p class="bd-l">Whoever remembered today, we did. Escapaid is glad you're here. Here's to another year in motion.</p>
    <div class="bd-bdg">${bdaySVG(k, 'big')}<small>${preview ? 'Your birthday badge lands on the day' : 'Birthday badge unlocked'}</small></div>
    <h3 class="bd-s">Your year in motion</h3>
    ${y.hikes ? `<div class="bd-g">${tile(y.hikes, y.hikes === 1 ? 'hike' : 'hikes')}${tile(y.places, y.places === 1 ? 'place' : 'places')}${tile(y.cards, 'Wild Cards')}${tile(y.badges, y.badges === 1 ? 'badge' : 'badges')}</div>`
      : '<p class="bd-l">Your first move is waiting. Make this your most active year yet.</p>'}
    <h3 class="bd-s">Birthday wishes</h3>
    ${w.length ? `<ul class="bd-w">${w.map(x => `<li style="--bd:${bdayCol(x.style)}"><span class="lb-a bd-ring">${bdAv(x.avatar_url, x.name)}</span><span><b>${esc(x.name)}</b><small>${esc(WISHES[x.wish] || '')}</small></span></li>`).join('')}</ul>`
      : `<p class="bd-l">${profile.bday_cal === false ? 'Your birthday is hidden from the calendar, so Roamers can\'t wish you. Turn it on in Me, under Birthday.' : 'Wishes from Roamers land here through the day.'}</p>`}
    <div id="bdTw"></div>
    <div class="bd-cta"><button class="btn go" id="bdShare">Share my birthday card</button><button class="btn bd-ghost" id="bdCal">Celebrate in motion</button></div></div>`, 'bday');
  o.querySelector('#bdShare').onclick = () => shareBdayCard(y, d.year);
  loadTwins().then(t => { const box = o.querySelector('#bdTw'); if (!box || !t.length) return; const rows = t.slice(0, 6).map(r => ({ ...r, bday: ttToday() }));
    box.innerHTML = twinsBlock(rows, 'in-moment'); wireBdRows(box, rows, () => { $('sheet').hidden = true; box.innerHTML = twinsBlock(rows, 'in-moment'); wireBdRows(box, rows); }); });
  o.querySelector('#bdCal').onclick = () => { o.querySelector('.full-x').click(); setView('cal'); setTimeout(() => openBdaySheet(), 350); };
  const x = o.querySelector('.full-x'), close = x.onclick; x.onclick = () => { close(); if (!preview) loadBadges(); };
}
async function shareBdayCard(y, yr) {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  try { await Promise.all([document.fonts.load('200px Anton'), document.fonts.load('600 40px Osw')]); } catch (e) {}
  const bg = g.createRadialGradient(W / 2, 760, 80, W / 2, 900, 1300); bg.addColorStop(0, '#4D5A12'); bg.addColorStop(1, '#141802'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(244,255,174,.12)'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W + 60, -60, 260 + i * 70, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(-60, H + 60, 260 + i * 70, 0, Math.PI * 2); g.stroke(); }
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { g.fillStyle = ['#FF9900', '#F4FFAE', '#7FD1C7', '#FFB547', '#FF7A59'][i % 5]; g.globalAlpha = .55 + rnd() * .45; g.save(); g.translate(rnd() * W, 60 + rnd() * 560); g.rotate(rnd() * 6.3); g.fillRect(-10, -4, 20, 8); g.restore(); } g.globalAlpha = 1;
  g.textAlign = 'center'; g.fillStyle = '#A9B27A'; g.font = '600 40px Osw, sans-serif'; g.fillText('ESCAPAID · ' + yr, W / 2, 720);
  g.fillStyle = '#F4FFAE'; g.font = '210px Anton, Impact, sans-serif'; g.fillText('HAPPY', W / 2, 950); g.fillText('BIRTHDAY', W / 2, 1160);
  const nm = String(profile.display_name || '').trim().split(/\s+/)[0].toUpperCase(); let fs = 150; g.font = `${fs}px Anton, Impact, sans-serif`; while (g.measureText(nm).width > W - 160 && fs > 60) g.font = `${fs -= 8}px Anton, Impact, sans-serif`;
  g.fillStyle = bdayCol(profile.bday_style); g.fillText(nm, W / 2, 1340);
  g.fillStyle = '#F4FFAE'; g.font = '600 46px Osw, sans-serif'; g.fillText('ANOTHER YEAR IN MOTION', W / 2, 1450);
  if (y.hikes) { const cols = [[y.hikes, y.hikes === 1 ? 'HIKE' : 'HIKES'], [y.places, y.places === 1 ? 'PLACE' : 'PLACES'], [y.cards, 'WILD CARDS']];
    cols.forEach(([n, l], i) => { const x = W / 2 + (i - 1) * 300; g.fillStyle = '#FF9900'; g.font = '110px Anton, Impact, sans-serif'; g.fillText(String(n), x, 1610); g.fillStyle = '#A9B27A'; g.font = '600 34px Osw, sans-serif'; g.fillText(l, x, 1660); }); }
  g.fillStyle = '#A9B27A'; g.font = '600 38px Osw, sans-serif'; g.fillText('@' + String(profile.handle || '').toUpperCase() + ' · ESCAPAID.APP', W / 2, 1820);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([blob], 'escapaid-birthday.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: 'Another year in motion. escapaid.app' }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Card saved');
}
/* Calendar: every shared birthday on the calendar. Days with several birthdays cycle through their tiles; yours glows and says You. */
let calBd = {}, calBdTimer = null;
const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function decorateCalBdays(box, y, m) {
  clearInterval(calBdTimer); if (!bdayOK() || !profile) return;
  const key = y + '-' + m;
  if (!calBd[key]) { const { data, error } = await sb.rpc('calendar_birthdays', { p_from: isoD(new Date(y, m, 1)), p_to: isoD(new Date(y, m + 1, 0)) });
    if (error) { const own = profile.dob && profile.bday_on !== false ? bdayIn(profile.dob, y) : ''; // before patch 18 runs: just your own
      calBd[key] = own && +own.slice(5, 7) === m + 1 ? [{ id: user.id, display_name: profile.display_name, handle: profile.handle, avatar_url: profile.avatar_url, bday: own, style: profile.bday_style, is_me: true }] : []; }
    else calBd[key] = noBlocked(data || []); }
  if (!box.isConnected || calY !== y || calM !== m) return;
  const rows = calBd[key], byDay = {}; rows.forEach(r => (byDay[r.bday] = byDay[r.bday] || []).push(r));
  const cells = box.querySelectorAll('.cal-c:not(.pad)'), multi = [];
  Object.entries(byDay).forEach(([day, list]) => {
    const cell = cells[+day.slice(8) - 1]; if (!cell) return;
    const me = list.some(r => r.is_me), cols = list.map(r => bdayCol(r.style)), decos = list.map(r => r.deco);
    cell.classList.add('bdc'); if (me) cell.classList.add('mine'); cell.style.setProperty('--bd', cols[0]);
    cell.insertAdjacentHTML('beforeend', `<b class="bd-deco k-${bdK(decos[0])}">${bdDeco(decos[0])}</b>${me ? '<s class="bd-sp a"></s><s class="bd-sp b"></s>' : ''}${list.length > 1 ? `<u class="bd-ct">${list.length}</u>` : ''}`);
    cell.setAttribute('aria-label', cell.getAttribute('aria-label') + (me ? ', your birthday' : '') + `, ${list.length} birthday${list.length > 1 ? 's' : ''}`);
    cell.removeAttribute('tabindex'); cell.onclick = () => openDayCard(day, cell);
    if (cols.length > 1) multi.push({ el: cell, cols, decos, i: 0 });
  });
  const ky = box.querySelector('.cal-key'); if (ky && rows.length && !ky.querySelector('[data-key^=bdc]')) { const me = rows.find(r => r.is_me), k = (rows.some(r => !r.is_me) ? EscCal.key('bdc', 'Birthday', `<b class="bd-deco">${bdDeco('cake')}</b>`) : '') + (me ? EscCal.key('bdc mine', 'Your birthday', `<b class="bd-deco">${bdDeco(me.deco || profile.bday_deco)}</b><s class="bd-sp a"></s><s class="bd-sp b"></s>`) : ''); const t = ky.querySelector('[data-key=today]'); t ? t.insertAdjacentHTML('beforebegin', k) : ky.insertAdjacentHTML('beforeend', k); ky.querySelectorAll('.bdc').forEach(x => x.style.setProperty('--bd', BD_ROSE)); }
  if (multi.length && !RM) calBdTimer = setInterval(() => { if (!box.isConnected) return clearInterval(calBdTimer);
    multi.forEach(c => { c.i = (c.i + 1) % c.cols.length; c.el.style.setProperty('--bd', c.cols[c.i]); const dk = c.el.querySelector('.bd-deco'); dk.innerHTML = bdDeco(c.decos[c.i]); dk.className = 'bd-deco k-' + bdK(c.decos[c.i]); c.el.classList.remove('sw'); void c.el.offsetWidth; c.el.classList.add('sw'); setTimeout(() => c.el.classList.remove('sw'), 600); }); }, 2600);
  const list = box.querySelector('.cal-list'); if (!list) return;
  const mine = rows.find(r => r.is_me), others = rows.filter(r => !r.is_me);
  if (mine) { const dt = new Date(mine.bday + 'T12:00:00'), r = document.createElement('button'); r.className = 'cal-row bd-row'; r.style.setProperty('--bd', bdayCol(mine.style));
    r.innerHTML = `<span class="cal-db"><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()]}</small><b>${mine.bday.slice(8)}</b></span><span class="cal-rx"><b>Your birthday</b><small>Celebrate in motion</small></span><span class="cal-chip">${bdDeco(mine.deco)}</span>`;
    r.onclick = () => openDayCard(mine.bday, null); const after = [...list.querySelectorAll('.cal-row')].find(x => { const b = x.querySelector('.cal-db b'); return b && +b.textContent >= +mine.bday.slice(8); }); after ? after.before(r) : list.appendChild(r); }
  if (others.length) { const r = document.createElement('button'); r.className = 'cal-row bd-row bd-all';
    r.innerHTML = `<span class="cal-db bd-stack">${others.slice(0, 3).map(o => `<i style="--bd:${bdayCol(o.style)}">${bdAv(o.avatar_url, o.display_name)}</i>`).join('')}</span><span class="cal-rx"><b>Roamer birthdays</b><small>${others.length} this month · tap to see who</small></span><span class="cal-chip">${BD_DECO.gift[1]}</span>`;
    r.onclick = openMonthBdays; list.appendChild(r); }
}
function bdRow(r) {
  const today = r.bday === ttToday(), act = r.is_me ? '<button class="btn sm go" data-me="1">Celebrate</button>'
    : r.minor || viewerMinor() ? ''
    : r.twin && !r.following ? `<button class="btn sm go" data-fol="${r.id}">Follow</button>`
    : today ? `<button class="btn sm ${r.wished ? '' : 'go'}" data-wish="${r.id}" ${r.wished ? 'disabled' : ''}>${r.wished ? 'Wished ✓' : 'Send a wish'}</button>`
    : r.following ? '<span class="bd-tag">Following</span>' : `<button class="btn sm" data-fol="${r.id}">Follow</button>`;
  return `<li style="--bd:${bdayCol(r.style)}" class="${r.is_me ? 'me' : ''}"><span class="lb-a bd-ring${r.handle ? ' tap" data-h="' + esc(r.handle) : ''}">${bdAv(r.avatar_url, r.display_name)}<b class="bd-mini">${bdDeco(r.deco)}</b></span>
    <span class="bd-dn${r.handle ? ' tap" data-h="' + esc(r.handle) : ''}"><b>${r.is_me ? 'You' : esc(r.display_name)}</b><small>${r.handle ? '@' + esc(r.handle) : 'Roamer'}${today && !r.twin ? ' · birthday today' : ''}</small></span>${act}</li>`;
}
function wireBdRows(root, rows, again) {
  root.querySelectorAll('[data-h]').forEach(x => x.onclick = () => { $('sheet').hidden = true; openProfile(x.dataset.h); });
  root.querySelectorAll('[data-me]').forEach(x => x.onclick = openBdaySheet);
  root.querySelectorAll('[data-fol]').forEach(b => b.onclick = async () => { b.disabled = true;
    const { error } = await sb.from('follows').insert({ follower: user.id, followee: b.dataset.fol }); if (error) { b.disabled = false; return toast(friendly(error)); }
    const { data: fr } = await sb.from('follows').select('accepted').eq('follower', user.id).eq('followee', b.dataset.fol).maybeSingle();
    const r = rows.find(x => x.id === b.dataset.fol); if (r) r.following = !(fr && fr.accepted === false); b.outerHTML = `<span class="bd-tag">${fr && fr.accepted === false ? 'Requested' : 'Following'}</span>`; setupFollow = true; });
  root.querySelectorAll('[data-wish]').forEach(b => b.onclick = () => openWishSheet(rows.find(x => x.id === b.dataset.wish), again));
}
function twinsBlock(rows, cls) {
  if (!rows.length) return '';
  return `<div class="bd-twins ${cls || ''}"><h3 class="bd-tw-h">${rows.length > 1 ? 'Your birthday twins' : 'Your birthday twin'}</h3><p class="bd-tw-l">${TWIN_LINES[Math.floor(Math.random() * TWIN_LINES.length)]}</p><ul class="bd-day">${rows.map(r => bdRow({ ...r, twin: true })).join('')}</ul></div>`;
}
function openDaySheet(day) {
  const rows = (calBd[calY + '-' + calM] || []).filter(r => r.bday === day), evs = calEvents.filter(e => e.date === day), mine = rows.some(r => r.is_me);
  const n = rows.length, tag = n > 1 ? n + ' birthdays' : n ? 'Birthday' : '';
  openSheet(`${dayHead(day, tag)}
    ${mine ? `<ul class="bd-day">${rows.filter(r => r.is_me).map(bdRow).join('')}</ul>${twinsBlock(rows.filter(r => !r.is_me))}` : n ? `<ul class="bd-day">${rows.map(bdRow).join('')}</ul>` : ''}
    ${evs.length ? `<h3 class="td-h">On the calendar</h3><ul class="list">${evs.map(e => `<li><button data-evo="${e.id}">${esc((e.name || '').split('·').pop().trim())} <span>Open ›</span></button></li>`).join('')}</ul>` : ''}`);
  wireBdRows($('sheetBody'), rows, () => openDaySheet(day));
  $('sheetBody').querySelectorAll('[data-evo]').forEach(b => b.onclick = () => { const r = document.querySelector(`#v-cal .cal-row[data-ev="${b.dataset.evo}"]`); if (r) r.click(); });
}
// today first, then the next ones coming up, then the ones that just passed, latest first
const bdOrder = (days, now) => { const d = [...days].sort(); return [...d.filter(x => x >= now), ...d.filter(x => x < now).reverse()]; };
function openMonthBdays() {
  const rows = (calBd[calY + '-' + calM] || []).filter(r => !r.is_me), days = bdOrder([...new Set(rows.map(r => r.bday))], ttToday());
  openSheet(`${bdHead(esc(EscCal.MONTHS[calM]) + ' · ' + rows.length + ' birthday' + (rows.length > 1 ? 's' : ''), 'Roamer birthdays')}<p class="muted" style="margin:0 0 6px">On the day, you can send them a wish.</p>
    ${days.map(d => `<h3 class="bd-tw-h">${new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}${d === ttToday() ? ' · Today' : ''}</h3><ul class="bd-day">${rows.filter(r => r.bday === d).map(bdRow).join('')}</ul>`).join('')}`);
  wireBdRows($('sheetBody'), rows, openMonthBdays);
}
function openWishSheet(r, back) {
  $('sheet').style.zIndex = document.querySelector('.full-bday, .dc') ? 90 : '';
  openSheet(`${bdHead('Birthday wish', 'Wish ' + esc(String(r.display_name || '').split(/\s+/)[0]) + ' a happy one')}<p class="muted" style="margin:0 0 12px">Tap one. It lands on their birthday wall.</p>
    <div class="bd-ch">${Object.entries(WISHES).map(([k, t]) => `<button class="btn" data-w="${k}">${esc(t)}</button>`).join('')}</div>`);
  $('sheetBody').querySelectorAll('[data-w]').forEach(w => w.onclick = async () => { w.disabled = true;
    const { error } = await sb.rpc('send_birthday_wish', { p_to: r.id, p_wish: w.dataset.w }); w.disabled = false;
    if (error) return toast(error.message.replace(/^.*?:\s/, '')); r.wished = true; toast('Wish sent'); if (back) back(); else $('sheet').hidden = true; });
}
function openBdaySheet() {
  if (!profile.dob) return;
  const yr = bdayIn(profile.dob, calY) < ttToday() ? calY + 1 : calY, day = bdayIn(profile.dob, yr), b = new Date(day + 'T12:00:00');
  const lo = new Date(b); lo.setDate(lo.getDate() - 3); const hi = new Date(b); hi.setDate(hi.getDate() + 14);
  const near = calEvents.filter(e => e.date >= isoD(lo) && e.date <= isoD(hi) && e.date >= ttToday());
  const nice = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  openSheet(`${bdHead('Your birthday · ' + b.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), 'Celebrate in motion')}
    <p class="muted" style="margin:0 0 12px">Spend it outside with your Crew.</p>
    ${near.length ? `<ul class="list">${near.map(e => `<li><button data-bk="${e.id}">${esc((e.name || '').split('·').pop().trim())} · ${nice(e.date)} <span>Book ›</span></button></li>`).join('')}</ul>`
      : '<p class="hint">Nothing on the calendar around your birthday yet. New dates land often, so check back.</p>'}
    <button class="btn go" id="bdInv" style="width:100%;margin-top:12px">Invite my Crew</button>
    ${onTeam ? '<button class="btn" id="bdPv" style="width:100%;margin-top:8px">Preview my birthday moment</button>' : ''}`);
  $('sheetBody').querySelectorAll('[data-bk]').forEach(x => x.onclick = () => { $('sheet').hidden = true; openBooking(x.dataset.bk); });
  if ($('bdPv')) $('bdPv').onclick = () => { $('sheet').hidden = true; checkBirthday(true); };
  $('bdInv').onclick = async () => { const e = near[0], t = e ? `My birthday's coming up. Celebrate in motion with me: ${(e.name || '').split('·').pop().trim()} on ${nice(e.date)}. Book on Escapaid.` : `My birthday's coming up. Come roam with me on Escapaid, find me as @${profile.handle}.`;
    const dd = { title: 'Escapaid', text: t, url: e ? `https://escapaid.app/?go=book&ev=${e.id}` : 'https://escapaid.app' };
    try { if (navigator.share) return await navigator.share(dd); } catch (x) { if (x.name === 'AbortError') return; } copyTxt(dd.text + ' ' + dd.url); };
}
/* ---------- Day card: tap any calendar day with something on it. Birthdays and events expand into swipeable cards. ---------- */
const BD_SCENES = { peaks: 'Peaks', waves: 'Waves', confetti: 'Confetti', stars: 'Night sky', sunrise: 'Sunrise' };
const ALL_SCENES = { ...BD_SCENES, road: 'Road', outdoor: 'Outdoors' };
const BD_MOOD_IDEAS = ['Out moving, somewhere new', 'Beach day, no question', 'Cake first, then a long walk', 'Keeping it low-key', 'Out with my Crew', 'Trying something new this year'];
const moodBad = m => /(https?:\/\/|www\.|\.(com|net|org|tt|io|me|app|ly)\b)/i.test(m) ? 'Links can\'t go in your birthday mood.' : /@[A-Za-z0-9_.]{2,}/.test(m) ? 'Emails and @handles can\'t go in your birthday mood.' : /[0-9]{7,}/.test(m.replace(/[^0-9]/g, '')) ? 'Phone numbers can\'t go in your birthday mood.' : '';
const bdScene = k => ALL_SCENES[k] ? k : 'peaks';
function sceneHTML(k) {
  k = bdScene(k);
  if (k === 'peaks') return `<i class="sc-sun"></i><svg class="sc-m1" viewBox="0 0 400 160" preserveAspectRatio="none"><path d="M0 160 70 70l40 38 60-78 80 90 50-50 100 90z"/></svg><svg class="sc-m2" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 120 90 40l60 50 70-60 90 70 90-40v60z"/></svg>`;
  if (k === 'waves') return [0, 1, 2].map(i => `<svg class="sc-w w${i}" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="M0 30c100-30 100 30 200 0s100 30 200 0 100 30 200 0 100 30 200 0v30H0z"/></svg>`).join('');
  if (k === 'confetti') return Array.from({ length: 26 }, (_, i) => `<i class="sc-c" style="--x:${(i * 41) % 100}%;--d:${(i % 9) * 0.5}s;--t:${3.4 + (i % 5) * 0.5}s;--r:${(i * 67) % 360}deg;--c:${['#FFCF5C', '#F4FFAE', '#FF9900', '#A9B27A'][i % 4]}"></i>`).join('');
  if (k === 'stars') return Array.from({ length: 34 }, (_, i) => `<i class="sc-s" style="--x:${(i * 53) % 100}%;--y:${(i * 37) % 62}%;--d:${(i % 7) * 0.4}s;--z:${1 + (i % 3)}px"></i>`).join('') + '<i class="sc-moon"></i>';
  if (k === 'outdoor') return '<i class="sc-sun"></i><svg class="sc-od" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice"><path class="b b1" d="M110 62q5-5 10 0q5-5 10 0"/><path class="b b2" d="M140 76q4-4 8 0q4-4 8 0"/><path class="f" d="M0 98 60 62l50 26 70-46 70 40 60-30 90 44v74H0z"/><path class="m" d="M0 122 90 86l60 22 80-34 80 42 90-28v82H0z"/><path class="n" d="M0 148c60-18 120-14 180-4s150 8 220-14v40H0z"/><path class="p" d="M170 172c-14-14 30-20 16-34s24-20 54-30"/><g class="tr"><path d="M58 150c0-16 2-26 6-34"/><path d="M64 116c-10-4-17 0-19 5 7-3 12-3 19-5zm0 0c9-5 16-1 18 4-7-3-11-3-18-4zm0 0c-2-9-9-11-13-9 5 2 9 5 13 9z"/></g></svg>';
  if (k === 'road') return '<i class="sc-sun"></i><svg class="sc-rd" viewBox="0 0 400 200" preserveAspectRatio="none"><path class="g" d="M0 110h400v90H0z"/><path class="r" d="M170 110h60l120 90H50z"/><path class="ln" d="M200 116v84"/></svg>';
  return '<i class="sc-rays"></i><i class="sc-orb"></i>';
}
/* the banner on an event card: a picture of the thing you'd be doing, under a sky that matches the start time (films.js) */
const band = (x, chip, v) => { const f = featOf(x.id); return `<div class="dc-band">${f && f.photo ? `<img class="ft-dp" src="${featPic(f)}" alt="" decoding="async" style="object-position:${+f.photo.x || 50}% ${+f.photo.y || 40}%">` : EscScenes.html(EscScenes.kind(x), { starts: x.starts, flip: v % 2 === 1, v })}<div class="dc-top">${f && x.date >= ttToday() ? `<span class="dc-chip">${f.kind === 'pick' ? 'Our pick' : 'Featured · ' + EscFeatured.LABEL[f.kind]}</span>` : chip}</div></div>`; };
/* the three reasons a host gave, on their event's card */
const featWhy = id => { const f = featOf(id); return f && (f.why || []).length ? `<ul class="ft-w">${f.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''; };
let dcOpen = null;
/* under a saved event: a private note, and whether their Crew can see they're going */
function drawPlan(el, id) { if (!el) return; const p = saves[id]; if (!p) { el.innerHTML = ''; return; }
  el.innerHTML = `<label for="pn${id}">Your note</label><textarea id="pn${id}" rows="2" maxlength="280" placeholder="Who's coming, what to bring, where to meet">${esc(p.note)}</textarea><small>Not shown to anyone in the app.</small>
    ${ctl.crew_going && grown() ? `<label class="dc-sw"><input type="checkbox" data-crew ${p.crew ? 'checked' : ''}><span><b>Let my Crew see I'm going</b><small>Only people you follow who follow you back.</small></span></label>` : ''}
    ${ctl.rides && grown() ? `<label for="pr${id}">Need a ride?</label><select id="pr${id}"><option value="">No, I'm sorted</option>${EscWeekend.AREAS.map(a => `<option ${p.ride === a ? 'selected' : ''}>${a}</option>`).join('')}</select><small>Pick where you're coming from. We're counting who needs one before we set up transport, so this isn't a booking.</small>` : ''}<span class="dc-ok" role="status"></span>`;
  const n = el.querySelector('textarea'), r = el.querySelector('select'), c = el.querySelector('[data-crew]'), ok = el.querySelector('.dc-ok'); let t;
  const put = async () => { const e = await savePlan(id, { note: n.value.trim(), ride: r ? r.value : p.ride, crew: c ? c.checked : p.crew }); ok.textContent = e ? friendly(e) : 'Saved'; clearTimeout(t); t = setTimeout(() => ok.textContent = '', 2500); };
  [n, r, c].forEach(x => { if (x) x.onchange = put; });
  if (ctl.reminders) mySub().then(x => { if (x || !el.isConnected || el.querySelector('.dc-push')) return; ok.insertAdjacentHTML('beforebegin', '<button class="dc-push" type="button">Turn on notifications to get a reminder</button>');
    el.querySelector('.dc-push').onclick = () => { document.querySelector('.dc-x').click(); setView('me'); meGo('notif'); }; }, () => {}); }
/* into the phone's own calendar */
function calendarSheet(l) { const W = EscWeekend, i = { k: 'out', id: l.id, title: l.title, date: l.date, end: l.end_date, starts: l.starts, place: l.venue, area: l.area }, link = l.link || W.url + '?e=' + l.id;
  const o = openFull(`<div class="full-hd"><small>${esc(l.title)}</small><h2>Add to calendar</h2></div><div class="panel"><p style="margin:0 0 14px">${W.day(l.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${esc(W.time(i))}</p><a class="btn go wide" id="cgG" href="${esc(W.gcal(i, link))}" target="_blank" rel="noopener">Google Calendar</a><button class="btn wide" id="cgA" style="margin-top:10px">Apple or another calendar</button><p class="hint">If the organiser changes the time, the copy in your calendar won't change by itself.</p></div>`, 'esc'), x = () => o.querySelector('.full-x').click();
  o.classList.add('over'); o.querySelector('#cgG').onclick = () => setTimeout(x, 300); o.querySelector('#cgA').onclick = async () => { await saveFile(l.title.replace(/[^\w ]+/g, '').trim().slice(0, 40).replace(/ +/g, '-') + '.ics', W.ics(i, link), 'text/calendar'); x(); }; }
async function sendEvent(l) { const W = window.EscWeekend, url = W.url + '?e=' + l.id, text = `Want to do this with me?\n\n${l.title}\n${W.day(l.date)}, ${W.time(l)}\n${W.spot({ place: l.venue, area: l.area })}`;
  try { if (navigator.share) return await navigator.share({ text: text + '\n\n' + url }); } catch (e) { if (e.name === 'AbortError') return; } window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n\n' + url), '_blank', 'noopener'); }
/* Something wrong? One message each per event, straight to the founder and admins. Members can tell us; only staff can change or check an event. */
let flagged = null;
async function loadFlags() { if (flagged || !user || !ctl.flags || !('flags' in ctl)) return; const { data, error } = await sb.rpc('my_flags'); flagged = new Set(error ? [] : (data || []).map(f => f.id)); }
const flagBtn = id => !ctl.flags ? '' : `<p class="dc-flag" data-flag="${id}">${flagged && flagged.has(id) ? 'You told us about this one. Thank you.' : `<button data-dc="flag" data-id="${id}">Something wrong? Tell us</button>`}</p>`;
function flagSheet(id, title) { const W = [['when', 'Date or time'], ['where', 'Place'], ['price', 'Price'], ['link', 'The link'], ['cancelled', 'It\'s cancelled'], ['other', 'Something else']]; let what = '';
  const o = openFull(`<div class="full-hd"><small>${esc(title)}</small><h2 style="padding-right:48px">What's wrong?</h2></div><div class="pk-c" role="group" aria-label="What's wrong">${W.map(([k, t]) => `<button data-fw="${k}" aria-pressed="false">${t}</button>`).join('')}</div><label class="f" for="fgN">What should it say?</label><textarea id="fgN" rows="3" maxlength="200" placeholder="It starts at 7, not 6" style="font-size:16px"></textarea><p class="hint">One message per event, so put everything in it. Only our team sees it.</p><div class="err" id="fgE" role="alert"></div><button class="btn go wide" id="fgS">Send to the team</button>`);
  o.classList.add('over'); o.querySelectorAll('[data-fw]').forEach(b => b.onclick = () => { what = b.dataset.fw; o.querySelector('#fgE').textContent = ''; o.querySelectorAll('[data-fw]').forEach(k => k.setAttribute('aria-pressed', k === b)); });
  o.querySelector('#fgS').onclick = async e => { const n = o.querySelector('#fgN').value.trim(), er = o.querySelector('#fgE'); er.textContent = ''; if (!what) return er.textContent = 'Pick what\'s wrong.'; if (what === 'other' && n.length < 4) return er.textContent = 'Tell us what\'s wrong.'; e.target.disabled = true;
    const { error } = await sb.rpc('flag_event', { p_id: id, p_what: what, p_note: n || null }); if (error && !/already told us/.test(error.message)) { e.target.disabled = false; return er.textContent = friendly(error); }
    (flagged = flagged || new Set()).add(id); document.querySelectorAll(`[data-flag="${id}"]`).forEach(x => x.textContent = 'You told us about this one. Thank you.'); o.querySelector('.full-x').click(); toast(error ? 'You already told us about this one' : 'Sent. We\'ll check it.'); }; }
/* what an Escapaid event earns. The mission line only shows when photos are open to everybody and this event takes them */
const missionPays = e => ctl.proofs === 'on' && !!e.mission && 'proof_reward' in e && e.proof_reward !== 'none' && e.date >= (ctl.proof_from || '');
const earnLine = (e, f) => (f.tag === 'Born to Roam' ? 'A Trail Card stamp and a Wild Card pack, scanned at check-in' : 'A stamp, scanned at check-in') + (missionPays(e) ? '. Send a photo of the mission after and there\'s another pack in it' : '');
function openDayCard(day, from, focusId) {
  if (!flagged) loadFlags().then(() => flagged && flagged.forEach(id => document.querySelectorAll(`[data-flag="${id}"]`).forEach(x => x.textContent = 'You told us about this one. Thank you.')), () => {});
  const rows = (calBd[calY + '-' + calM] || []).filter(r => r.bday === day), evs = calEvents.filter(e => e.date === day), lst = calList.filter(l => l.date === day).sort((a, b) => EscWeekend.mins(a.starts) - EscWeekend.mins(b.starts));
  const hols = EscCal.holiday(day); if (!rows.length && !evs.length && !lst.length && !hols.length) return;
  const cnt = calCounts[day.slice(0, 4) + '-' + (+day.slice(5, 7) - 1)] || {};
  const myMD = profile.dob ? profile.dob.slice(5) : '', when = new Date(day + 'T12:00:00'), today = day === ttToday();
  const nice = when.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const bdCard = r => { const twin = !r.is_me && myMD && bdayIn('2000-' + myMD, +day.slice(0, 4)) === day && profile.bday_cal !== false;
    const act = r.is_me ? `<button class="btn go" data-dc="celebrate">Celebrate in motion</button><button class="btn dc-ghost" data-dc="tile">Personalise my tile</button>`
      : r.minor ? `<p class="dc-note">${today ? 'Say happy birthday at the next Escapaid event.' : 'Their day is coming up. Celebrate them at the next Escapaid event.'}</p>` : viewerMinor() ? (r.handle ? `<button class="btn dc-ghost" data-dc="profile" data-h="${esc(r.handle)}">View profile</button>` : '') : `${today ? `<button class="btn go" data-dc="wish" data-id="${r.id}" ${r.wished ? 'disabled' : ''}>${r.wished ? 'Wished ✓' : 'Send a wish'}</button>` : ''}${!r.following ? `<button class="btn ${today ? 'dc-ghost' : 'go'}" data-dc="follow" data-id="${r.id}">${twin ? 'Follow your twin' : 'Follow'}</button>` : ''}<button class="btn dc-ghost" data-dc="profile" data-h="${esc(r.handle)}">View profile</button>`;
    return `<article class="dc-card dc-bd${r.is_me ? ' me' : ''}"><div class="dc-scene sc-${bdScene(r.scene)}" aria-hidden="true">${sceneHTML(r.scene)}</div>
      <div class="dc-top"><span class="dc-chip">${r.is_me ? "It's you" : twin ? 'Birthday twin' : 'Birthday'}</span><span class="dc-date">${today ? 'Today' : nice}</span></div>
      <div class="dc-hero"><span class="dc-av">${bdAv(r.avatar_url, r.display_name)}</span><b class="dc-deco bd-deco k-${bdK(r.deco)}">${bdDeco(r.deco)}</b></div>
      <h3 class="dc-name">${esc(r.display_name)}</h3>${r.handle ? `<p class="dc-h">@${esc(r.handle)}</p>` : ''}
      ${r.mood ? `<p class="dc-mood">“${esc(r.mood)}”</p>` : ''}
      <div class="dc-tags">${r.follows_me ? '<span>Follows you</span>' : ''}${r.following && !r.is_me ? '<span>Following</span>' : ''}${twin ? '<span>Same day as you</span>' : ''}</div>
      <div class="dc-act">${act}</div></article>`; };
  const evCard = (e, v) => { const f = calInfo ? calInfo(e) : { title: e.name, tag: 'Escapaid', detail: '' }, done = stamps.some(s => s.event_id === e.id), up = e.date >= ttToday();
    const parts = String(f.detail || '').split('·').map(x => x.trim()).filter(Boolean), kick = parts.length > 1 ? parts[0] : f.tag, place = parts.length > 1 ? parts.slice(1).join(' · ') : parts[0] || '';
    const mission = e.mission || (f.place && f.place.mission), photo = done && window.EscRewards && 'proofs' in ctl && EscRewards.due(e.id);
    const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
    const flag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>', gift = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5c-1.5-3.5-5-3.5-5-1.2 0 1.4 2.8 1.2 5 1.2zm0 0c1.5-3.5 5-3.5 5-1.2 0 1.4-2.8 1.2-5 1.2z"/></svg>';
    return `<article class="dc-card dc-ev" data-card="${e.id}">${band(e, `<span class="dc-chip esc">${done ? 'Roamed ✓' : esc(f.tag)}</span>`, v)}
      <div class="dc-body"><small class="dc-kick">${esc(kick)}</small><h3 class="dc-title">${esc(f.title)}</h3><p class="dc-place">${pin}${esc(place || 'Place TBA')}</p>${featWhy(e.id)}
      <ul class="dc-rows"><li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg><span><small>Starts</small>${esc(EscWeekend.known(e.starts) || 'TBA')}</span></li>${up && !done ? `${ourPrice(e) ? `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/></svg><span><small>Cost</small>${esc(ourPrice(e))}</span></li>` : ''}${ourClose(e) ? `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/></svg><span><small>Bookings</small>${ourClose(e) < ttToday() ? 'Closed' : 'Open until ' + EscWeekend.day(ourClose(e), { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ (\d)/, '\u00a0$1').replace(/(\d) /, '$1\u00a0')}</span></li>` : ''}` : ''}${mission ? `<li>${flag}<span><small>Mission</small>${esc(mission)}</span></li>` : ''}<li>${gift}<span><small>Earn</small>${earnLine(e, f)}</span></li></ul>
      <div class="dc-act">${!done && up ? `<button class="btn go" data-dc="book" data-id="${e.id}">Book</button>` : done ? `${photo ? `<button class="btn go" data-dc="proof" data-id="${e.id}">Mission complete</button>` : ''}<p class="dc-note">You were there. It's on your Trail Card.</p>` : ''}</div>${up && !done ? flagBtn(e.id) : ''}</div></article>`; };
  const lsCard = (l, v) => { const c = cnt[l.id] || {}, cx = l.status === 'cancelled', up = day >= ttToday(), sg = EscWeekend.sign(l, ttToday()), gone = sg === 'full' || sg === 'closed';
    const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
    const clock = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', tag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/></svg>', note = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/></svg>';
    const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3 19.5a5.5 5.5 0 0 1 11 0M15 14.2a4.6 4.6 0 0 1 6 4.6"/></svg>', bellI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/></svg>';
    const KN = EscWeekend.known, tbaT = !KN(l.starts), tbaP = !KN(l.venue), place = EscWeekend.spot({ place: l.venue, area: l.area }), tell = up && !cx && (tbaT || tbaP) && ctl.reminders === true;   // announced later: savers hear about it
    const when = [KN(l.starts) || 'TBA', l.end_date && l.end_date !== l.date ? 'until ' + new Date(l.end_date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''].filter(Boolean).join(' · ');
    return `<article class="dc-card dc-ox${cx ? ' cx' : ''}" data-card="${l.id}">${band(l, `<span class="dc-chip${gone && up ? ' dc-no' : ''}">${cx ? 'Cancelled' : gone && up ? EscWeekend.SIGNS[sg] : 'Around T&amp;T · ' + esc(lsCat(l))}</span>`, v)}
      <div class="dc-body"><small class="dc-kick">${l.organiser ? 'Hosted by ' + esc(l.organiser) : 'Outside event'}</small><h3 class="dc-title">${esc(l.title)}</h3><p class="dc-place">${pin}${esc(place)}</p>${featWhy(l.id)}
      <ul class="dc-rows"><li>${clock}<span><small>Starts</small>${esc(when)}</span></li><li>${tag}<span><small>Cost</small>${esc(EscWeekend.cost(l))}</span></li>${up && !cx && sg ? `<li class="sg-${sg}">${bellI}<span><small>Sign-up</small>${sg === 'full' ? 'Booked out' : sg === 'closed' ? 'Closed' : sg === 'open' ? 'Open' + (l.closes_on && l.closes_on >= ttToday() ? l.closes_on === ttToday() ? ', closes today' : ' until ' + EscWeekend.day(l.closes_on, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ (\d)/, '\u00a0$1').replace(/(\d) /, '$1\u00a0') : '') : ''}</span></li>` : ''}${(l.tags || []).length ? `<li>${heart}<span><small>Good for</small>${esc(EscWeekend.suits(l).join(', '))}</span></li>` : ''}${EscWeekend.noteOf(l.note) ? `<li>${note}<span><small>Good to know</small>${esc(EscWeekend.noteOf(l.note))}</span></li>` : ''}</ul>
      ${cx ? '<p class="dc-note">The organiser has cancelled this one.</p>' : `${l.dead && up ? '<p class="dc-note">The organiser\'s page isn\'t opening right now, so message them before you go.</p>' : ''}<div class="dc-act">${l.link && up ? `<button class="btn ${gone ? 'dc-ghost' : 'go'}" data-dc="reg" data-id="${l.id}">${gone ? 'Organiser\'s page' : 'View &amp; register'} <span aria-hidden="true">↗</span></button>` : ''}${up ? `<button class="btn ${l.link ? 'dc-ghost' : 'go'} dc-int" data-dc="int" data-id="${l.id}" aria-pressed="${!!saves[l.id]}">${saves[l.id] ? 'Saved ✓' : 'Save it'}</button>` : ''}</div><div class="dc-plan" data-plan="${l.id}"></div>${up ? `<div class="dc-quick"><button data-dc="cal" data-id="${l.id}">Add to calendar</button>${!tbaP ? `<button data-dc="map" data-id="${l.id}">Directions</button>` : ''}<button data-dc="send" data-id="${l.id}">Send to a friend</button></div><p class="dc-more">${crewGo[l.id] ? `<b>${esc(crewLine(l.id))}</b>` : c.interested > 2 ? `${c.interested} people saved this` : tell ? `Save it and we'll tell you when the ${tbaT ? tbaP ? 'time and place are' : 'time is' : 'place is'} announced.` : ''}</p>` : ''}`}
      <p class="dc-fine">Not an Escapaid event. Details come from the organiser and can change, so check their page before you go.</p>${up && !cx ? flagBtn(l.id) : ''}</div></article>`; };
  /* a holiday with nothing else on it: what it is, how many days it joins up to, and what's on in that stretch */
  const holCard = h => { const s = EscCal.stretch(day), f = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), up = day >= ttToday(), near = s ? [...calList.filter(l => l.status !== 'cancelled'), ...calEvents].filter(l => l.date >= s.from && l.date <= s.to && l.date >= ttToday()) : [], first = near.sort((a, b) => a.date.localeCompare(b.date))[0];
    return `<article class="dc-card dc-ox dc-hol"><div class="dc-band">${EscScenes.html('beach', { light: 'gold' })}<div class="dc-top"><span class="dc-chip dc-hc">${EscCal.SUN}${h.mas ? 'Days off' : 'Holiday'}</span></div></div>
      <div class="dc-body"><small class="dc-kick">${today ? 'Today' : nice}</small><h3 class="dc-title">${esc(h.n)}</h3><p class="dc-place">${h.mas ? 'Not an official public holiday, but most places close.' : h.moon ? 'Expected date. It’s confirmed closer to the time.' : h.lieu ? 'The day off for it, since it lands on a Sunday or another holiday' : `Public holiday in ${EscCal.where()}`}</p>
      ${s && s.days > 1 ? `<div class="dc-run"><b>${s.days}</b><span>days in a row<small>${f(s.from)} to ${f(s.to)}</small></span></div>` : ''}
      <div class="dc-act">${near.length ? `<button class="btn go" data-dc="near" data-d="${first.date}">${near.length} event${near.length > 1 ? 's' : ''} ${s.days > 1 ? 'in those days' : 'that day'}</button>` : ''}${up ? `<button class="btn ${near.length ? 'dc-ghost' : 'go'}" data-dc="pick">Spin the compass</button>` : ''}</div></div></article>`; };
  const mine = rows.filter(r => r.is_me), others = rows.filter(r => !r.is_me);
  const at = x => EscWeekend.mins(x.starts);   // time TBA goes last
  const evts = [...evs, ...lst].sort((a, b) => at(a) - at(b)), deck = [...mine, ...others, ...evts], justHol = !deck.length; if (justHol) deck.push({ hol: hols[0] });
  const seenK = {}, cards = deck.map(x => { if (x.hol) return holCard(x.hol); if ('bday' in x) return bdCard(x); const k = EscScenes.kind(x), v = seenK[k] = (seenK[k] ?? -1) + 1; return x.category ? lsCard(x, v) : evCard(x, v); });   // two of the same kind on one day: other people, facing the other way
  const stop = x => 'bday' in x ? ['Birthday', x.is_me ? 'You' : String(x.display_name).split(/\s+/)[0]] : [EscWeekend.time(x), x.category ? x.title : (calInfo ? calInfo(x).title : x.name)];
  const nEv = evs.length + lst.length;
  const parts = [when.toLocaleDateString('en-GB', { weekday: 'long' }), ...(justHol ? [] : hols.map(h => `${esc(h.n)}${h.lieu ? ' day off' : ''}${h.moon ? ', expected' : ''}`)), rows.length ? `${rows.length} birthday${rows.length > 1 ? 's' : ''}` : '', nEv ? `${nEv} event${nEv > 1 ? 's' : ''}` : ''].filter(Boolean), tag = parts.map((x, i) => `<span class="nb">${x}${i < parts.length - 1 ? ' ·' : ''}</span>`).join(' ');
  if (dcOpen) dcOpen.remove();
  const o = document.createElement('div'); o.className = 'dc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }));
  o.innerHTML = `<div class="dc-bg"></div><div class="dc-in"><div class="dc-hd"><div><small>${tag}</small><h2>${when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</h2></div><button class="dc-x" aria-label="Close">×</button></div>
    ${cards.length > 1 ? `<div class="dc-rail" role="group" aria-label="Go to">${deck.map((x, i) => { const [t, n] = stop(x); return `<button data-stop="${i}" aria-pressed="${!i}"><b>${esc(t)}</b><span>${esc(n)}</span></button>`; }).join('')}</div>` : ''}
    <div class="dc-track">${cards.join('')}</div></div>`;
  document.body.appendChild(o); document.body.classList.add('noscroll'); dcOpen = o;
  const tr = o.querySelector('.dc-track'), first = o.querySelector('.dc-card');
  if (from && !RM) { const a = from.getBoundingClientRect(), b = first.getBoundingClientRect();
    tr.style.transform = `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${Math.max(.12, a.width / b.width)})`; tr.style.opacity = '0'; }
  requestAnimationFrame(() => requestAnimationFrame(() => { o.classList.add('open'); tr.style.transform = ''; tr.style.opacity = ''; }));
  const close = () => { if (!o.isConnected) return; o.classList.remove('open'); o.classList.add('out'); document.body.classList.remove('noscroll'); setTimeout(() => { o.remove(); if (dcOpen === o) dcOpen = null; }, RM ? 0 : 280); };
  o.querySelector('.dc-x').onclick = close; o.querySelector('.dc-bg').onclick = close;
  o.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); o.querySelector('.dc-x').focus();
  const stops = [...o.querySelectorAll('.dc-rail button')], all = [...o.querySelectorAll('.dc-card')], rail = o.querySelector('.dc-rail');
  const go = (i, smooth) => tr.scrollTo({ left: all[i].offsetLeft - first.offsetLeft, behavior: smooth && !RM ? 'smooth' : 'instant' });
  const mark = i => { stops.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const b = stops[i]; if (b) rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: RM ? 'instant' : 'smooth' }); };
  stops.forEach((b, i) => b.onclick = () => go(i, true));
  o.querySelectorAll('[data-plan]').forEach(x => drawPlan(x, x.dataset.plan));
  // opens on the event they tapped; today, on the next one still to come; otherwise at the start of the day
  const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), next = today && !rows.length ? deck.findIndex(x => at(x) >= nowM) : 0;
  const start = focusId ? all.findIndex(c => c.dataset.card === focusId) : next;
  if (start > 0) requestAnimationFrame(() => go(start));
  if (all.length > 1 && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('ds-off', e.intersectionRatio < .15); e.target.classList.toggle('ds-no', !e.isIntersecting); }), { root: tr, threshold: [0, .15] }); all.forEach(c => io.observe(c)); }   // the art only moves on the card you can see
  if (stops.length) { let was = -1; const see = () => { const i = Math.round(tr.scrollLeft / (first.offsetWidth + 14)); if (i !== was) { was = i; mark(i); } }; tr.addEventListener('scroll', see, { passive: true }); }
  o.querySelectorAll('[data-dc]').forEach(b => b.onclick = async () => { if (b.dataset.dc === 'near') { close(); return openOn(b.dataset.d); } if (b.dataset.dc === 'pick') { close(); return openSpin(); } const k = b.dataset.dc, r = rows.find(x => x.id === b.dataset.id);
    if (k === 'book') { close(); return openBooking(b.dataset.id); }
    if (k === 'proof') { close(); return setTimeout(() => EscRewards.send(b.dataset.id), 300); }
    if (k === 'reg') { const l = calList.find(x => x.id === b.dataset.id); if (!l || !l.link) return; sb.rpc('listing_click', { p_id: l.id }).then(() => {}, () => {}); window.open(l.link, '_blank', 'noopener'); return; }
    if (k === 'int') { const id = b.dataset.id, was = !!saves[id]; b.disabled = true; const e2 = was ? await dropPlan(id) : await savePlan(id); b.disabled = false; if (e2) return toast(friendly(e2));
      b.setAttribute('aria-pressed', !was); b.textContent = was ? 'Save it' : 'Saved ✓'; drawPlan(o.querySelector(`[data-plan="${id}"]`), id); if (!was) toast('Saved to your plans'); return; }
    if (k === 'flag') { const l = calList.find(x => x.id === b.dataset.id), e = l ? null : calEvents.find(x => x.id === b.dataset.id); return (l || e) && flagSheet(b.dataset.id, l ? l.title : calInfo ? calInfo(e).title : e.name); }
    if (k === 'cal') { const l = calList.find(x => x.id === b.dataset.id); return l && calendarSheet(l); }
    if (k === 'map') { const l = calList.find(x => x.id === b.dataset.id); const u = l && EscWeekend.maps({ place: l.venue, area: l.area }); return u && (wayTo(u) || window.open(u, '_blank', 'noopener')); }
    if (k === 'send') { const l = calList.find(x => x.id === b.dataset.id); return l && sendEvent(l); }
    if (k === 'celebrate') { close(); return openBdaySheet(); }
    if (k === 'tile') { close(); setView('me'); return meGo('bday'); }
    if (k === 'profile') { close(); return openProfile(b.dataset.h); }
    if (k === 'wish') return openWishSheet(r, () => { $('sheet').hidden = true; b.textContent = 'Wished ✓'; b.disabled = true; });
    if (k === 'follow') { b.disabled = true; const { error } = await sb.from('follows').insert({ follower: user.id, followee: r.id }); if (error) { b.disabled = false; return toast(friendly(error)); }
      const { data: fr } = await sb.from('follows').select('accepted').eq('follower', user.id).eq('followee', r.id).maybeSingle(); const req = fr && fr.accepted === false;
      r.following = !req; setupFollow = true; b.textContent = req ? 'Requested' : 'Following ✓'; toast(req ? 'Request sent' : `You follow ${String(r.display_name).split(/\s+/)[0]}`); }
  });
}
/* Me: birthday settings and tile */
function renderBdayPanel() {
  const el = $('meBday'); if (!el) return; if (!bdayOK()) { el.hidden = true; return; }
  const minor = profile.dob && age(profile.dob) < 18, d = profile.dob ? +bdayIn(profile.dob, 2026).slice(8) : 1, deco = bdK(profile.bday_deco), scene = bdScene(profile.bday_scene);
  const when = profile.dob ? new Date(bdayIn(profile.dob, 2026) + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : '';
  el.innerHTML = `<div class="row sp"><b>Your birthday tile</b>${BDAY_LIVE ? '' : '<span class="chip">Team preview</span>'}</div>
    <p class="hint" style="margin:6px 0 12px">This is what Roamers see when they tap your day on the calendar.</p>
    <div class="dc-card dc-bd me dc-mini"><div class="dc-scene sc-${scene}" aria-hidden="true">${sceneHTML(scene)}</div>
      <div class="dc-top"><span class="dc-chip">Birthday</span><span class="dc-date">${esc(when)}</span></div>
      <div class="dc-hero"><span class="dc-av">${bdAv(profile.avatar_url, profile.display_name)}</span><b class="dc-deco bd-deco k-${deco}">${bdDeco(deco)}</b></div>
      <h3 class="dc-name">${esc(profile.display_name)}</h3><p class="dc-h">@${esc(profile.handle)}</p><p class="dc-mood" id="bdMoodPrev"${profile.bday_mood ? '' : ' hidden'}>“${esc(profile.bday_mood || '')}”</p></div>
    <p class="f" style="margin:18px 0 8px">Decoration</p>
    <div class="bd-sw" role="radiogroup" aria-label="Decoration">${Object.entries(BD_DECO).map(([k, v]) => `<button role="radio" data-bdc="${k}" aria-checked="${deco === k && !!profile.bday_deco}" aria-label="${v[0]}"><i>${d}</i><b class="bd-deco k-${k}">${v[1]}</b></button>`).join('')}</div>
    <p class="f" style="margin:18px 0 8px">Card scene</p>
    <div class="bd-sc" role="radiogroup" aria-label="Card scene">${Object.entries(BD_SCENES).map(([k, v]) => `<button role="radio" data-bsc="${k}" aria-checked="${scene === k && !!profile.bday_scene}"><span class="dc-scene sc-${k}" aria-hidden="true">${sceneHTML(k)}</span><small>${v}</small></button>`).join('')}</div>
    <p class="f" style="margin:18px 0 8px">Birthday mood</p>
    <p class="hint" style="margin:-2px 0 8px">Say anything for your day. Everyone who taps your birthday sees it.</p>
    <div class="bd-mi"><input type="text" id="bdMood" maxlength="60" placeholder="e.g. Out moving, somewhere new" value="${esc(profile.bday_mood || '')}"><span id="bdMoodN">${(profile.bday_mood || '').length}/60</span></div>
    <div class="err" id="bdMoodErr" role="alert"></div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn sm go" id="bdMoodSave">Save mood</button>${profile.bday_mood ? '<button class="btn sm" id="bdMoodClear">Clear</button>' : ''}</div>
    <div id="meTwins"></div>
    <label class="chk"><input type="checkbox" id="bdCal" ${profile.bday_cal !== false ? 'checked' : ''}><span>Show my birthday on the Escapaid calendar. ${minor ? 'Roamers see the day with your first name, last initial and photo, never the year.' : 'Roamers see the day, never the year, and can send a wish on the day.' + (profile.visibility === 'private' ? ' Your profile is private, so only followers you approve see it.' : '')}</span></label>
    <label class="chk"><input type="checkbox" id="bdOn" ${profile.bday_on !== false ? 'checked' : ''}><span>Celebrate my birthday: a birthday moment, a yearly badge and a card to share, on the day.</span></label>
    <button class="btn sm" id="bdPrev" style="margin-top:14px">Preview my birthday</button>`;
  const save = async (k, v, box) => { box.disabled = true; const { error } = await sb.from('profiles').update({ [k]: v }).eq('id', user.id); box.disabled = false;
    if (error) { box.checked = !v; return toast(/bday_/.test(error.message) ? 'Birthdays switch on soon.' : friendly(error)); } profile[k] = v; calBd = {}; bdTwins = null; toast('Saved'); renderBdayPanel(); };
  $('bdOn').onchange = e => save('bday_on', e.target.checked, e.target);
  $('bdCal').onchange = e => save('bday_cal', e.target.checked, e.target);
  const pick = async upd => { const was = {}; Object.keys(upd).forEach(k => was[k] = profile[k]); Object.assign(profile, upd); renderBdayPanel();
    const { error } = await sb.from('profiles').update(upd).eq('id', user.id);
    if (error) { Object.assign(profile, was); renderBdayPanel(); return toast(/bday_/.test(error.message) ? 'Birthdays switch on soon.' : friendly(error)); }
    calBd = {}; renderSetupCard(); };
  el.querySelectorAll('[data-bdc]').forEach(b => b.onclick = () => pick({ bday_deco: b.dataset.bdc }));
  el.querySelectorAll('[data-bsc]').forEach(b => b.onclick = () => pick({ bday_scene: b.dataset.bsc }));
  const mi = $('bdMood'), mprev = $('bdMoodPrev'), merr = $('bdMoodErr');
  const live = () => { const v = mi.value.trim(); $('bdMoodN').textContent = mi.value.length + '/60'; mprev.hidden = !v; mprev.textContent = '“' + v + '”'; merr.textContent = v ? moodBad(v) : ''; };
  mi.oninput = live;
  const saveMood = async v => { const bad = v && moodBad(v); if (bad) return merr.textContent = bad;
    $('bdMoodSave').disabled = true; const { error } = await sb.from('profiles').update({ bday_mood: v || null }).eq('id', user.id); $('bdMoodSave').disabled = false;
    if (error) return merr.textContent = /bday_/.test(error.message) ? 'Birthdays switch on soon.' : error.message.replace(/^.*?:\s/, '');
    profile.bday_mood = v || null; calBd = {}; toast(v ? 'Mood saved' : 'Mood cleared'); renderBdayPanel(); };
  $('bdMoodSave').onclick = () => saveMood(mi.value.trim().replace(/\s+/g, ' '));
  if ($('bdMoodClear')) $('bdMoodClear').onclick = () => saveMood('');
  $('bdPrev').onclick = () => checkBirthday(true);
  if (profile.bday_cal !== false) loadTwins().then(t => { const box = $('meTwins'); if (!box || !t.length) return;
    const rows = t.map(r => ({ ...r, bday: bdayIn(profile.dob, +ttToday().slice(0, 4)) })); box.innerHTML = twinsBlock(rows.slice(0, 5), 'in-me'); wireBdRows(box, rows, () => renderBdayPanel()); });
}
/* Crew: birthdays of people you follow, today and this week */
async function loadCrewBdays() {
  const el = $('crewBday'); if (!el || !bdayOK()) return;
  const { data, error } = await sb.rpc('crew_birthdays'); if (error || !(data || []).length) { el.innerHTML = ''; return; }
  const rows = data.map(r => ({ ...r, bday: isoD(ttPlus(r.days)), following: true }));
  const draw = () => { el.innerHTML = `<p class="crew-sub">Birthdays in your Crew</p><ul class="bd-day">${rows.map(bdRow).join('')}</ul>`; wireBdRows(el, rows, () => { $('sheet').hidden = true; draw(); }); };
  draw();
}
/* Staff: birthdays this week (founder and admins) */
async function renderStaffBdays(el) {
  if (!el) return; const { data, error } = await sb.rpc('staff_birthdays_week');
  if (error) { el.innerHTML = `<p class="hint">${/staff_birthdays_week/.test(error.message) ? 'Switches on with the birthday patch.' : esc(friendly(error))}</p>`; return; }
  el.innerHTML = (data || []).length ? `<ul class="list">${data.map(r => `<li><button data-h="${esc(r.handle)}">${esc(r.display_name)}${r.on_team ? ' · Team' : ''}${r.minor ? ' · Under 18, keep it private' : ''} <span>${r.days === 0 ? 'Today' : ttPlus(r.days).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span></button>${r.mood ? `<div class="st-mood"><span>“${esc(r.mood)}”</span><button class="link" data-clr="${r.id}">Clear mood</button></div>` : ''}</li>`).join('')}</ul>`
    : '<p class="hint">No birthdays in the next 7 days.</p>';
  el.querySelectorAll('[data-h]').forEach(x => x.onclick = () => openProfile(x.dataset.h));
  el.querySelectorAll('[data-clr]').forEach(b => b.onclick = async () => { b.disabled = true; const { error: e2 } = await sb.rpc('staff_clear_bday_mood', { p_id: b.dataset.clr }); if (e2) { b.disabled = false; return toast(friendly(e2)); } toast('Mood cleared'); calBd = {}; renderStaffBdays(el); });
}
/* ---------- Set up your account: photo, bio, birthday tile, then the optional extras ---------- */
let setupFollow = null;
async function setupSteps() {
  const minor = profile.dob && age(profile.dob) < 18, so = profile.socials || {};
  if (setupFollow === null && !minor) { const { count } = await sb.from('follows').select('followee', { count: 'exact', head: true }).eq('follower', user.id); setupFollow = (count || 0) > 0; }
  let push = false; try { push = typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!(await mySub()); } catch (e) {}
  return [
    { k: 'photo', t: 'Add a profile photo', d: "So your Crew knows it's you.", done: !!profile.avatar_url },
    { k: 'bio', t: 'Write a short bio', d: 'Who you are and how you like to move.', done: (profile.bio || '').trim().length >= 10 },
    { k: 'tile', t: 'Personalise your birthday tile', d: 'Pick a decoration, a card scene and your birthday mood.', done: !!BD_DECO[profile.bday_deco] },
    { k: 'push', t: 'Turn on notifications', d: 'Bookings, packs, hike reminders and birthday wishes.', done: push, opt: true },
    { k: 'socials', t: 'Add your Instagram or TikTok', d: 'Lets Roamers find you elsewhere.', done: !!(so.instagram || so.tiktok), opt: true },
    ...(minor ? [] : [{ k: 'follow', t: 'Follow a Roamer', d: 'Start your Crew.', done: !!setupFollow, opt: true }])];
}
const setupHTML = s => `<ol class="su-l">${s.map(x => `<li class="${x.done ? 'done' : ''}"><button data-su="${x.k}" ${x.done ? 'disabled' : ''}><i>${x.done ? '✓' : ''}</i><span><b>${x.t}${x.opt ? ' <em>Optional</em>' : ''}</b><small>${x.d}</small></span>${x.done ? '' : '<u>›</u>'}</button></li>`).join('')}</ol>`;
function goSetup(k) {
  const f = document.querySelector('.full.full-esc.su-full'); if (f) f.querySelector('.full-x').click();
  if (k === 'follow') { setView('social'); setTimeout(() => { const q = $('crewQ'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300); return; }
  setView('me');
  const page = { photo: 'profile', bio: 'profile', socials: 'profile', tile: 'bday', push: 'notif' }[k]; meGo(page);
  if (k === 'photo') { const i = $('avIn'); if (i) i.click(); return; }
  const id = { bio: 'meBio', socials: 'meIg' }[k];
  if (id) setTimeout(() => { const el = $(id); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => el.focus(), 400); }, 250);
}
async function renderSetupCard() {
  const el = $('meSetup'); if (!el) return; if (!bdayOK()) { el.innerHTML = ''; return; }
  const s = await setupSteps(), need = s.filter(x => !x.opt), done = s.filter(x => x.done).length;
  if (need.every(x => x.done)) { el.innerHTML = ''; attnSet('setup', false); claimProfileBadge(); return; }
  if (setupSnoozed()) { el.innerHTML = ''; attnSet('setup', false); return; }
  el.innerHTML = `<button class="su-mini su-card" id="meSetupCard"><span class="su-ring" style="--p:${Math.round(done / s.length * 100)}"><b>${done}/${s.length}</b></span><span class="su-mt"><b>Set up your account</b><small>${need.filter(x => !x.done).map(x => ({ photo: 'Photo', bio: 'Bio', tile: 'Birthday tile' }[x.k])).join(' · ') + ' to go'}</small></span><i class="mm-a">›</i></button>`;
  attnSet('setup', true);
  $('meSetupCard').onclick = () => checkSetup(0, true);
}
const trHint = () => myBadges.some(b => b.badge === 'profile_complete') ? '' : `<div class="su-rw">${profileCompleteSVG('')}<span><b>Unlock the Fully Kitted badge</b><small>Add your photo, a bio and your birthday tile.</small></span></div>`;
let pcClaiming = false;
async function claimProfileBadge() {
  if (pcClaiming || !bdayOK() || myBadges.some(b => b.badge === 'profile_complete')) return; pcClaiming = true;
  const { data, error } = await sb.rpc('claim_profile_badge'); pcClaiming = false;
  if (!error && data) loadBadges();
}
/* What's new: shown once per release to everyone already in the app (team only while BDAY_LIVE is false) */
const wnSvg = d => () => `<b class="wn-ic wn-ln"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></b>`;
const WHATS_NEW = { id: 'weekend-dec-2026', title: 'Your weekend, sorted', lead: 'What\'s on across T&amp;T, first thing in the Calendar.', items: [
  { ic: wnSvg('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2.3 2.3 4.7-4.6"/>'), t: 'This weekend, up top', d: 'Hikes, runs, rides and more, from us and from other organisers. Your kind of thing is marked.' },
  { ic: wnSvg('<path d="M6.5 4h11v16L12 15.8 6.5 20z"/>'), t: 'Save your plans', d: 'Add a private note, put it in your phone\'s calendar, and let your Crew see you\'re going if you want.' },
  { ic: wnSvg('<path d="M21 4 3 11l7 3 3 7z"/><path d="m10 14 5-5"/>'), t: 'Send it to a friend', d: 'One tap puts it in your chat. They don\'t need an account to see it.' },
  { ic: wnSvg('<path d="M13 3 5 13.5h6L10 21l9-11.5h-6z"/>'), t: 'Opens faster', d: 'The app starts on your last view, even when the signal is weak.' },
  { ic: wnSvg('<path d="M12 3 4.5 6v5.5c0 4.7 3.2 7.8 7.5 9.5 4.3-1.7 7.5-4.8 7.5-9.5V6zM9 12l2.2 2.2L15.2 10"/>'), t: 'You\'re in control', d: 'Report or block at the bottom of any profile. Download your data or delete your account in Me, under Account.' }] };
/* Christmas 2026: the same news, wrapped (gift.js). For anybody who hasn't opened the app since the changes. Merry Christmas until Boxing Day, Happy holidays until 6 January, then the plain list above. See it any time at ?go=gift */
const GIFT = { id: 'xmas-2026-day', wrap: '2026-12-24', from: '2026-12-25', xmas: '2026-12-26', to: '2027-01-06' };   // wrap: from here it's under the tree, wrapped, with a countdown. from: it opens for everybody
const giftDue = () => { const d = ttToday(); return !!profile && bdayOK() && d >= GIFT.from && d <= GIFT.to && (d > GIFT.from || ctl.diary === 'on') && !ls.get('wn_' + GIFT.id + '_' + user.id, 0); };   // everybody gets it once. On the first day it waits for the map to be switched on, so nobody opens it without it
let gifting = false;
async function openGift(force) { if (gifting) return; gifting = true; try { await giveGift(force); } finally { gifting = false; } }
async function giveGift(force) { await loadLib('gift.js?v=4', () => window.EscGift); if (!window.EscRewards) await Promise.race([loadRewards().catch(() => {}), new Promise(r => setTimeout(r, 2500))]);   // so the location card tile has its card
  const today = ttToday(), wrapped = today >= GIFT.wrap && today < GIFT.from;
  if (!wrapped && (!force || giftDue())) { ls.set('wn_' + GIFT.id + '_' + user.id, 1); ls.set('wn_' + WHATS_NEW.id + '_' + user.id, 1); }
  EscGift.init({ mute: () => !allSnd(), peek: () => ['founder', 'admin'].includes(staffRole), sound: loadSound, esc, openFull, still: RM, name: () => String(profile.display_name || 'you').trim().split(/\s+/)[0], scene: k => EscScenes.html(k, { light: 'gold' }), pack: () => packHTML('mission', 3), logo: c => `<svg class="${c}" viewBox="23 17 1957 707" aria-hidden="true"><use href="#escMark"/></svg>`,
    cards: () => window.EscRewards && EscRewards.got ? EscRewards.got() : [], stamp: c => EscRewards.card(c), blank: () => window.EscRewards ? EscRewards.card() : '', has: k => k === 'map' ? mapOpen() : ctl.activity === 'on' && grown(), done: go => { if (go) setView(go === 'map' ? 'map' : 'cal'); setTimeout(() => celebrateBadges(), 700); } });
  EscGift.open(today <= GIFT.xmas ? 'xmas' : 'holiday', wrapped ? Date.parse(GIFT.from + 'T00:00:00-04:00') : 0); }
/* the Roambook, for whoever was already here when it opened to them (roambook/meet.js). Once, on any of their phones. Not for people who met it in the sign-up, or who've already made theirs */
const meetSeen = () => !!(ls.get('wn_rbk_' + user.id, 0) || (user.user_metadata || {}).ob_rb);
async function meetBook(force) { await bookLib(); const S = EscDiary.core.state(), G = Object.values(S.covers || {}); if (!EscRoambook.on()) return false; if (!force && ((S.seen || []).includes('meet') || G.length)) { ls.set('wn_rbk_' + user.id, 1); return false; } await loadLib('roambook/meet.js?v=1', () => window.EscMeet); const P = EscRoambook.all().sort((a, b) => b.date.localeCompare(a.date)), top = P.find(p => (p.photos || []).length), photo = top ? await EscDiary.core.photo(top.photos[0]).catch(() => null) : null;
  if (!force && document.querySelector('#tour, .full, .bdg-cel, .dc, .sheet:not([hidden])')) return false; ls.set('wn_rbk_' + user.id, 1); EscDiary.core.saw('meet'); EscRoambook.hand('EscMark'); EscMeet.open({ esc, openFull, name: String(profile.display_name || '').trim().split(/\s+/)[0].slice(0, 14), count: P.length, photo, title: top && top.title, cover: G[G.length - 1], still: RM, buzz, go: () => { setView('roam'); setTimeout(() => openBook({}), 80); } }); return true; }
async function checkWhatsNew(n = 0) {
  if (!profile || !bdayOK()) return; { const d = ttToday(); if (d >= GIFT.wrap && d < GIFT.from) return; }   // the day before, nothing gives it away
  const key = 'wn_' + WHATS_NEW.id + '_' + user.id; if (ls.get(key, 0) && !giftDue() && (!bookOpen() || meetSeen())) return;
  if (document.querySelector('#tour, .full, .bdg-cel, .dc, .sheet:not([hidden])')) return n < 10 && setTimeout(() => checkWhatsNew(n + 1), 4000);
  if (giftDue()) try { return await openGift(); } catch (e) {}   // no signal: the plain list instead
  if (ls.get(key, 0)) return void await meetBook().catch(() => {});   // one thing each time they open the app
  ls.set(key, 1);
  const o = openFull(`<div class="wn"><small class="bd-k">New in Escapaid</small><h2 class="wn-h">${WHATS_NEW.title}</h2>
    <p class="bd-l">${WHATS_NEW.lead}</p>
    <ul class="wn-l">${WHATS_NEW.items.map((x, i) => `<li style="--n:${i}">${x.ic()}<span><b>${x.t}</b><small>${x.d}</small></span></li>`).join('')}</ul>
    <div class="bd-cta"><button class="btn go" id="wnCal">See this weekend</button></div></div>`, 'bday');
  o.querySelector('#wnCal').onclick = () => { o.querySelector('.full-x').click(); setView('cal'); };
}
const SETUP_SNOOZE_DAYS = 4;
const setupSnoozed = () => (ls.get('setup_later_' + user.id, '') || '') > ttToday();
const snoozeSetup = () => { ls.set('setup_later_' + user.id, isoD(ttPlus(SETUP_SNOOZE_DAYS))); attnSet('setup', false); renderSetupCard(); };
async function checkSetup(n = 0, force) {
  if (!profile || !bdayOK() || (!force && (setupSnoozed() || ls.get('setup_pop_' + user.id, '') === ttToday()))) return;
  if (!force && document.querySelector('#tour, .full, .bdg-cel, .sheet:not([hidden])')) return n < 8 && setTimeout(() => checkSetup(n + 1), 5000);
  const s = await setupSteps(); if (s.filter(x => !x.opt).every(x => x.done)) return claimProfileBadge();
  const done = s.filter(x => x.done).length;
  const o = openFull(`<div class="full-hd"><small>Welcome, ${firstName()}</small><h2>Set up your account</h2></div>
    <p class="muted" style="margin:-6px 0 14px">Takes a minute. Complete profiles get found, followed and wished on their birthday.</p>
    <div class="panel su"><div class="row sp"><b>${done} of ${s.length} done</b></div><div class="su-bar"><i style="width:${Math.round(done / s.length * 100)}%"></i></div>${setupHTML(s)}${trHint()}</div>
    <button class="btn" id="suLater" style="width:100%;margin-top:6px">Remind me later</button>`, 'esc');
  o.classList.add('su-full');
  o.querySelectorAll('[data-su]').forEach(b => b.onclick = () => goSetup(b.dataset.su));
  o.querySelector('#suLater').onclick = () => { snoozeSetup(); o.querySelector('.full-x').click(); toast(`We'll remind you in ${SETUP_SNOOZE_DAYS} days`); };
  const x = o.querySelector('.full-x'), close = x.onclick; x.onclick = () => { ls.set('setup_pop_' + user.id, ttToday()); close(); };
}
/* ---------- Badges: given by the database only; each one plays its unlock moment once ---------- */
const BADGES = {
  new_roamer: { name: 'New Roamer', how: 'Made an Escapaid account', line: 'You made your Escapaid account. Welcome to Escapaid.' },
  profile_complete: { name: 'Fully Kitted', how: 'Completed your profile', line: "Photo, bio and birthday tile, all set. You're Fully Kitted." }
};
function profileCompleteSVG(cls) {
  return `<svg class="bdg bdg-tr ${cls}" viewBox="0 0 120 124" aria-hidden="true"><defs>
    <linearGradient id="trG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FFAE"/><stop offset=".5" stop-color="#C9D870"/><stop offset="1" stop-color="#7C8A22"/></linearGradient>
    <radialGradient id="trC" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#4D5A12"/><stop offset="1" stop-color="#141802"/></radialGradient>
    <linearGradient id="trS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="trK"><polygon points="106.2,77.1 79.1,104.2 40.9,104.2 13.8,77.1 13.8,38.9 40.9,11.8 79.1,11.8 106.2,38.9"/></clipPath></defs>
    <polygon points="106.2,77.1 79.1,104.2 40.9,104.2 13.8,77.1 13.8,38.9 40.9,11.8 79.1,11.8 106.2,38.9" fill="url(#trG)"/><polygon points="106.2,77.1 79.1,104.2 40.9,104.2 13.8,77.1 13.8,38.9 40.9,11.8 79.1,11.8 106.2,38.9" fill="none" stroke="#262C02" stroke-opacity=".35" stroke-width="1"/>
    <polygon points="97.0,73.3 75.3,95.0 44.7,95.0 23.0,73.3 23.0,42.7 44.7,21.0 75.3,21.0 97.0,42.7" fill="url(#trC)"/>
    <g stroke="#262C02" stroke-opacity=".3" stroke-width="1"><line x1="97.0" y1="73.3" x2="106.2" y2="77.1"/><line x1="75.3" y1="95.0" x2="79.1" y2="104.2"/><line x1="44.7" y1="95.0" x2="40.9" y2="104.2"/><line x1="23.0" y1="73.3" x2="13.8" y2="77.1"/><line x1="23.0" y1="42.7" x2="13.8" y2="38.9"/><line x1="44.7" y1="21.0" x2="40.9" y2="11.8"/><line x1="75.3" y1="21.0" x2="79.1" y2="11.8"/><line x1="97.0" y1="42.7" x2="106.2" y2="38.9"/></g><g fill="#F4FFAE"><path d="M38 33l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/><path d="M84 37l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/><path d="M80 69l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></g>
    <circle cx="60" cy="56" r="21" fill="#FF9900"/><circle cx="60" cy="56" r="21" fill="none" stroke="#F4FFAE" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="2 3.2"/><path d="M50 56.5l7 7 13.5-14" fill="none" stroke="#262C02" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g clip-path="url(#trK)"><rect class="tr-shine" x="-40" y="-10" width="26" height="150" fill="url(#trS)" transform="rotate(20 60 60)"/></g>
    <path d="M8 88h104l-7 10 7 10H8l7-10z" fill="#FF9900"/><path d="M8 88l7 10-7 10" fill="#C8442B" opacity=".5"/><path d="M112 88l-7 10 7 10" fill="#C8442B" opacity=".5"/>
    <text x="60" y="101.2" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="900" font-size="8.6" letter-spacing="1.3" fill="#262C02">FULLY KITTED</text></svg>`;
}
function badgeSVG(k, cls = '') {
  if (/^bday_\d{4}$/.test(k)) return bdaySVG(k, cls);
  if (k === 'profile_complete') return profileCompleteSVG(cls);
  return `<svg class="bdg ${cls}" viewBox="0 0 120 120" aria-hidden="true"><defs>
    <linearGradient id="bgR${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB547"/><stop offset=".5" stop-color="#F4FFAE"/><stop offset="1" stop-color="#FF9900"/></linearGradient>
    <radialGradient id="bgC${k}" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#4D5A12"/><stop offset="1" stop-color="#1B2002"/></radialGradient></defs>
    <circle cx="60" cy="60" r="56" fill="url(#bgR${k})"/><circle cx="60" cy="60" r="47" fill="url(#bgC${k})"/>
    <circle cx="60" cy="60" r="47" fill="none" stroke="#F4FFAE" stroke-opacity=".35" stroke-dasharray="2 5"/>
    <circle cx="78" cy="42" r="8" fill="#FF9900"/><path d="M24 82 48 50l12 15 9-10 27 27z" fill="#F4FFAE"/><path d="M48 50l5 7-5-1.5-4 3.5z" fill="#262C02"/>
    <path d="M14 84h92l-6 14H20z" fill="#FF9900"/><text x="60" y="94.5" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="900" font-size="${BADGES[k].name.length > 11 ? 8.6 : 10.5}" letter-spacing="${BADGES[k].name.length > 11 ? 1 : 1.6}" fill="#262C02">${esc(BADGES[k].name.toUpperCase())}</text></svg>`;
}
let myBadges = [];
const tourDue = () => !ls.get('tour1_' + user.id, 0) && !(user.user_metadata || {}).tour1;   // first-timers see the app guide first; badges and cards follow when it closes
async function loadBadges() {
  const { data, error } = await sb.from('user_badges').select('badge,earned_at,seen_at').order('earned_at'); if (error) return;
  (data || []).forEach(b => { const m = /^bday_(\d{4})$/.exec(b.badge); if (m) bdayBadge(m[1]); }); myBadges = (data || []).filter(b => BADGES[b.badge]); renderBadgesPanel();
  if (!document.querySelector('#tour') && !tourDue()) celebrateBadges();
}
function celebrateBadges() {
  if (document.querySelector('.bdg-cel')) return; const b = myBadges.find(x => !x.seen_at); if (!b) return rewardNews();
  const d = BADGES[b.badge], o = document.createElement('div'); o.className = 'bdg-cel'; setTimeout(() => snd('win'), 250); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Badge unlocked');
  o.innerHTML = `<div class="bdg-in"><small>Badge unlocked</small><div class="bdg-stage"><i class="bdg-halo"></i><i class="bdg-rays"></i>${badgeSVG(b.badge, 'big')}</div>
    <h2>${esc(d.name)}</h2><p>${esc(d.line)}</p><p class="bdg-where">Your badges live in <b>Me → Badges</b>. More unlock as you roam.</p>
    <div class="row" style="gap:10px;justify-content:center"><button class="btn" id="bdgOk">Nice</button><button class="btn go" id="bdgGo">See my badges</button></div></div>`;
  document.body.appendChild(o);
  const done = go => { b.seen_at = new Date().toISOString(); sb.rpc('badge_seen', { p_badge: b.badge }).then(() => {}); o.classList.add('out'); setTimeout(() => { o.remove(); if (go) { setView('me'); setTimeout(() => { const p = $('meBadges'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250); } else celebrateBadges(); }, 300); };
  o.querySelector('#bdgOk').onclick = () => done(false); o.querySelector('#bdgGo').onclick = () => done(true); o.querySelector('#bdgGo').focus();
}
function renderBadgesPanel() {
  const el = $('meBadges'); if (!el) return;
  el.innerHTML = `<div class="row sp"><b>Badges</b><span class="muted">${myBadges.length} earned</span></div>
    <div class="bdg-grid">${myBadges.map(b => `<div class="bdg-it">${badgeSVG(b.badge)}<b>${esc(BADGES[b.badge].name)}</b><small>${esc(BADGES[b.badge].how)}</small></div>`).join('')}
    ${[1, 2, 3].map(() => '<div class="bdg-it lock"><span class="bdg-q">?</span><b>Locked</b><small>Unlocks as you roam</small></div>').join('')}</div>`;
}

/* ---------- Roamer profile: tap a name or photo anywhere people are listed ---------- */
/* ---------- Profile unlocks (approved 3 Dec): own banner after 3 verified hikes, colours after 6, photo frame for finishing the season ---------- */
const ACCENTS = { mango: ['#FF9900', '#F4C46B', 'Mango'], lime: ['#F4FFAE', '#A9B27A', 'Lime'], sea: ['#2F9C95', '#9ED3DA', 'Sea glass'], sunset: ['#FF9900', '#C8442B', 'Sunset'], ridge: ['#5D6B8A', '#9ED3DA', 'Ridge'], canopy: ['#4F7F24', '#D9E68A', 'Canopy'] };
const UNLOCKS = [{ k: 'banner', n: 3, name: 'Your own banner', how: '3 verified hikes' }, { k: 'accent', n: 6, name: 'Profile colours', how: '6 verified hikes' }, { k: 'frame', n: 7, name: 'Season photo frame', how: 'Finish the season' }];
const BASE_BANNER = '<svg viewBox="0 0 300 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="196" cy="40" r="14" fill="#F4FFAE" opacity=".9"/><path d="M0 100 70 42l30 26 36-38 60 70z" fill="#3E4A12"/><path d="M110 100l70-56 40 30 30-20 50 46z" fill="#1d2208"/><path d="M136 30l9 10-9-3-7 6z" fill="#F4FFAE"/></svg>';
function bannerHTML(p) {
  const ban = okImg(p.banner_url), ac = p.accent && ACCENTS[p.accent], bg = ban ? `background-image:url('${esc(ban)}')` : ac ? `background:linear-gradient(135deg,${ac[0]},${ac[1]})` : '';
  return `<div class="rp-ban${ban ? ' img' : ''}" style="${bg}">${ban ? '' : BASE_BANNER}</div>`;
}
function rpAvatar(p, ini) { return `<span class="rp-av${p.frame ? ' fr' : ''}">${okImg(p.avatar_url) ? `<img src="${esc(p.avatar_url)}" alt="">` : ini(p.display_name)}${p.frame ? '<i class="rp-fr-tag" title="Finished the season">★</i>' : ''}</span>`; }
async function toggleFollow(p) { // follow, cancel a request, or unfollow
  return p.following || p.requested ? sb.from('follows').delete().eq('follower', user.id).eq('followee', p.id) : sb.from('follows').insert({ follower: user.id, followee: p.id });
}
/* Interests (picked in the welcome, patch 27): shown on the Roamer profile, edited in Me > Edit profile. Same list and icons as welcome.html */
const INTERESTS = [['Hikes', '<path d="M3 20l6-11 4 6 3-4 5 9z"/><circle cx="17" cy="5" r="2"/>'], ['Runs & 5Ks', '<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4h5l2 4 3 1M11 15l-2-3"/>'], ['Swimming', '<circle cx="16.5" cy="5.5" r="2"/><path d="M6 11.5l4.5-3.5 3 3.2M3 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 19.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>'], ['Beach days', '<path d="M3 19c3-2 6-2 9 0s6 2 9 0M12 15V7M12 7C9 4 5 5 4 8M12 7c3-3 7-2 8 1M12 7c-1-3 1-5 3-5"/>'], ['Cycling', '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3 7M14 5h3"/>'], ['Fitness classes', '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>'], ['Sports & games', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>'], ['Exploring T&T', '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>']];
const intIcon = v => { const f = INTERESTS.find(x => x[0] === v); return f ? `<svg viewBox="0 0 24 24" aria-hidden="true">${f[1]}</svg>` : ''; };
const intChips = list => (list || []).filter(Boolean).length ? `<div class="rp-int"><b>Into</b><div>${list.filter(Boolean).map(v => `<span>${intIcon(v)}${esc(v)}</span>`).join('')}</div></div>` : '';
async function openProfile(handle, onChange) {
  const o = openFull(`<div id="rpBody">${escLoad()}</div>`, 'esc'), B = o.querySelector('#rpBody');
  const { data: p, error } = await sb.rpc('roamer_profile', { p_handle: handle });
  if (error) { B.innerHTML = `<div class="panel"><p style="margin:0">${/roamer_profile/.test(error.message) ? 'Profiles open soon.' : esc(error.message.replace(/^.*?:\s/, ''))}</p></div>`; return; }
  const ini = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const draw = () => { const ac = p.can_see && p.accent && ACCENTS[p.accent];
    const btn = p.me ? bookOpen() ? '<div class="rb-at" id="rbMe"></div>' : '<span class="chip">You</span>' : `<button class="btn ${p.following || p.requested ? '' : 'go'}" id="rpF">${p.following ? 'Following' : p.requested ? 'Requested' : p.follows_me ? 'Follow back' : 'Follow'}</button>`;
    B.innerHTML = `<div class="rp"${ac ? ` style="--ac:${ac[0]};--ac2:${ac[1]}"` : ''}>
    ${p.can_see ? bannerHTML(p) : `<div class="rp-ban">${BASE_BANNER}</div>`}
    <div class="rp-hd">${rpAvatar(p, ini)}${btn}</div>
    <h2 class="rp-name${ac ? ' ac' : ''}">${esc(p.display_name)}</h2><p class="rp-h">@${esc(p.handle)}${p.visibility === 'private' ? ' <span class="rp-lk" title="Private profile">🔒</span>' : ''}${p.follows_me && !p.me ? ' · follows you' : ''}</p>
    ${p.team ? `<span class="rp-team">${esc(p.team)}</span>` : ''}
    <div class="rp-ct"><button class="rp-cn" data-fl="followers" ${p.can_see || p.me ? '' : 'disabled'}><b>${p.followers}</b> followers</button><button class="rp-cn" data-fl="following" ${p.can_see || p.me ? '' : 'disabled'}><b>${p.following_n}</b> following</button>${p.me && p.requests ? `<button class="chip go" id="rpReq">${p.requests} follow request${p.requests > 1 ? 's' : ''}</button>` : ''}</div>
    ${p.can_see ? `${p.bio ? `<p class="rp-bio">${esc(p.bio)}</p>` : ''}${intChips(p.me ? profile.interests : p.interests)}
      <div class="rp-st"><div><b>${p.stamps || 0}</b><small>Trail stamps</small></div><div><b>${p.cards || 0}</b><small>Wild Cards</small></div><div><b>${new Date(p.joined).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</b><small>Roaming since</small></div></div>
      ${p.instagram || p.tiktok ? `<div class="rp-so">${p.instagram ? `<a class="btn sm" href="${soUrl(soHandle(p.instagram, 'ig'), 'ig')}" target="_blank" rel="noopener">Instagram · @${esc(p.instagram)}</a>` : ''}${p.tiktok ? `<a class="btn sm" href="${soUrl(soHandle(p.tiktok, 'tt'), 'tt')}" target="_blank" rel="noopener">TikTok · @${esc(p.tiktok)}</a>` : ''}</div>` : ''}
      ${(p.badges || []).filter(k => BADGES[k]).length ? `<div class="rp-bdg"><b>Badges</b><div>${p.badges.filter(k => BADGES[k]).map(k => `<span title="${esc(BADGES[k].name)}">${badgeSVG(k)}</span>`).join('')}</div></div>` : ''}
      ${p.me ? unlockTrack(p.hikes || 0) : ''}
      <div id="rpLately"></div>${cardsOpen() ? '<div id="rpCards" class="rp-posts"></div>' : `<div class="rp-posts"><div class="rp-ph"><b>Posts</b><span class="soc-soon">Coming soon</span></div><div class="rp-grid">${'<i></i>'.repeat(6)}</div><p class="muted">Trail photos, trips and the places they find will show here.</p></div>`}`
    : `<div class="rp-lock"><b>🔒 Private profile</b><p>${p.requested ? 'Request sent. You\'ll see their profile once they approve it.' : 'Only followers they approve can see it. Tap Follow to ask.'}</p></div>`}
    <p class="rp-vis">${p.me ? (p.visibility === 'private' ? 'Private: only followers you approve see your profile.' : 'Public: anyone on Escapaid can see your profile.') + ' Change it in Me.' : ''}</p>${p.me ? '' : '<button class="link rp-more" id="rpMore">Report or block</button>'}</div>`;
    if ($('rbMe')) bookLib().then(() => { const e = $('rbMe'); if (e && EscRoambook.on()) EscRoambook.small(e, 80, 'me'); }, () => {});
    if (cardsOpen() && $('rpCards')) cardsLib().then(C => C.profile(o.querySelector('#rpCards'), p.handle), () => {}); if (window.EscSocial && p.following && !p.me) EscSocial.lately(o.querySelector('#rpLately'), p.handle); const mo = o.querySelector('#rpMore'); if (mo) mo.onclick = () => safetyMenu(p, () => { o.querySelector('.full-x').click(); onChange && onChange(); });
    const r = o.querySelector('#rpReq'); if (r) r.onclick = () => { o.querySelector('.full-x').click(); followRequests(); };
    o.querySelectorAll('.rp-cn[data-fl]').forEach(b => b.onclick = () => openFollowList(p.handle, b.dataset.fl, p.display_name, async () => {
      const r2 = await sb.rpc('roamer_profile', { p_handle: p.handle }); if (r2.data) Object.assign(p, r2.data); draw(); onChange && onChange(); }));
    const f = o.querySelector('#rpF'); if (!f) return;
    f.onclick = async () => { f.disabled = true; const { error: e2 } = await toggleFollow(p); f.disabled = false; if (e2) return toast(friendly(e2));
      const r2 = await sb.rpc('roamer_profile', { p_handle: p.handle }); if (r2.data) { for (const k of Object.keys(p)) if (!(k in r2.data)) delete p[k]; Object.assign(p, r2.data); }
      if (p.requested) toast('Request sent'); draw(); onChange && onChange(); };
  };
  draw();
  if (!p.me && p.can_see && !p.interests) sb.rpc('roamer_interests', { p_handle: p.handle }).then(({ data }) => { if (Array.isArray(data) && data.length && B.isConnected) { p.interests = data; draw(); } }, () => {});
}
/* ---------- Safety: report, block, my data, delete my account, and the Staff safety inbox (patch 31) ---------- */
let blockedIds = new Set();
const soon = (e, fn, msg) => new RegExp(fn + '|schema cache|does not exist', 'i').test((e && e.message) || '') ? msg || 'This switches on soon.' : friendly(e);
async function loadBlocks() { const { data, error } = await sb.rpc('my_blocks'); if (!error) blockedIds = new Set((data || []).map(b => b.id)); return error ? null : data || []; }
const noBlocked = rows => blockedIds.size ? (rows || []).filter(r => !blockedIds.has(r.id)) : rows;
const REPORT_WHY = [['impersonation', 'Pretending to be someone else'], ['harassment', 'Harassment or bullying'], ['photo', 'A photo that shouldn\'t be here'], ['name', 'An offensive name or bio'], ['underage', 'Looks younger than 13'], ['spam', 'Spam or a scam'], ['other', 'Something else']];
function safetyMenu(p, done) {
  const o = openFull(`<div class="full-hd"><small>@${esc(p.handle)}</small><h2>Report or block</h2></div>
    <div class="panel"><h3 style="margin-top:0">Report to the Escapaid team</h3><p class="muted" style="margin:4px 0 12px">They won't be told it was you.</p>
      <div class="sf-why" role="radiogroup" aria-label="Reason">${REPORT_WHY.map(([k, l]) => `<label><input type="radio" name="sfW" value="${k}"><span>${l}</span></label>`).join('')}</div>
      <label class="f" for="sfN">Anything that helps (optional)</label><textarea id="sfN" maxlength="500" rows="3"></textarea>
      <div class="err" id="sfErr" role="alert"></div><button class="btn go wide" id="sfGo">Send report</button></div>
    <div class="panel"><h3 style="margin-top:0">Block ${esc(p.display_name)}</h3><p class="muted" style="margin:4px 0 12px">You stop following each other, and neither of you can open the other's profile. They aren't told. You can undo it in Me, under Account.</p>
      <button class="btn wide" id="sfB">Block</button></div>
    <p class="hint" style="text-align:center">In danger right now? Call the police on 999.</p>`, 'esc');
  const q = i => o.querySelector(i), close = () => q('.full-x').click();
  q('#sfGo').onclick = async () => { const w = o.querySelector('[name=sfW]:checked'), e = q('#sfErr'); e.textContent = ''; if (!w) return e.textContent = 'Pick a reason first.';
    q('#sfGo').disabled = true; const { error } = await sb.rpc('report_roamer', { p_id: p.id, p_reason: w.value, p_note: q('#sfN').value.trim() || null });
    if (error) { e.textContent = soon(error, 'report_roamer'); q('#sfGo').disabled = false; return; } close(); toast('Report sent. Thank you for looking out.'); };
  twoTap(q('#sfB'), 'Tap again to block', async () => { const { error } = await sb.rpc('block_roamer', { p_id: p.id }); if (error) return toast(soon(error, 'block_roamer')); blockedIds.add(p.id); calBd = {}; if ($('crew')) renderCrew(); close(); toast('Blocked'); done && done(); });
}
async function openBlocked() {
  const o = openFull(`<div class="full-hd"><small>Account</small><h2>Blocked Roamers</h2></div><ul class="crew-l" id="blL"><li>${escLoad()}</li></ul>`, 'esc'), L = o.querySelector('#blL');
  const draw = async () => { const rows = await loadBlocks(); if (!rows) { L.innerHTML = '<li class="hint">This switches on soon.</li>'; return; } const mine = rows.filter(r => r.mine);
    L.innerHTML = mine.length ? mine.map(r => `<li class="crew-r"><span class="lb-a">${okImg(r.avatar_url) ? `<img src="${esc(r.avatar_url)}" alt="">` : esc((r.display_name || '?')[0].toUpperCase())}</span><span class="crew-n"><b>${esc(r.display_name)}</b><small>@${esc(r.handle)}</small></span><button class="btn sm" data-ub="${r.id}">Unblock</button></li>`).join('') : '<li class="hint">You haven\'t blocked anyone.</li>';
    L.querySelectorAll('[data-ub]').forEach(b => b.onclick = async () => { b.disabled = true; const { error } = await sb.rpc('unblock_roamer', { p_id: b.dataset.ub }); if (error) { b.disabled = false; return toast(friendly(error)); } calBd = {}; draw().then(() => $('crew') && renderCrew()); }); };
  draw();
}
const saveFile = async (name, obj, type = 'application/json') => { const blob = new Blob([typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2)], { type });
  try { const f = new File([blob], name, { type }); if (isIOS && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }   // iPhone and iPad: the share sheet, so it can go to Files or Drive
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
async function downloadMine(btn) { btn.disabled = true;
  const own = (t, c, k) => sb.from(t).select(c || '*').eq(k || 'user_id', user.id).then(r => r.data || [], () => []);
  const [bk, ck, cr, pk, cd, fo, fr] = await Promise.all([own('event_bookings'), own('checkins'), own('credit_ledger'), own('packs'), own('sticker_instances', '*', 'owner_id'), own('follows', '*', 'follower'), own('follows', '*', 'followee')]), sv = await own('listing_saves'), ti = await sb.rpc('my_tips').then(r => (r.data || {}).sent, () => undefined), fl = await sb.rpc('my_flags').then(r => r.data || undefined, () => undefined);
  saveFile('escapaid-my-data-' + ttToday() + '.json', { made: new Date().toISOString(), email: user.email, profile, bookings: bk, check_ins: ck, credits: cr, packs: pk, wild_cards: cd, following: fo, followers: fr, saved_plans: sv, events_sent: ti, mistakes_reported: fl, ...('proofs' in ctl && window.EscRewards ? EscRewards.mine() : {}), ...(window.EscSocial ? EscSocial.mine() : {}), ...(window.EscCards ? EscCards.mine() : {}), ...(await sb.rpc('my_diary').then(r => ({ diary: (r.data || {}).rows, roambook_covers: ((r.data || {}).book || {}).covers }), () => ({}))) }); btn.disabled = false; toast('Your data file is ready'); }
function deleteSheet() {
  openSheet(`<h2>Delete my account</h2><p class="muted">This can't be undone. Your profile, photo, crew, badges and Wild Cards go, and you won't be able to sign in again. We keep past payments and check-ins without your contact or health details, because the accounts have to add up.</p>
    <p class="muted">Your HOF membership is separate. To end that, message HOF.</p>
    <label class="f" for="delH">Type your username to confirm: <b>${esc(profile.handle)}</b></label><input id="delH" autocapitalize="none" autocomplete="off" spellcheck="false">
    <div class="err" id="delErr" role="alert"></div><button class="btn wide danger" id="delGo" disabled>Delete my account</button><button class="link" id="delNo">Keep my account</button>`);
  $('delH').oninput = () => { $('delGo').disabled = $('delH').value.trim().replace(/^@/, '').toLowerCase() !== profile.handle; }; $('delNo').onclick = closeSheet;
  $('delGo').onclick = async () => { const b = $('delGo'); b.disabled = true; b.textContent = 'Deleting…';
    try { const { data } = await sb.storage.from('avatars').list(user.id); if (data && data.length) await sb.storage.from('avatars').remove(data.map(f => user.id + '/' + f.name)); const fl = await sb.storage.from('flyers').list(user.id); if (fl.data && fl.data.length) await sb.storage.from('flyers').remove(fl.data.map(f => user.id + '/' + f.name)); if ('proofs' in ctl) { const pf = await sb.storage.from('proofs').list(user.id); if (pf.data && pf.data.length) await sb.storage.from('proofs').remove(pf.data.map(f => user.id + '/' + f.name)); } if ('postcards' in ctl) for (let i = 0; i < 10; i++) { const pc = await sb.storage.from('postcards').list(user.id, { limit: 500 }); if (!pc.data || !pc.data.length) break; const rm = await sb.storage.from('postcards').remove(pc.data.map(f => user.id + '/' + f.name)); if (rm.error) break; } if ('diary' in ctl) { for (let i = 0; i < 20; i++) { const dp = await sb.storage.from('diary').list(user.id, { limit: 500 }); if (!dp.data || !dp.data.length) break; const rm = await sb.storage.from('diary').remove(dp.data.map(f => user.id + '/' + f.name)); if (rm.error) break; } } } catch (e) {}
    const { error } = await sb.rpc('delete_my_account', { p_confirm: profile.handle });
    if (error) { $('delErr').textContent = soon(error, 'delete_my_account', 'Message us at escapaid.tt@gmail.com and we\'ll delete it for you.'); b.disabled = false; b.textContent = 'Delete my account'; return; }
    toast('Your account is deleted. Walk good.'); setTimeout(signOutNow, 1200); };
}
const LOGWORDS = { staff_insert: 'Added to staff', staff_update: 'Staff role changed', staff_delete: 'Removed from staff', events_changed: 'Event price or places changed', app_settings_changed: 'Reward rules changed', hof_card_linked: 'HOF card linked', hof_card_on_two_accounts: 'One HOF card on two accounts', backup_downloaded: 'Backup downloaded', account_deleted: 'Account deleted', moderated: 'Report handled', postcard_fine: 'Postcard put back', postcard_hide: 'Postcard kept down', postcard_bin: 'Postcard deleted', postcards_switched: 'Postcards switched', place_card: 'Location card changed', mission_photo: 'Mission photo checked', event_reward: 'Mission reward changed', routine_changed: 'Routine changed', control_changed: 'Setting changed', patch31_run: 'Security update installed' };
async function renderSafety(el) {
  el.innerHTML = escLoad(); const { data: d, error } = await sb.rpc('staff_safety');
  if (error) { el.innerHTML = `<div class="panel"><p style="margin:0">${esc(soon(error, 'staff_safety', 'Run patch-31-security.sql in Supabase to turn this on.'))}</p></div>`; return; }
  const when = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), why = k => (REPORT_WHY.find(x => x[0] === k) || [0, k])[1], open = d.reports.filter(r => r.status === 'open'), old = d.reports.filter(r => r.status !== 'open');
  const card = (r, live) => `<div class="panel reg-card"><div class="row sp"><b>${esc(why(r.reason))}</b><span class="chip ${live ? 'pend' : ''}">${live ? 'OPEN' : esc(String(r.outcome || r.status).toUpperCase())}</span></div>
    <div class="muted">About ${r.handle ? `<button class="link in" data-h="${esc(r.handle)}">@${esc(r.handle)}</button>` : 'a deleted account'}${r.by_handle ? ` · from @${esc(r.by_handle)}` : ''} · ${when(r.at)}</div>
    ${r.note ? `<p style="margin:8px 0 0;white-space:pre-line;overflow-wrap:anywhere">${esc(r.note)}</p>` : ''}${live && r.bio ? `<p class="hint" style="overflow-wrap:anywhere">Their bio: ${esc(r.bio)}</p>` : ''}
    ${live ? `<div class="row" style="margin-top:10px;flex-wrap:wrap">${[['photo', 'Remove photos'], ['bio', 'Clear bio'], ['name', 'Reset name'], ['close', 'Handled'], ['dismiss', 'No problem here']].map(([k, l]) => `<button class="btn sm" data-md="${r.id}" data-ac="${k}">${l}</button>`).join('')}</div>` : ''}</div>`;
  el.innerHTML = `<h3 class="td-h">Reports${open.length ? `<em>${open.length}</em>` : ''}</h3>${open.length ? open.map(r => card(r, true)).join('') : '<div class="panel"><p class="muted" style="margin:0">No open reports.</p></div>'}
    ${old.length ? `<details class="sf-old"><summary>Handled (${old.length})</summary>${old.slice(0, 30).map(r => card(r, false)).join('')}</details>` : ''}
    ${d.log ? `<h3 class="td-h">Backup</h3><div class="panel"><p class="muted" style="margin:0 0 10px">Saves everything in the database as one file. Do it every Sunday and keep it in Google Drive. It holds members' private details, so never send it to anyone.</p>
      <label class="f" for="bkPw" style="margin-top:0">Your password</label><input type="password" id="bkPw" autocomplete="current-password"><div class="err" id="bkErr" role="alert"></div><button class="btn go" id="bkGo">Download backup</button><p class="hint">Last one on this device: ${esc(ls.get('bk_last', '') || 'never')}</p></div>
      <h3 class="td-h">Security log</h3><div class="panel">${d.log.length ? `<ul class="sf-log">${d.log.map(l => `<li><b>${esc(LOGWORDS[l.what] || String(l.what).replace(/_/g, ' '))}${l.detail && l.detail.handle ? ' · @' + esc(l.detail.handle) + (l.detail.to ? ' to ' + esc(l.detail.to) : '') : l.detail && l.detail.name ? ' · ' + esc(l.detail.name) : ''}</b><small>${l.handle ? '@' + esc(l.handle) + ' · ' : ''}${when(l.at)}</small></li>`).join('')}</ul>` : '<p class="muted" style="margin:0">Nothing yet. Staff changes, price changes and backups show here.</p>'}</div>` : ''}`;
  if ('activity' in ctl) { const w = ctl.activity === 'on', x = document.createElement('div'); x.innerHTML = `<h3 class="td-h">Activity and high fives</h3><div class="panel"><p class="muted" style="margin:0 0 10px">${w ? 'On for members 18 and over. Switching it off hides Activity and high fives and stops their notifications. Follows and wishes carry on.' : 'Off. Nobody sees Activity or high fives, and none of their notifications go out.'}</p><button class="btn${w ? '' : ' go'}" id="acSw">${w ? 'Switch it off' : 'Switch it on'}</button></div>`; el.appendChild(x);
    twoTap($('acSw'), 'Tap again to confirm', async () => { const { error: e2 } = await sb.rpc('staff_activity_set', { p_on: !w }); if (e2) return toast(friendly(e2)); ctl.activity = w ? 'off' : 'on'; toast(w ? 'Switched off' : 'Switched on'); renderSafety(el); }); }
  if ('postcards' in ctl) { const w = document.createElement('div'); el.querySelector('.td-h').before(w); cardsLib().then(C => C.staff(w, staffRole === 'founder'), () => {}); }
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => openProfile(b.dataset.h));
  el.querySelectorAll('[data-md]').forEach(b => twoTap(b, 'Tap again', async () => { const { error: e2 } = await sb.rpc('staff_moderate', { p_report: +b.dataset.md, p_action: b.dataset.ac }); if (e2) throw e2; toast('Done'); renderSafety(el); }));
  if ($('bkGo')) $('bkGo').onclick = async () => { const b = $('bkGo'), e = $('bkErr'); e.textContent = ''; if (!$('bkPw').value) return e.textContent = 'Type your password first.'; b.disabled = true; b.textContent = 'Preparing…';
    try { const c = await sb.auth.signInWithPassword({ email: user.email, password: $('bkPw').value }); if (c.error) throw new Error('That password isn\'t right.'); const { data: f, error: e2 } = await sb.rpc('founder_backup'); if (e2) throw e2;
      saveFile('escapaid-backup-' + ttToday() + '.json', f); ls.set('bk_last', new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })); toast('Backup saved to your downloads'); routineTick('backup'); $('bkPw').value = ''; } catch (x) { e.textContent = friendly(x); }
    b.disabled = false; b.textContent = 'Download backup'; };
}
/* Followers / Following lists (patch 26): tap a count on any profile you can see, like Instagram and TikTok */
async function openFollowList(handle, kind, name, onChange) {
  const ini = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const o = openFull(`<div class="fl-hd"><small>${esc(name || '@' + handle)}</small><div class="subtabs fl-tabs"><button data-k="followers">Followers</button><button data-k="following">Following</button></div></div><ul class="crew-l fl-l" id="flL"></ul>`, 'esc');
  let changed = false; const x = o.querySelector('.full-x'), xc = x.onclick; x.onclick = e => { xc && xc.call(x, e); if (changed) onChange && onChange(); };
  const show = async k => { kind = k; o.querySelectorAll('.fl-tabs [data-k]').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k));
    const L = o.querySelector('#flL'); L.innerHTML = `<li>${escLoad()}</li>`;
    const { data, error } = await sb.rpc('follow_list', { p_handle: handle, p_kind: k });
    if (error) { L.innerHTML = `<li class="hint">${/follow_list/.test(error.message) ? 'Lists switch on soon.' : esc(friendly(error))}</li>`; return; }
    const rows = noBlocked(data || []);
    L.innerHTML = rows.length ? rows.map(r => `<li class="crew-r"><span class="lb-a tap" data-h="${esc(r.handle)}">${okImg(r.avatar_url) ? `<img src="${esc(r.avatar_url)}" alt="" loading="lazy">` : ini(r.display_name)}</span>
      <span class="crew-n tap" data-h="${esc(r.handle)}"><b>${esc(r.display_name)}</b><small>@${esc(r.handle)}${r.follows_me && !r.me ? ' · follows you' : ''}</small></span>
      ${r.me ? '<span class="chip">You</span>' : `<button class="btn sm ${r.following || r.requested ? '' : 'go'}" data-fu="${r.id}" data-on="${r.following || r.requested ? 1 : 0}">${r.following ? 'Following' : r.requested ? 'Requested' : r.follows_me ? 'Follow back' : 'Follow'}</button>`}</li>`).join('')
      : `<li class="hint fl-none">${k === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}</li>`;
    L.querySelectorAll('[data-h]').forEach(e => e.onclick = () => openProfile(e.dataset.h, () => { changed = true; show(kind); }));
    L.querySelectorAll('[data-fu]').forEach(b => b.onclick = async () => { const on = b.dataset.on === '1'; b.disabled = true;
      const { error: e2 } = on ? await sb.from('follows').delete().eq('follower', user.id).eq('followee', b.dataset.fu) : await sb.from('follows').insert({ follower: user.id, followee: b.dataset.fu });
      b.disabled = false; if (e2) return toast(friendly(e2)); changed = true;
      let req = false; if (!on) { const { data: fr } = await sb.from('follows').select('accepted').eq('follower', user.id).eq('followee', b.dataset.fu).maybeSingle(); req = fr && fr.accepted === false; }
      b.dataset.on = on ? '0' : '1'; b.textContent = on ? 'Follow' : req ? 'Requested' : 'Following'; b.classList.toggle('go', on); if (req) toast('Request sent'); }); };
  o.querySelectorAll('.fl-tabs [data-k]').forEach(b => b.onclick = () => show(b.dataset.k));
  show(kind);
}
function unlockTrack(h) {
  return `<div class="ul"><div class="ul-hd"><b>Roamer unlocks</b><small>${h} verified hike${h === 1 ? '' : 's'}</small></div>${UNLOCKS.map(u => { const on = h >= u.n;
    return `<div class="ul-r${on ? ' on' : ''}"><span class="ul-i">${on ? '✓' : '🔒'}</span><span><b>${u.name}</b><small>${on ? 'Unlocked' : u.how}</small></span><i class="ul-bar"><i style="width:${Math.min(100, h / u.n * 100)}%"></i></i></div>`; }).join('')}</div>`;
}
/* Me → Your profile look: banner, colours and frame, each unlocked by verified hikes */
async function renderLook() {
  const el = $('meLook'); if (!el || !profile) return;
  const { data: p, error } = await sb.rpc('roamer_profile', { p_handle: profile.handle });
  if (error || !p) { el.innerHTML = `<h3>Your profile look</h3><p class="muted" style="margin:0">${unlockRules}</p>`; return; }
  const h = p.hikes || 0, ini = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const raw = profile.banner_url, acc = profile.accent || null;
  el.innerHTML = `<div class="ul-hd"><h3 style="margin:0">Your profile look</h3><button class="btn sm" id="lkView">View my profile</button></div>
    <div class="lk-pv" ${p.accent ? `style="--ac:${ACCENTS[p.accent][0]};--ac2:${ACCENTS[p.accent][1]}"` : ''}>${bannerHTML(p)}<div class="rp-hd">${rpAvatar(p, ini)}</div></div>
    ${unlockTrack(h)}
    <div class="lk-c${h >= 3 ? '' : ' off'}"><b>Banner</b>${h >= 3 ? `<div class="row" style="gap:8px"><label class="btn sm" style="display:inline-flex;align-items:center">${raw ? 'Change banner' : 'Add a banner'}<input type="file" id="bnIn" accept="image/*" hidden></label>${raw ? '<button class="btn sm" id="bnRm">Use the Escapaid banner</button>' : ''}</div>` : `<small>Unlocks after 3 verified hikes. Until then you have the Escapaid banner.</small>`}</div>
    <div class="lk-c${h >= 6 ? '' : ' off'}"><b>Colours</b>${h >= 6 ? `<div class="lk-sw">${Object.entries(ACCENTS).map(([k, c]) => `<button data-ac="${k}" aria-pressed="${acc === k}" title="${c[2]}" style="background:linear-gradient(135deg,${c[0]},${c[1]})"></button>`).join('')}<button data-ac="" aria-pressed="${!acc}" title="Escapaid olive" class="none"></button></div>` : '<small>Unlocks after 6 verified hikes.</small>'}</div>
    <div class="lk-c${p.frame ? '' : ' off'}"><b>Photo frame</b><small>${p.frame ? 'Unlocked. Your gold season frame shows on your photo.' : 'Finish the season to earn the gold season frame.'}</small></div>`;
  $('lkView').onclick = () => openProfile(profile.handle);
  const bi = $('bnIn'); if (bi) bi.onchange = async e => { const f = e.target.files[0]; if (!f) return; e.target.value = '';
    try { const blob = await cropPhoto(f, 1200, 3, 'Adjust your banner'); if (!blob) return; toast('Uploading…'); const path = `${user.id}/banner-${Date.now()}.jpg`;
      const up = await sb.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' }); if (up.error) throw up.error;
      const url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      const { error: e2 } = await sb.from('profiles').update({ banner_url: url }).eq('id', user.id); if (e2) throw e2;
      profile.banner_url = url; renderLook(); toast('Banner updated'); } catch (err) { toast(friendly(err)); } };
  const br = $('bnRm'); if (br) br.onclick = async () => { const { error: e2 } = await sb.from('profiles').update({ banner_url: null }).eq('id', user.id); if (e2) return toast(friendly(e2)); profile.banner_url = null; renderLook(); };
  el.querySelectorAll('[data-ac]').forEach(b => b.onclick = async () => { const v = b.dataset.ac || null; const { error: e2 } = await sb.from('profiles').update({ accent: v }).eq('id', user.id); if (e2) return toast(friendly(e2)); profile.accent = v; renderLook(); });
}
const unlockRules = 'Your own banner unlocks after 3 verified hikes, profile colours after 6, and a gold photo frame when you finish the season.';
/* follow requests for private profiles */
async function followRequests() {
  const o = openFull(`<h2 style="margin:0 0 4px">Follow requests</h2><p class="muted" style="margin:0 0 14px">Your profile is private. Approve the people you want to see it.</p><ul class="crew-l" id="frL"><li>${escLoad()}</li></ul>`, 'esc'), L = o.querySelector('#frL');
  const ini = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const load = async () => { const { data, error } = await sb.rpc('follow_requests');
    if (error) { L.innerHTML = `<li class="hint">${esc(friendly(error))}</li>`; return; }
    L.innerHTML = (data || []).length ? data.map(r => `<li class="crew-r"><span class="lb-a tap" data-h="${esc(r.handle)}">${okImg(r.avatar_url) ? `<img src="${esc(r.avatar_url)}" alt="">` : ini(r.display_name)}</span>
      <span class="crew-n tap" data-h="${esc(r.handle)}"><b>${esc(r.display_name)}</b><small>@${esc(r.handle)}</small></span>
      <span class="fr-b"><button class="btn sm go" data-ok="${r.id}">Approve</button><button class="btn sm" data-no="${r.id}">Decline</button></span></li>`).join('') : '<li class="hint">No requests right now.</li>';
    L.querySelectorAll('[data-h]').forEach(x => x.onclick = () => openProfile(x.dataset.h));
    L.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { b.disabled = true; const { error: e } = await sb.rpc('follow_accept', { p_follower: b.dataset.ok }); if (e) { b.disabled = false; return toast(friendly(e)); } toast('Approved'); load(); renderCrew(); });
    L.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { b.disabled = true; const { error: e } = await sb.from('follows').delete().eq('follower', b.dataset.no).eq('followee', user.id); if (e) { b.disabled = false; return toast(friendly(e)); } load(); renderCrew(); }); };
  load();
}

/* ---------- Your Crew: find and follow Roamers (the rest of Socials is coming soon) ---------- */
async function renderCrew() {
  const el = $('crew'); if (!el || !profile) return;
  if (profile.dob && age(profile.dob) < 18) { el.innerHTML = '<div class="crew-hd"><div><small>Your Crew</small><h3>Find Roamers</h3></div></div><p class="muted" style="margin:6px 0 0">Following other Roamers opens at 18. Your Trail Card, Wild Cards and hikes work as normal.</p>'; return; }
  el.innerHTML = `<div class="crew-hd"><div><small>Your Crew</small><h3>Find Roamers</h3></div><span class="crew-ct" id="crewCt"></span></div>
    <button class="crew-req" id="crewReq" hidden></button><div id="crewBday"></div>
    <input type="search" id="crewQ" placeholder="Search by name or @username" autocomplete="off" autocapitalize="off">
    <p class="crew-sub" id="crewSub">Suggested for you</p><ul class="crew-l" id="crewL"><li>${escLoad()}</li></ul>
    <button class="btn crew-inv" id="crewInv">Invite friends to Escapaid</button>`;
  const counts = async () => { const [a, b] = await Promise.all([sb.from('follows').select('followee', { count: 'exact', head: true }).eq('follower', user.id).eq('accepted', true), sb.from('follows').select('follower', { count: 'exact', head: true }).eq('followee', user.id).eq('accepted', true)]);
    if ($('crewCt')) { $('crewCt').innerHTML = a.error ? '' : `<button class="rp-cn" data-fl="following"><b>${a.count || 0}</b> following</button> · <button class="rp-cn" data-fl="followers"><b>${b.count || 0}</b> followers</button>`;
      $('crewCt').querySelectorAll('[data-fl]').forEach(x => x.onclick = () => openFollowList(profile.handle, x.dataset.fl, 'Your Crew', () => { counts(); list($('crewQ') ? $('crewQ').value.trim() : ''); })); }
    const rq = await sb.from('follows').select('follower', { count: 'exact', head: true }).eq('followee', user.id).eq('accepted', false);
    const R = $('crewReq'); if (R) { R.hidden = !(rq.count > 0); R.innerHTML = `<b>${rq.count}</b> follow request${rq.count > 1 ? 's' : ''} <span>Review ›</span>`; R.classList.toggle('attn', rq.count > 0); } };
  const ini = t => esc(String(t || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  let qn = 0; const list = async q => { const my = ++qn;
    let [{ data, error }, sh] = await Promise.all([sb.rpc('roamers', { p_q: q || '' }), q || !(profile.interests || []).length ? { data: null } : sb.rpc('roamers_shared').then(r => r, () => ({ data: null }))]); if (my !== qn) return;
    const L = $('crewL'); if (!L) return; $('crewSub').textContent = q ? 'Results' : 'Suggested for you';
    if (!q && data && Array.isArray(sh.data)) { // patch 29: Roamers into the same things (public adults only); quietly skipped if the patch isn't run
      const by = new Map(data.map(r => [r.id, r]));
      sh.data.forEach(r => { r.shared = Array.isArray(r.shared) ? r.shared : []; if (!r.shared.length) return; const into = (r.shared || []).slice(0, 2).join(' & ') + ((r.shared || []).length > 2 ? ' +' + (r.shared.length - 2) : ''), cur = by.get(r.id);
        if (cur) { cur.n_shared = r.shared.length; if (!cur.why || /new/i.test(cur.why)) cur.why = 'Into ' + into; }
        else { const x = { ...r, why: 'Into ' + into, n_shared: (r.shared || []).length }; data.push(x); by.set(r.id, x); } }); }
    if (data) data = noBlocked(data);
    if (!q && data) { // up to 10 suggestions, best first: follows you, friends of friends, same hike, same interests (most in common first), new Roamers
      const rank = r => r.follows_me ? 0 : /friend|mutual|crew/i.test(r.why || '') ? 1 : /hike|event|went|same/i.test(r.why || '') ? 2 : /^into /i.test(r.why || '') ? 2.5 : /new/i.test(r.why || '') ? 3 : 4;
      data = data.filter(r => !r.following && !r.requested).sort((a, b) => rank(a) - rank(b) || (b.n_shared || 0) - (a.n_shared || 0)).slice(0, 10); }
    if (error) { L.innerHTML = `<li class="hint">${/roamers/.test(error.message) ? 'Finding Roamers switches on soon.' : esc(friendly(error))}</li>`; return; }
    L.innerHTML = (data || []).length ? data.map(r => `<li class="crew-r"><span class="lb-a tap" data-h="${esc(r.handle)}">${okImg(r.avatar_url) ? `<img src="${esc(r.avatar_url)}" alt="" loading="lazy">` : ini(r.display_name)}</span>
      <span class="crew-n tap" data-h="${esc(r.handle)}"><b>${esc(r.display_name)}</b><small>@${esc(r.handle)}${r.follows_me ? ' · follows you' : r.why ? ' · ' + esc(r.why.toLowerCase()) : ''}</small></span>
      <button class="btn sm ${r.following || r.requested ? '' : 'go'}" data-fu="${r.id}" data-on="${r.following || r.requested ? 1 : 0}">${r.following ? 'Following' : r.requested ? 'Requested' : r.follows_me ? 'Follow back' : 'Follow'}</button></li>`).join('')
      : `<li class="hint">${q ? 'No Roamers found.' : 'No suggestions yet. Book a hike or invite your friends.'}</li>`;
    L.querySelectorAll('[data-h]').forEach(x => x.onclick = () => openProfile(x.dataset.h, () => { counts(); list($('crewQ') ? $('crewQ').value.trim() : ''); }));
    L.querySelectorAll('[data-fu]').forEach(b => b.onclick = async () => { const on = b.dataset.on === '1'; b.disabled = true;
      const { error: e2 } = on ? await sb.from('follows').delete().eq('follower', user.id).eq('followee', b.dataset.fu) : await sb.from('follows').insert({ follower: user.id, followee: b.dataset.fu });
      b.disabled = false; if (e2) return toast(friendly(e2));
      let req = false; if (!on) { const { data: fr } = await sb.from('follows').select('accepted').eq('follower', user.id).eq('followee', b.dataset.fu).maybeSingle(); req = fr && fr.accepted === false; }
      b.dataset.on = on ? '0' : '1'; b.textContent = on ? 'Follow' : req ? 'Requested' : 'Following'; b.classList.toggle('go', on); if (req) toast('Request sent'); counts(); }); };
  let t; $('crewQ').oninput = () => { clearTimeout(t); t = setTimeout(() => list($('crewQ').value.trim()), 300); };
  $('crewInv').onclick = async () => { const d = { title: 'Escapaid', text: `Come roam with me on Escapaid. Find me as @${profile.handle}`, url: 'https://escapaid.app' };
    try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; } copyTxt(d.text + ' ' + d.url); };
  $('crewReq').onclick = followRequests;
  counts(); list(''); loadCrewBdays();
}
function renderSocial() {
  socStale = false;
  $('v-social').innerHTML = `
  <div id="socBd"></div>
  <div data-sxbar style="margin-top:16px"></div><div id="socPc"></div>
  <button class="me-lb" id="socLb" style="margin-top:16px"><span class="me-lb-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21V11h8v10M2 21v-6h6M16 21v-8h6v8M1 21h22"/><path d="m12 3 1.2 2.5 2.7.3-2 1.8.6 2.6L12 8.9l-2.5 1.3.6-2.6-2-1.8 2.7-.3z"/></svg></span><span><small>Escapaid</small><b>Leaderboard</b><em>See where you rank on Wild Cards and hikes</em></span><i>›</i></button>
  <div id="crewLately"></div>
  <section class="crew" id="crew"></section>
  <p class="soc-phil"><span>Recreation, fitness and exploring. <b>The Escapaid way of life.</b></span></p>
  <h3 class="soc-h">Find us out there</h3>
  <div class="soc-links">
    <a class="soc-ig" href="${LINKS.wa}" target="_blank" rel="noopener"><span><small>Community</small><b>Join the WhatsApp community</b></span><i>›</i></a>
    <a class="soc-l" href="${LINKS.escIg}" target="_blank" rel="noopener"><span><small>Instagram</small><b>@official.escapaid</b></span><i>›</i></a>
    ${LINKS.escTt ? `<a class="soc-l" href="${LINKS.escTt}" target="_blank" rel="noopener"><span><small>TikTok</small><b>@official.escapaid</b></span><i>›</i></a>` : ''}
  </div>`;
  $('socLb').onclick = openEscBoard; renderCrew(); if (window.EscSocial) { EscSocial.draws(); EscSocial.feed($('crewLately')); } playSocAd(); drawCards();
}
/* postcards (postcards.js, and stamp.js for the stamps): loaded when Socials or a profile is opened, once the database has them */
const cardsOpen = () => ctl.postcards === 'on' || (ctl.postcards === 'team' && (onTeam || isStaff));
async function cardsLib() { await loadLib('stamp.js?v=1', () => window.EscStamp); await loadLib('postcards.js?v=1', () => window.EscCards); if (cardsLib.up) return EscCards; cardsLib.up = true;
  EscCards.init({ sb, esc, okImg, toast, friendly, openFull, twoTap, ls, wait: escLoad, today: ttToday, maybe: cardsOpen, uid: () => user.id, me: () => ({ id: user.id, name: profile.display_name, handle: profile.handle, photo: profile.avatar_url }), blocked: id => blockedIds.has(id), profile: openProfile, lead: () => ['founder', 'admin'].includes(staffRole), set: v => { ctl.postcards = v; saveSnap(); socStale = true; },
    snd: k => snd(k), scene: (k, seed) => EscScenes.html(k === 'other' || k === 'sport' ? 'explore' : k, { v: String(seed || '').length }), hikes: () => stamps.slice().sort((x, y) => String(y.events.date).localeCompare(String(x.events.date))).map(s => ({ id: s.event_id, seq: s.events.seq, date: s.events.date, name: String(s.events.name || '').split('·').pop().trim() })),
    logo: () => TrailCard.logo('pcd-lg'), logoSvg: c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2020 1170" width="404" height="234" fill="${c}"><path fill-rule="evenodd" d="${TrailCard.path}"/></svg>`,
    send: async f => { try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } const u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); toast('Saved to your phone'); } }); return EscCards; }
const drawCards = () => { const el = $('socPc'); if (!el || !cardsOpen()) return; cardsLib().then(C => { if (el.isConnected) C.mount(el); }, () => {}); };
const ICO_FIVE = '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-5.5V4a1.5 1.5 0 0 1 3 0v6m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.5-2.7L3.6 14a1.6 1.6 0 0 1 2.5-2l.9 1"/>';
const adIn = el => { try { SocAd.mount(el, { five: ICO_FIVE, tile: d => tileHTML(d, { reveal: true }), design: id => designs.find(x => x.id === id), trail: (n, st, f, a) => TrailCard.html(n, st, f, a), logo: TrailCard.logo }); } catch (e) { console.error('Socials ad', e); } return { restart: () => window.SocAd && SocAd.seek(0) }; };
/* the billboard (billboard.js): what staff put up on Socials, with the ad as one of them. Nothing up but the ad, or no database file yet: the ad, exactly as it always was. The last list is kept on the phone, so it's there at once */
const boardLib = async () => { if (!document.getElementById('blbCss')) await new Promise(ok => { const l = document.createElement('link'); l.id = 'blbCss'; l.rel = 'stylesheet'; l.href = 'billboard.css?v=1'; l.onload = l.onerror = ok; document.head.appendChild(l); }); return loadLib('billboard.js?v=1', () => window.EscBoard); };
const boardPics = new Map(); async function boardPhoto(p) { if (boardPics.has(p)) return boardPics.get(p); const c = window.caches ? await caches.open('escapaid-board-1').catch(() => null) : null, k = location.origin + '/__board/' + p; let r = c ? await c.match(k).catch(() => null) : null, b = r ? await r.blob() : null; if (!b) { const { data, error } = await sb.storage.from('billboard').download(p); if (error || !data) return null; b = data; if (c) c.put(k, new Response(b)).catch(() => {}); } const u = URL.createObjectURL(b); boardPics.set(p, u); return u; }
/* photos of things that have come down are cleared off the phone too */
const boardTidy = L => { if (!window.caches) return; const on = new Set(L.flatMap(i => (i.photos || []).map(p => location.origin + '/__board/' + p.p))); caches.open('escapaid-board-1').then(async c => { for (const q of await c.keys()) if (!on.has(q.url)) c.delete(q); }).catch(() => {}); };
let boardAt = 0, boardSig = '';
async function drawBoard(L) { const el = $('socBd'); if (!el) return; const alone = !L || (L.length === 1 && L[0].k === 'ad'); if (alone) { if (el.querySelector('#socAd')) return; if (el._blb) { el._blb.off(); el._blb = null; } el.className = ''; el.innerHTML = '<section id="socAd" class="ad6"></section>'; return adIn($('socAd')); } if (!L.length) { if (el._blb) { el._blb.off(); el._blb = null; } el.className = ''; el.innerHTML = ''; return; } try { await boardLib(); } catch (e) { return drawBoard(null); } if ($('socBd') === el) EscBoard.mount(el, { items: JSON.parse(JSON.stringify(L)), ad: b => { b.className = 'ad6'; return adIn(b); }, photo: boardPhoto, go: boardGo, today: ttToday() }); }
const boardGo = l => /^\?go=/.test(l) ? handleGo(l) : /^https:\/\//i.test(l) && window.open(l, '_blank', 'noopener');
async function playSocAd() {
  if (!window.SocAd) return; if (!user || !('billboard' in ctl)) return drawBoard(null); const key = 'board_' + user.id, had = ls.get(key, null); boardSig = JSON.stringify(had); drawBoard(had);
  if (had && Date.now() - boardAt < 3e5) return; const { data, error } = await sb.rpc('billboard_now'); if (error || !Array.isArray(data)) return; boardAt = Date.now(); const s = JSON.stringify(data); if (s === boardSig) return; ls.set(key, data); boardSig = s; boardTidy(data); if (view === 'social') drawBoard(data); else socStale = true;
}
/* Location cards and mission photos (rewards.js): loads after sign-in, once the database has them */
const reward = k => window.EscRewards && 'proofs' in ctl ? EscRewards[k]() : '';
const drawRewards = () => { if ($('rwTrail')) $('rwTrail').innerHTML = reward('panel'); if ($('rwAlbum')) $('rwAlbum').innerHTML = reward('album'); };
async function loadRewards() {
  if (!('proofs' in ctl) || !user) return;
  try { await loadLib('rewards.js?v=3', () => window.EscRewards);
    EscRewards.init({ sb, esc, toast, friendly, okImg, shrink, openFull, sheet: openSheet, uid: () => user.id, hiked: () => stamps.length > 0, draw: drawRewards, next: () => celebrateBadges(), packs: async () => { await refresh().catch(() => {}); setView('packs'); }, album: () => { setView('album'); setTimeout(() => { const p = $('plAlb'); if (p) p.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }, 200); } });
    await EscRewards.load(); } catch (e) { return; }
  drawRewards(); if (!tourDue() && !giftDue()) celebrateBadges();   // the gift comes first, then the location cards
}
/* sounds (sound.js): loaded after the first tap, never before. snd('save') plays one; Me, Appearance and sound turns them off */
const soundOn = k => { try { return JSON.parse(localStorage.getItem('esc_snd') || '{}')[k] !== 0; } catch (e) { return true; } };
const loadSound = () => loadLib('sound.js?v=1', () => window.EscSound).then(() => window.EscSound), snd = (k, i) => { if (window.EscSound) EscSound.fx(k, i); };
addEventListener('pointerdown', () => setTimeout(() => loadSound().then(S => S.load('fx')).catch(() => {}), 50), { once: true, passive: true });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,a,summary,label.chk,[role=button]'); if (!b || b.disabled || !window.EscSound || b.closest('.full-gift,.packov,.xm-s,[data-quiet]')) return;
  if (b.closest('.tabbar')) return snd('tab', [...b.parentNode.children].filter(x => x.offsetParent).indexOf(b) % 5); if (b.dataset.ws || b.dataset['5'] || b.dataset.x === 'snd') return; snd(b.classList.contains('go') ? 'go' : 'tap'); }, true);
/* Christmas, 1 Dec to 6 Jan every year (season.js): loaded once the first screen is up, and not at all after the season */
/* loops that nobody can see rest until they're back on screen: checked when a scroll stops and when the view changes */
const rested = new WeakSet(); let restT = 0; function restLoops() { if (!document.getAnimations) return; const H = innerHeight; for (const a of document.getAnimations()) { if (!(window.CSSAnimation && a instanceof CSSAnimation) || a.effect.getTiming().iterations !== Infinity) continue; const el = a.effect.target, box = el && (el.ownerSVGElement || el.parentElement); if (!box || el.closest('#szS')) continue; const r = box.getBoundingClientRect(), off = !r.width || r.bottom < -80 || r.top > H + 80; if (off && a.playState === 'running') { a.pause(); rested.add(a); } else if (!off && rested.has(a)) { rested.delete(a); a.play(); } } }
const restSoon = (ms = 220) => { clearTimeout(restT); restT = setTimeout(restLoops, ms); }; addEventListener('scroll', () => restSoon(), { passive: true }); document.addEventListener('click', () => restSoon(900), { passive: true }); setTimeout(restLoops, 4000);
/* the speaker in the header: every sound off or on, in one tap. Me, Appearance and sound has the two apart */
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>', allSnd = () => soundOn('fx') || soundOn('sea');
function drawSnd() { const b = $('hSnd'), on = allSnd(); if (!b) return; b.innerHTML = SPK + (on ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>' : '<path d="m16 9.500 5 5M21 9.500l-5 5"/></svg>'); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Turn all sounds off' : 'Turn sounds on'); document.querySelectorAll('[data-snd]').forEach(x => { x.checked = soundOn(x.dataset.snd); }); }
if ($('hSnd')) { drawSnd(); $('hSnd').onclick = async () => { const v = !allSnd(); try { localStorage.setItem('esc_snd', JSON.stringify({ fx: v ? 1 : 0, sea: v ? 1 : 0 })); } catch (e) {} drawSnd(); toast(v ? 'Sounds on' : 'Sounds off'); try { const S = await loadSound(); S.set('fx', v); S.set('sea', v); if (v) S.fx('save'); else S.cut(); } catch (e) {} }; }

/* now and then, for anybody with notifications off: a small card above the tabs. Two days after we first see them, then a week, three weeks and six weeks later, then never again. "Don't ask again" ends it at once. Not for people who blocked them, and iPhones get the Home Screen card instead */
const NUDGE = [7, 21, 42];
async function nudgeNotif() { if (!user || !profile || !pushOK() || (isIOS && !standalone()) || Notification.permission === 'denied' || document.querySelector('.nudge')) return;
  if (Notification.permission === 'granted' && await mySub()) return; const k = 'ntf_' + user.id, t = ttToday(), plus = n => { const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); }, r = ls.get(k, null);
  if (!r) return ls.set(k, { n: 0, next: plus(2) }); if (r.off || t < r.next || tourDue() || giftDue()) return;
  if (document.querySelector('#tour,.full,.bdg-cel,.dc,.sheet:not([hidden]),.packov:not([hidden]),.xm.live') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return setTimeout(nudgeNotif, 30000);
  ls.set(k, r.n >= NUDGE.length ? { off: 1 } : { n: r.n + 1, next: plus(NUDGE[r.n]) });
  const b = document.createElement('div'); b.className = 'nudge off'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Notifications'); b.innerHTML = '<b>Want a heads-up?</b><p>We can tell you when a hike opens, a plan changes or your Crew cheers you on. You pick which ones, in Me.</p><div><button class="btn go">Turn on</button><button class="btn nu-n">Not now</button></div><button class="nu-x">Don’t ask again</button>';
  document.body.appendChild(b); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('off'))); const bye = () => { b.classList.add('off'); setTimeout(() => b.remove(), 420); };
  b.querySelector('.go').onclick = async e => { e.target.disabled = true; try { await enablePush(); toast('Notifications are on'); } catch (x) { toast(x.message); } bye(); }; b.querySelector('.nu-n').onclick = bye; b.querySelector('.nu-x').onclick = () => { ls.set(k, { off: 1 }); bye(); }; }
const xmasDue = () => { const d = ttToday().slice(5); return d >= '12-01' || d <= '01-06'; }, xmasOn = () => { try { return localStorage.getItem('esc_xmas') !== '0'; } catch (e) { return true; } }, loadXmas = () => loadLib('season.js?v=6', () => window.EscSeason).then(() => window.EscSeason);
if (xmasDue() && xmasOn()) setTimeout(() => loadXmas().then(S => S.start()).catch(() => {}), 900);
/* Activity in Me, high fives and Your Crew lately in Socials (social.js), once the database has them (file 10) */
const reqFollow = async (id, was) => { const { error } = was ? await sb.from('follows').delete().eq('follower', user.id).eq('followee', id) : await sb.from('follows').insert({ follower: user.id, followee: id }); if (error) { toast(friendly(error)); return null; } if (was) return '';
  const { data: f } = await sb.from('follows').select('accepted').eq('follower', user.id).eq('followee', id).maybeSingle(); if (f && f.accepted === false) { toast('Request sent'); return 'requested'; } return 'following'; };
async function loadSocial() {
  if (ctl.activity !== 'on' || !user || !profile) return;
  try { if (!window.EscSocial) { await loadLib('social.js?v=3', () => window.EscSocial);
      EscSocial.init({ sb, esc, okImg, openFull, toast, friendly, wait: escLoad, uid: () => user.id, today: ttToday, shift: (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return isoD(x); }, blocked: id => blockedIds.has(id), badge: k => (BADGES[k] || { name: 'new' }).name, wish: k => WISHES[k] || '',
        dot: on => attnSet('social', on), follow: reqFollow, profile: openProfile, album: () => setView('album'), card: id => cardsLib().then(C => C.one(id), () => toast('No connection. Try again in a moment.')), day: (d, id) => openOn(d, id), crew: () => { setView('social'); setTimeout(() => { const q = $('crewQ'); if (q) q.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }, 250); }, bdays: crewToday }); }
    await EscSocial.load(); if ($('crewLately')) EscSocial.feed($('crewLately')); } catch (e) {}
}
/* today's birthdays in your Crew, with the wish button */
async function crewToday(el) { if (!el || !bdayOK()) return; const { data, error } = await sb.rpc('crew_birthdays'); if (error || !el.isConnected) return; const rows = (data || []).filter(x => x.days === 0).map(x => ({ ...x, bday: ttToday(), following: true })); if (!rows.length) return;
  const draw = () => { el.innerHTML = `<h3>${rows.length > 1 ? 'Birthdays' : 'Birthday'} today</h3><ul class="bd-day">${rows.map(bdRow).join('')}</ul>`; wireBdRows(el, rows, () => { $('sheet').hidden = true; draw(); }); }; draw(); }
function rewardNews(n = 0) { if (!window.EscRewards || !('proofs' in ctl)) return; if (document.querySelector('#tour, .full, .bdg-cel, .dc, .sheet:not([hidden])') || !$('packov').hidden) return n < 20 && setTimeout(() => rewardNews(n + 1), 4000); EscRewards.news(); }
function renderAlbum(uniq) {
  if (!designs.length) { $('v-album').innerHTML = escLoad('Loading the Wild Cards'); return; }
  $('v-album').innerHTML = `<div class="row sp"><h2>Wild Card Album</h2><b>${uniq} / 60</b></div><button class="trade-cta" id="tradeBtn"><span>⇄</span><b>Trade spares</b><small>Swap duplicates with other Roamers</small><i>›</i></button><p class="muted" style="margin-top:0">Season 1 · 5 realms · tap any Wild Card for its field guide.</p><div id="rwAlbum">${reward('album')}</div>` +
    REALMS.map(r => { const ds = designs.filter(d => d.realm === r), got = ds.filter(d => mine[d.id]).length;
      return `<div class="realm"><h3>${r}</h3><span>${got} / ${ds.length}</span></div><div class="tiles">${ds.map(d => tileHTML(d)).join('')}</div>`; }).join('');
}
$('v-album').addEventListener('click', e => { if (e.target.closest('#tradeBtn')) return openTrade(); const t = e.target.closest('.tile'); if (t) detail(t.dataset.id); });

function detail(id) {
  const d = designs.find(x => x.id === id); if (!d) return; const have = mine[d.id] > 0, i = d.info || {};
  if (!have) return openSheet(`<div class="detail"><div class="big" style="pointer-events:none">${tileHTML(d)}</div><h2>Wild Card ${String(d.num).padStart(3, '0')}</h2><p class="muted">${d.realm} realm · ${d.rarity}</p><p>Not found yet. Keep roaming: every hike drops new Wild Cards, and games at the hikes drop more.</p></div>`);
  openSheet(`<div class="detail"><div class="big">${tileHTML(d)}</div><h2>${esc(d.name)}</h2>${d.sci ? `<p class="sci">${esc(d.sci)}</p>` : ''}
    <dl class="kv"><dt>Number</dt><dd>${String(d.num).padStart(3, '0')} / 060</dd><dt>Realm</dt><dd>${d.realm}</dd><dt>Type</dt><dd>${esc(d.type)}${d.wonder ? ' · Wonder' : ''}</dd><dt>Rarity</dt><dd>${d.rarity} · ${d.credits} credit${d.credits > 1 ? 's' : ''}</dd><dt>Copies</dt><dd>${mine[d.id]}${mine[d.id] > 1 ? ` <button class="link" id="dtTrade">Trade a spare</button>` : ''}</dd>${i.status ? `<dt>Status</dt><dd>${esc(i.status)}</dd>` : ''}${i.habitat ? `<dt>Where</dt><dd>${esc(i.habitat)}</dd>` : ''}</dl>
    ${(i.facts || []).length ? `<h3>Field notes</h3><ul class="facts">${i.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${i.sources ? `<p class="hint">Sources: ${esc(i.sources)}</p>` : ''}</div>`);
  if ($('dtTrade')) $('dtTrade').onclick = () => { $('sheet').hidden = true; openTrade('offer', d.id); };
}

/* ---------- packs: foil pack design + rarity-driven opening ---------- */
const PK_KIND = { event: 'Wild Card pack', bonus: 'Bonus pack', win: 'Winner pack', mission: 'Mission pack' };
// rarity light: what leaks from the seams and bursts out (best card decides)
const RLIGHT = { Common: ['#F4FFAE', '#ffffff'], Uncommon: ['#8ef0b4', '#F4FFAE'], Rare: ['#dfeaf0', '#9fd8ff', '#ffffff'], Legendary: ['#ffd56a', '#ffb02e', '#fff3c4'], Holo: ['#ffb3ec', '#9ff5e6', '#fff1a8', '#b5c8ff', '#f3b0ff'] };
function zig(n, y, h, up) { let p = []; for (let i = 0; i <= n; i++) p.push(`${(i / n * 100).toFixed(2)}% ${(y + (i % 2 ? (up ? -h : h) : 0)).toFixed(2)}%`); return p; }
function packHTML(kind, n, big) {
  const top = zig(18, 0, 2.6, false), bot = zig(18, 100, 2.6, true).reverse();
  const tear = zig(26, 17, 1.2, false);
  const clipTop = [...top, '100% 17%', ...tear.slice().reverse()].join(','), clipMain = [...tear, ...bot].join(',');
  const face = `<div class="pf-band"></div><div class="pf-sheen"></div><small class="pf-brand">ESCAPAID</small>
    <b class="pf-title">WILD<br>CARDS</b><em class="pf-sub">Born to Roam · Season 1</em>
    <div class="pf-realms"><i style="--c:#2a9d8f"></i><i style="--c:#5d8a2a"></i><i style="--c:#c0392b"></i><i style="--c:#7b5ea7"></i><i style="--c:#d68a2e"></i></div>
    <span class="pf-count">${n} card${n === 1 ? '' : 's'}${kind !== 'event' ? ' · ' + PK_KIND[kind].split(' ')[0] : ''}</span><div class="pf-band b"></div>`;
  return `<div class="pfoil k-${kind}${big ? ' big' : ''}"><div class="pf-main" style="clip-path:polygon(${clipMain})">${face}</div><div class="pf-top" style="clip-path:polygon(${clipTop})">${face}</div><div class="pf-seam"></div></div>`;
}
function renderPacks() {
  const un = packs.filter(p => !p.opened_at);
  $('v-packs').innerHTML = `<h2>Packs</h2><p class="muted" style="margin-top:0">Staff scan you in at Escapaid events and your packs land here. What's inside is already decided, so open them whenever you like.</p>
  ${un.length ? `<div class="packs">${un.map(p => `<button class="pkbtn" data-pack="${p.id}" aria-label="Open ${PK_KIND[p.kind] || 'pack'}">${packHTML(p.kind || 'event', (p.contents || []).length)}<span>${PK_KIND[p.kind] || 'Pack'} · tap to open</span></button>`).join('')}</div>`
    : `<div class="panel"><h3>No packs right now</h3><p class="muted" style="margin:0">Your next pack lands when you're checked in at an Escapaid event.</p></div>`}
  ${packs.some(p => p.opened_at) ? `<p class="hint" style="margin-top:18px">${packs.filter(p => p.opened_at).length} pack(s) opened this season.</p>` : ''}`;
}
$('v-packs').addEventListener('click', e => { const b = e.target.closest('[data-pack]'); if (b) openPack(b.dataset.pack); });

function sparks(host, x, y, cols, n, spread = 1) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'po-spark'; const c = cols[i % cols.length], a = Math.random() * Math.PI * 2, d = (90 + Math.random() * 220) * spread, sz = 4 + Math.random() * 7;
    s.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;background:${c};box-shadow:0 0 10px ${c}`;
    host.appendChild(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 60}px)) scale(.2)`, opacity: 0 }],
      { duration: 700 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }).onfinish = () => s.remove();
  }
}
function flash(host, col, ms = 380, o = .85) { if (RM) return; const f = document.createElement('div'); f.className = 'po-flash'; f.style.background = `radial-gradient(circle, ${col} 0%, transparent 70%)`; host.appendChild(f); f.animate([{ opacity: o }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).onfinish = () => f.remove(); }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

async function openPack(pid) {
  const p = packs.find(x => x.id === pid); if (!p) return; const ov = $('packov'), kind = p.kind || 'event';
  ov.className = 'packov po'; ov.innerHTML = `<div class="po-rays" id="poRays"></div><div class="po-stage" id="poStage"><div class="po-pack" id="poPack">${packHTML(kind, (p.contents || []).length || 3, true)}<div class="po-leak" id="poLeak"></div></div></div><p class="po-hint" id="poHint">Opening your pack…</p><button class="po-x" id="poX" aria-label="Close">×</button>`;
  ov.hidden = false; $('poX').onclick = () => { ov.hidden = true; ov.innerHTML = ''; };
  let contents;
  try { const { data, error } = await sb.rpc('open_pack', { p_pack: pid }); if (error) throw error; contents = data; } catch (err) { ov.hidden = true; return toast(friendly(err)); }
  const before = new Set((window.__inst || []).filter(i => i.pack_id !== pid).map(i => i.design_id));
  const cards = (contents || []).map(c => { const d = designs.find(x => x.id === c.design); const isNew = d && !before.has(d.id); if (d) before.add(d.id); return { d, isNew }; }).filter(c => c.d)
    .sort((a, b) => RANK[a.d.rarity] - RANK[b.d.rarity]);   // best card is revealed last
  const best = cards.length ? cards[cards.length - 1].d.rarity : 'Common', L = RLIGHT[best], R = RANK[best];
  ov.style.setProperty('--glow', L[0]); ov.style.setProperty('--glow2', L[1] || L[0]); ov.dataset.best = best;
  $('poHint').textContent = 'Tap the pack to tear it open';
  // tilt with the finger / mouse
  const pk = $('poPack');
  ov.onpointermove = e => { const r = pk.getBoundingClientRect(); pk.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 22 + 'deg'); pk.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 16 + 'deg'); };
  let busy = false;
  pk.onclick = async () => {
    if (busy) return; busy = true; $('poHint').textContent = '';
    const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
    // 1. anticipation: shake builds, the seam starts leaking the best card's light
    pk.classList.add('charge'); snd('charge'); ov.classList.add('r' + R); buzz(R >= 3 ? [20, 40, 20, 40, 30] : 15);
    await wait(R >= 3 ? 1300 : R === 2 ? 1000 : 750);
    // 2. tear: top flies off, light bursts out
    pk.classList.remove('charge'); pk.classList.add('torn'); snd('tear');
    const r = pk.getBoundingClientRect(), st = $('poStage').getBoundingClientRect();
    const bx = r.left + r.width / 2 - st.left, by = r.top + r.height * .17 - st.top;
    flash($('poStage'), L[0], R >= 3 ? 700 : 420, R >= 3 ? 1 : .7); sparks($('poStage'), bx, by, L, 18 + R * 10, 1 + R * .15);
    $('poRays').classList.add('on'); buzz(R >= 3 ? [60, 30, 90] : 35);
    await wait(R >= 3 ? 900 : 650);
    // 3. cards rise out of the pack and fan into a row
    $('poStage').innerHTML = `<div class="po-row">${cards.map((c, i) => `<div class="po-c r${RANK[c.d.rarity]}" data-i="${i}" style="--d:${i * 110}ms"><div class="po-aura"></div><div class="in"><div class="back"><span>ESCAPAID</span><small>Wild Card</small></div><div class="face">${tileHTML(c.d, { reveal: true })}</div></div><div class="tag"></div></div>`).join('')}</div>`;
    $('poHint').textContent = 'Tap each card to reveal it';
    const all = [...ov.querySelectorAll('.po-c')]; let n = 0;
    const done = () => { $('poHint').innerHTML = `<b>${cards.filter(c => c.isNew).length} new</b> for your album`; const b = document.createElement('button'); b.className = 'btn go'; b.textContent = 'Add to my album'; b.onclick = async () => { ov.hidden = true; ov.innerHTML = ''; ov.className = 'packov'; await refresh(); setView('album'); }; ov.appendChild(b); };
    const reveal = async el => {
      if (el.classList.contains('flip') || el.classList.contains('go')) return; el.classList.add('go');
      const c = cards[+el.dataset.i], k = RANK[c.d.rarity], cr = el.getBoundingClientRect(), sr = ov.getBoundingClientRect(), x = cr.left + cr.width / 2 - sr.left, y = cr.top + cr.height / 2 - sr.top, col = RLIGHT[c.d.rarity];
      if (k >= 3) { ov.classList.add('dim'); el.classList.add('build'); buzz([25, 60, 25, 60, 25]); await wait(k === 4 ? 1100 : 800); el.classList.remove('build'); }
      el.classList.add('flip'); snd('flip', k); if (k >= 1) flash(ov, col[0], 300 + k * 120, .35 + k * .15);
      setTimeout(() => { sparks(ov, x, y, col, [0, 8, 16, 28, 44][k], .6 + k * .2); if (k >= 2) buzz(k >= 3 ? [50, 40, 120] : 25); }, RM ? 0 : 260 + k * 60);
      setTimeout(() => ov.classList.remove('dim'), RM ? 0 : 1400);
      el.querySelector('.tag').innerHTML = `<b>${c.isNew ? 'NEW' : 'DUPLICATE'}</b> · ${c.d.rarity.toUpperCase()}`;
      if (++n === all.length) setTimeout(done, RM ? 0 : 600);
    };
    all.forEach(el => el.onclick = () => reveal(el));
    if (RM) all.forEach(reveal);
  };
}

/* ---------- me / settings ---------- */
/* Volunteer interest: only for people with at least one verified payment (an Escapaid event check-in at a paid event, or a HOF payment) */
let volOK = null;
async function checkVolunteer() {
  if (volOK) return true;
  let ok = false;
  try { const { data, error } = await sb.from('checkins').select('events(paid)').eq('user_id', user.id); if (!error) ok = (data || []).some(c => c.events && c.events.paid !== false); } catch (e) {}
  if (!ok && hof.id) { try { ok = !!(await hofCall('hofPaid', { id: hof.id })).paid; } catch (e) {} }
  return (volOK = ok);
}
let meSub = '';
function meGo(k, noHist) {
  meSub = k || ''; const v = $('v-me'); if (!v) return;
  v.querySelector('.me-hub').hidden = !!meSub; v.querySelectorAll('section.me-pg').forEach(s => s.hidden = s.dataset.pg !== meSub);
  if (meSub && !noHist) history.pushState({ mePg: meSub }, '');
  window.scrollTo(0, 0);
}
addEventListener('popstate', () => { if (meSub) meGo('', true); });
function renderMe() {
  setTimeout(() => { if ($('meWal')) $('meWal').onclick = openWallet; if ($('meBk')) $('meBk').onclick = openMyBookings; if ($('meGuide')) $('meGuide').onclick = () => openTour(); renderBadgesPanel(); renderBdayPanel(); renderSetupCard(); if ($('meXmas')) $('meXmas').onchange = e => loadXmas().then(S => S.set(e.target.checked)).catch(() => toast('No connection. Try again in a moment.')); document.querySelectorAll('[data-snd]').forEach(x => x.onchange = () => loadSound().then(S => { S.set(x.dataset.snd, x.checked); drawSnd(); if (x.checked) S.fx('save'); }).catch(() => toast('No connection. Try again in a moment.'))); renderPushPanel($('mePush')); if (window.EscSocial) { EscSocial.draws(); if (EscSocial.on()) EscSocial.prefs($('meSoc')); } attnSet('bk', attn.bk); }, 0);
  checkVolunteer().then(ok => { const el = $('meVol'); if (ok && el) el.innerHTML = `<div class="soc-links" style="margin-bottom:16px">${formBtn('volunteer')}</div>`; });
  const minor = profile.dob && age(profile.dob) < 18, th = getTheme(), so = profile.socials || {};
  const qr = qrcode(0, 'M'); qr.addData('ESC:' + user.id); qr.make();
  const IC = {
    bk: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3"/>',
    wal: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h18"/>',
    bdg: '<path d="M12 3l2.4 4.8 5.3.8-3.8 3.7.9 5.2L12 15l-4.8 2.5.9-5.2-3.8-3.7 5.3-.8z"/>',
    prof: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    cake: '<path d="M4 20h16v-7H4zM6 13v-3h12v3M12 10V7M12 4.5c.8.9.8 1.8 0 2.2-.8-.4-.8-1.3 0-2.2z"/>',
    post: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m3.5 18 5.5-4.5 4 3 3-2 4.5 3.5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
    look: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/>',
    acct: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="m15.6 8.4-2.2 5-5 2.2 2.2-5z"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    dl: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14"/>',
    staff: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 12h8"/>'
  };
  const ic = k => `<span class="mm-i"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></span>`;
  const row = (attrs, k, t, d) => `<li><button ${attrs}>${ic(k)}<span class="mm-t"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i class="mm-a">›</i></button></li>`;
  const pg = (k, t, body) => `<section class="me-pg" data-pg="${k}" ${meSub === k ? '' : 'hidden'}><div class="me-back"><button data-back aria-label="Back to Me">‹ Me</button><h2>${t}</h2></div>${body}</section>`;
  const nb = myBadges.length, thName = { system: 'Device setting', light: 'Light', dark: 'Dark' }[th];
  $('v-me').innerHTML = `
  <div class="me-hub" ${meSub ? 'hidden' : ''}>
  <div class="passcard me-pass"><div class="mp-l">${avatarHTML()}<div><div class="pname">${esc(profile.display_name)}</div><div class="phandle">@${esc(profile.handle)}</div><button class="mp-vp" id="meViewP">View my profile <i aria-hidden="true">›</i></button></div></div>
    <button class="mp-qr" id="mePassQr" aria-label="Show my Pass QR code">${qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}<small>Tap to enlarge</small></button></div>
  <div data-sxbar></div>
  ${installed() ? '' : installBanner()}
  <div id="meSetup"></div>
  <div class="me-qk">
    <button class="me-q" id="meBk">${ic('bk')}<b>Bookings</b><small>Your plans</small></button>
    <button class="me-q" id="meWal">${ic('wal')}<b>${credits}</b><small>Credits</small></button>
    <button class="me-q" data-pg="badges">${ic('bdg')}<b>${nb}</b><small>Badge${nb === 1 ? '' : 's'}</small></button>
  </div>
  <div id="meVol"></div>
  <h3 class="me-gh">You</h3>
  <ul class="me-menu">
    ${row('data-pg="profile"', 'prof', 'Edit profile', 'Photo, name, bio and socials')}
    ${bdayOK() ? row('data-pg="bday"', 'cake', 'Birthday tile', 'Decoration, card scene and your mood') : ''}
    ${row('data-pg="badges"', 'bdg', 'Badges', nb ? `${nb} earned` : 'Earn them as you go')}
    <li><button disabled>${ic('post')}<span class="mm-t"><b>My posts</b><small>Coming soon</small></span></button></li>
  </ul>
  <h3 class="me-gh">Settings</h3>
  <ul class="me-menu">
    ${row('data-pg="notif"', 'bell', 'Notifications', 'Bookings, packs, followers and wishes')}
    ${row('data-pg="look"', 'look', 'Appearance and sound', `${thName} · sounds ${soundOn('fx') ? 'on' : 'off'}`)}
    ${row('data-pg="account"', 'acct', 'Account', 'Email, password, blocked list, delete')}
  </ul>
  <h3 class="me-gh">Help</h3>
  <ul class="me-menu">
    ${row('id="meGuide"', 'help', 'App guide', 'A quick tour of where everything is')}
    ${row('data-doc="privacy"', 'doc', 'Privacy notice and age rule', '')}
    ${row('data-doc="rules"', 'doc', 'Community rules', '')}
    ${installed() ? '' : row('data-install', 'dl', 'Download the app', 'Add Escapaid to your home screen')}
  </ul>
  ${isStaff ? `<h3 class="me-gh">Team</h3><ul class="me-menu">${row('data-go="staff"', 'staff', 'Staff tools', 'Check-in, to do, people and events')}</ul>` : ''}
  <button class="me-out" id="signOut">Sign out</button>
  </div>
  ${pg('profile', 'Edit profile', `<div class="panel"><div class="row">${avatarHTML()}<div style="flex:1"><div class="pname" style="font-size:26px">${esc(profile.display_name)}</div><div class="muted">@${esc(profile.handle)}</div></div></div>
    <div class="row" style="gap:8px;margin-top:14px"><label class="btn sm" style="display:inline-flex;align-items:center">Change photo<input type="file" id="avIn" accept="image/*" hidden></label>${profile.avatar_url ? '<button class="btn sm" id="avAdj">Adjust photo</button>' : ''}</div>
    <h3 style="margin-top:20px">Profile</h3>
    <label class="f" for="meName">Display name</label><input type="text" id="meName" maxlength="40" value="${esc(profile.display_name)}">
    <label class="f" for="meHandle">Username</label><div class="pre"><span>@</span><input type="text" id="meHandle" maxlength="20" autocapitalize="none" autocomplete="off" value="${esc(profile.handle)}"></div>
    <label class="f" for="meBio">Bio</label><textarea id="meBio" maxlength="200" placeholder="About you: who you are, where you love to roam, what gets you outside">${esc(profile.bio || '')}</textarea>
    <label class="f">What gets you out</label><div class="int-pick" id="meInt">${INTERESTS.map(([v]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${(profile.interests || []).includes(v)}">${intIcon(v)}${esc(v)}</button>`).join('')}</div>
    <p class="hint" style="margin-top:6px">Shows on your profile. Pick as many as you like.</p>
    <div class="row2"><div><label class="f" for="meIg">Instagram username</label><div class="pre"><span>@</span><input type="text" id="meIg" maxlength="120" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(so.instagram || '')}"></div><a class="so-chk" id="meIgChk" target="_blank" rel="noopener">Check it opens your page ›</a></div>
      <div><label class="f" for="meTk">TikTok username</label><div class="pre"><span>@</span><input type="text" id="meTk" maxlength="120" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(so.tiktok || '')}"></div><a class="so-chk" id="meTkChk" target="_blank" rel="noopener">Check it opens your page ›</a></div></div>
    <div class="so-how"><b>Recommended: paste your profile link.</b> In Instagram or TikTok, go to your profile, tap <b>Share profile</b>, then <b>Copy link</b>, and paste it in the box. We'll pick out your username.
      <br><span class="muted">Or type your @username (the one under your name, not your display name).</span>
      <br><span class="muted">Then tap "Check it opens your page" before you save.</span></div>
    <label class="f" for="meVis">Who can see your profile</label>
    <select id="meVis" ${minor ? 'disabled' : ''}><option value="public">Public: anyone on Escapaid</option><option value="private">Private: only followers you approve</option></select>
    ${minor ? '<p class="hint">Under-18 profiles stay private.</p>' : ''}
    <div class="err" id="meErr" role="alert"></div>
    <button class="btn go" id="meSave">Save profile</button></div>`)}
  ${pg('bday', 'Birthday tile', '<div class="panel" id="meBday"></div>')}
  ${pg('badges', 'Badges', '<div class="panel me-badges" id="meBadges"></div>')}
  ${pg('notif', 'Notifications', '<div id="mePush"></div><div id="meSoc"></div>')}
  ${pg('look', 'Appearance and sound', `<div class="panel"><h3>Appearance</h3><div class="seg" role="group" aria-label="Theme">${['system', 'light', 'dark'].map(t => `<button data-th="${t}" aria-pressed="${th === t}">${{ system: 'Device setting', light: 'Light', dark: 'Dark' }[t]}</button>`).join('')}</div></div><div class="panel"><h3>Sound</h3><label class="chk"><input type="checkbox" data-snd="fx" ${soundOn('fx') ? 'checked' : ''}><span>Sound effects<br><small class="muted">Taps, saves, packs and unlocks</small></span></label><label class="chk"><input type="checkbox" data-snd="sea" ${soundOn('sea') ? 'checked' : ''}><span>The sea and nature in your map<br><small class="muted">Waves near the coast, birds inland, crickets and frogs at night</small></span></label>${xmasDue() ? `<label class="chk"><input type="checkbox" id="meXmas" ${xmasOn() ? 'checked' : ''}><span>Christmas decorations<br><small class="muted">Snow, lights and ornaments, until 6 January</small></span></label>` : ''}<details class="sf-old" style="margin-top:6px"><summary>Who made the sounds</summary><p class="hint" style="margin:8px 0 0">Put together for Escapaid from real recordings. Waves: Luftrum (CC BY 3.0). Steelpan notes: FluidR3 by Frank Wen (CC BY 3.0). Birds: kvgarlic. Wind: felix.blume. Night: Lisa Redfern. Wood, paper and hands: Kenney, the Wyzowl SFX Kit and OpenGameArt artists.</p></details></div><div class="panel me-look" id="meLook"></div>`)}
  ${pg('account', 'Account', `<div class="panel"><h3>Account</h3>
    <dl class="kv"><dt>Email</dt><dd>${esc(user.email || '')}</dd><dt>Date of birth</dt><dd>${profile.dob ? new Date(profile.dob + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</dd></dl>
    <p class="hint" style="margin-top:0">Only you can see these.</p>
    <ul class="list" style="margin-top:8px">${profile.dob_fixed_at ? '' : '<li><button id="chDob">Fix my date of birth <span>›</span></button></li>'}<li><button id="chPass">Change password <span>›</span></button></li><li><button id="chEmail">Change email <span>›</span></button></li></ul></div>
    <div class="panel"><h3>Privacy and safety</h3><ul class="list" style="margin-top:8px"><li><button id="acBl">Blocked Roamers <span>›</span></button></li><li><button id="acDl">Download my data <span>›</span></button></li><li><button id="acDel" class="danger">Delete my account <span>›</span></button></li></ul></div>`)}`;
  $('v-me').querySelectorAll('[data-pg]:not(section)').forEach(b => b.onclick = () => meGo(b.dataset.pg));
  const vp = () => profile.handle ? openProfile(profile.handle) : toast('Add a username first');
  $('meViewP').onclick = vp; const av = document.querySelector('.me-pass .mp-l > :first-child'); if (av) { av.style.cursor = 'pointer'; av.onclick = vp; } // the photo opens it too
  $('mePassQr').onclick = () => { const o = openFull(`<div class="pass-big"><div class="pb-card"><small class="bd-k">My Pass</small><h2>${esc(profile.display_name)}</h2><p class="pb-h">@${esc(profile.handle)}</p><div class="qrbox big">${qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div><p class="qrnote">Show this to Escapaid staff at check-in.<br>Keep it private.</p></div></div>`, 'pass'); };
  $('v-me').querySelectorAll('[data-back]').forEach(b => b.onclick = () => history.state && history.state.mePg ? history.back() : meGo(''));
  $('meVis').value = profile.visibility === 'public' ? 'public' : 'private'; renderLook();
  $('meHandle').oninput = () => { $('meHandle').value = $('meHandle').value.toLowerCase().replace(/[^a-z0-9_]/g, ''); };
  const clean = (v, k) => soHandle(v, k);
  [['meIg', 'ig'], ['meTk', 'tt']].forEach(([id, k]) => { const i = $(id), c = $(id + 'Chk');
    const upd = () => { const h = soHandle(i.value, k); c.hidden = !h; if (h) c.href = soUrl(h, k); };
    i.addEventListener('input', upd); i.addEventListener('blur', () => { i.value = soHandle(i.value, k); upd(); }); upd(); });
  $('v-me').querySelectorAll('[data-th]').forEach(b => b.onclick = async () => { applyTheme(b.dataset.th); renderMe(); await sb.from('profiles').update({ theme: b.dataset.th }).eq('id', user.id); });
  $('v-me').querySelectorAll('[data-go]').forEach(b => b.onclick = () => setView(b.dataset.go));
  $('signOut').onclick = () => signOutNow();
  $('chPass').onclick = passwordSheet; $('chEmail').onclick = emailSheet; $('acBl').onclick = openBlocked; $('acDl').onclick = e => downloadMine(e.currentTarget); $('acDel').onclick = deleteSheet; if ($('chDob')) $('chDob').onclick = dobSheet;
  $('meInt').querySelectorAll('button').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  $('meSave').onclick = async () => {
    const err = $('meErr'); err.textContent = '';
    const handle = $('meHandle').value.trim(), name = $('meName').value.trim();
    if (name.length < 2) return err.textContent = 'Add your display name.';
    if (!/^[a-z0-9_]{3,20}$/.test(handle)) return err.textContent = 'Usernames need 3 to 20 letters, numbers or _.';
    const upd = { display_name: name, handle, bio: $('meBio').value.trim(), socials: { ...so, instagram: clean($('meIg').value, 'ig'), tiktok: clean($('meTk').value, 'tt') } };
    if (!minor) upd.visibility = $('meVis').value;
    const ints = [...$('meInt').querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.v), intChanged = ints.join('|') !== (profile.interests || []).join('|');
    if (intChanged) upd.interests = ints.length ? ints : null;
    $('meSave').disabled = true; let { error } = await sb.from('profiles').update(upd).eq('id', user.id);
    if (error && intChanged && /interests|schema cache|column/i.test(error.message || '') && error.code !== '23505') { delete upd.interests; ({ error } = await sb.from('profiles').update(upd).eq('id', user.id)); }
    $('meSave').disabled = false;
    if (error) return err.textContent = error.code === '23505' ? 'That username is taken. Try another.' : (error.code === '42501' || /row-level security/i.test(error.message || '')) ? 'We couldn\'t save your profile. Tap Sign out, sign back in with your email and password, then try again.' : friendly(error);
    Object.assign(profile, upd); renderAll(); toast('Profile saved');
  };
  async function saveAvatar(f) {
    try { const blob = await cropPhoto(f); if (!blob) return; toast('Uploading…'); const path = `${user.id}/avatar-${Date.now()}.jpg`;
      const up = await sb.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' }); if (up.error) throw up.error;
      const url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      const { error } = await sb.from('profiles').update({ avatar_url: url }).eq('id', user.id); if (error) throw error;
      profile.avatar_url = url; renderAll(); toast('Photo updated');
    } catch (err) { toast(friendly(err)); }
  }
  $('avIn').onchange = async e => { const f = e.target.files[0]; if (!f) return; e.target.value = ''; await saveAvatar(f); };
  if ($('avAdj')) $('avAdj').onclick = async () => { try { const r = await fetch(profile.avatar_url, { mode: 'cors' }); if (!r.ok) throw 0; await saveAvatar(await r.blob()); } catch (x) { toast('Couldn\'t open your photo. Use Change photo instead.'); } };
}
/* change password: confirm the current one first. recovery: set a new one after a reset link */
function dobSheet() {
  openSheet(`<h2>Fix my date of birth</h2>
    <p class="muted" style="margin-top:0">Typed it wrong at sign-up? Put in the right one. You can do this once, so double-check it.</p>
    <label class="f" for="dobNew">Date of birth</label><input type="date" id="dobNew" value="${esc(profile.dob || '')}" max="${ttToday()}">
    <p class="hint">Only used for our age rule and your birthday. Never shown on your profile.</p>
    <div class="err" id="dobErr" role="alert"></div><button class="btn go wide" id="dobGo">Save date of birth</button>`);
  $('dobGo').onclick = async () => {
    const e = $('dobErr'), v = $('dobNew').value; e.textContent = '';
    if (!v) return e.textContent = 'Pick your date of birth.';
    const a = age(v); if (a < 5 || a > 110) return e.textContent = 'Check the year.';
    if (v === profile.dob) return e.textContent = 'That\'s the date we already have.';
    $('dobGo').disabled = true;
    const { data, error } = await sb.rpc('fix_my_dob', { p_dob: v });
    $('dobGo').disabled = false;
    if (error) return e.textContent = /fix_my_dob|function/i.test(error.message || '') ? 'This isn\'t switched on yet. Please contact Escapaid.' : friendly(error);
    const msg = { used: 'You\'ve already corrected it once. Please contact Escapaid.', invalid: 'Check the date and try again.', same: 'That\'s the date we already have.',
      review: 'Changing to 18 or over needs a quick check from Escapaid. Please message us and we\'ll sort it.', no_profile: 'Please sign in again and try once more.' }[data];
    if (msg) return e.textContent = msg;
    profile.dob = v; profile.dob_fixed_at = new Date().toISOString(); if (age(v) < 18) profile.visibility = 'private';
    closeSheet(); toast('Date of birth updated'); renderMe(); meGo('account', true);
  };
}
function passwordSheet(recovery) {
  recovery = recovery === true;
  openSheet(`<h2>${recovery ? 'Set a new password' : 'Change password'}</h2>
    ${recovery ? '' : '<label class="f" for="pwOld">Current password</label><input type="password" id="pwOld" autocomplete="current-password">'}
    <label class="f" for="pwNew">New password</label><input type="password" id="pwNew" autocomplete="new-password"><p class="hint">At least 8 characters.</p>
    <label class="f" for="pwNew2">Type it again</label><input type="password" id="pwNew2" autocomplete="new-password">
    <div class="err" id="pwErr" role="alert"></div><button class="btn go wide" id="pwGo">Save new password</button>
    ${recovery ? '' : '<button class="link" id="pwForgot">Forgot your current password?</button>'}`);
  $('pwGo').onclick = async () => {
    const e = $('pwErr'), n = $('pwNew').value; e.textContent = '';
    if (n.length < 8) return e.textContent = 'Use at least 8 characters.';
    if (n !== $('pwNew2').value) return e.textContent = 'The two new passwords don\'t match.';
    $('pwGo').disabled = true;
    try {
      if (!recovery) { const c = await sb.auth.signInWithPassword({ email: user.email, password: $('pwOld').value }); if (c.error) throw new Error('Your current password isn\'t right.'); }
      const { error } = await sb.auth.updateUser({ password: n }); if (error) throw error;
      closeSheet(); toast('Password updated');
    } catch (err) { e.textContent = friendly(err); $('pwGo').disabled = false; }
  };
  if (!recovery) $('pwForgot').onclick = () => sendReset(user.email, $('pwErr'));
}
function emailSheet() {
  openSheet(`<h2>Change email</h2><p class="muted">We'll send a confirmation link. Your email changes once you tap it.</p>
    <label class="f" for="emNew">New email</label><input type="email" id="emNew" autocomplete="email">
    <div class="err" id="emErr" role="alert"></div><button class="btn go wide" id="emGo">Send confirmation</button>`);
  $('emGo').onclick = async () => {
    const v = $('emNew').value.trim(), e = $('emErr'); e.textContent = '';
    if (!/^\S+@\S+\.\S+$/.test(v)) return e.textContent = 'Enter a valid email.';
    $('emGo').disabled = true; const { error } = await sb.auth.updateUser({ email: v }, { emailRedirectTo: HOME() });
    if (error) { e.textContent = friendly(error); $('emGo').disabled = false; return; }
    e.className = 'res ok'; e.textContent = 'Check your inbox (and your old one) to confirm the change.';
  };
}
async function sendReset(email, out) {
  if (!/^\S+@\S+\.\S+$/.test(email || '')) { out.textContent = 'Enter your email above first.'; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: HOME() });
  out.className = error ? 'err' : 'res ok';
  out.textContent = error ? friendly(error) : 'If that email has an account, a reset link is on its way. Open it on this device.';
}
/* Adjust a photo before saving: drag to move, pinch or slide to zoom. Resolves to a square JPEG, or null if cancelled. */
function cropPhoto(file, out = 512, ratio = 1, title = 'Adjust your photo') {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { toast('Could not read that photo'); resolve(null); };
    im.onload = () => {
      const o = openFull(`<div class="cr"><h2 style="margin:0 0 4px">${title}</h2><p class="muted" style="margin:0 0 14px">Drag to move. Pinch or use the slider to zoom.</p>
        <div class="cr-vp${ratio !== 1 ? ' wide' : ''}" id="crVp" style="aspect-ratio:${ratio}"><img src="${url}" alt="" draggable="false" id="crIm"><i class="cr-ring"></i></div>
        <input type="range" id="crZ" min="1" max="4" step="0.01" value="1" aria-label="Zoom">
        <div class="row" style="gap:10px;margin-top:14px"><button class="btn" id="crNo" style="flex:1">Cancel</button><button class="btn go" id="crOk" style="flex:1">Use photo</button></div></div>`, 'esc');
      const vp = o.querySelector('#crVp'), img = o.querySelector('#crIm'), Z = o.querySelector('#crZ'), V = () => vp.clientWidth, VH = () => vp.clientHeight;
      let base = 1, z = 1, x = 0, y = 0, done = false;
      const fit = () => { base = Math.max(V() / im.naturalWidth, VH() / im.naturalHeight); };
      const clamp = () => { const sc = base * z, w = im.naturalWidth * sc, h = im.naturalHeight * sc; x = Math.min(0, Math.max(V() - w, x)); y = Math.min(0, Math.max(VH() - h, y)); };
      const draw = () => { clamp(); const sc = base * z; img.style.width = im.naturalWidth * sc + 'px'; img.style.transform = `translate(${x}px,${y}px)`; };
      const zoomTo = (nz, cx = V() / 2, cy = VH() / 2) => { nz = Math.min(4, Math.max(1, nz)); const k = nz / z; x = cx - (cx - x) * k; y = cy - (cy - y) * k; z = nz; Z.value = z; draw(); };
      fit(); x = (V() - im.naturalWidth * base) / 2; y = (VH() - im.naturalHeight * base) / 2; draw();
      Z.oninput = () => zoomTo(+Z.value);
      const pts = new Map(); let last = null, pinch = null;
      vp.onpointerdown = e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY];
        if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z }; } };
      vp.onpointermove = e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], r = vp.getBoundingClientRect(); zoomTo(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); return; }
        if (pts.size === 1 && last) { x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; draw(); } };
      vp.onpointerup = vp.onpointercancel = e => { pts.delete(e.pointerId); pinch = null; last = pts.size ? [...pts.values()][0] : null; };
      vp.onwheel = e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoomTo(z * (e.deltaY < 0 ? 1.08 : 0.93), e.clientX - r.left, e.clientY - r.top); };
      const finish = blob => { if (done) return; done = true; URL.revokeObjectURL(url); o.querySelector('.full-x').click(); resolve(blob); };
      o.querySelector('#crNo').onclick = () => finish(null);
      o.querySelector('.full-x').addEventListener('click', () => { if (!done) { done = true; URL.revokeObjectURL(url); resolve(null); } });
      o.querySelector('#crOk').onclick = () => { const sc = base * z, c = document.createElement('canvas'); c.width = out; c.height = Math.round(out / ratio);
        c.getContext('2d').drawImage(im, -x / sc, -y / sc, V() / sc, VH() / sc, 0, 0, c.width, c.height);
        c.toBlob(b => b ? finish(b) : (toast('Could not read that photo'), finish(null)), 'image/jpeg', .88); };
    };
    im.src = url;
  });
}
function shrink(file, max) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => b ? res(b) : rej(new Error('Could not read that photo')), 'image/jpeg', .85); }; im.onerror = () => rej(new Error('Could not read that photo')); im.src = URL.createObjectURL(file); }); }

/* ---------- staff: scan or search, check in, award a win ---------- */
let events = [], evId = null, target = null, stream = null, raf = 0;
/* The staff routine (routine.js): what to do this week and how. The button sits on top of Staff for everybody on the team */
let rout = null;
async function loadRoutine() { if (!isStaff || !('routine_alerts' in ctl)) return; const { data, error } = await sb.rpc('staff_routine'); if (error || !data || !data.tasks) return; gotRoutine(data); }
function gotRoutine(d) { rout = d; attnSet('routine', d.tasks.some(t => t.mine && ['now', 'missed'].includes(t.state))); drawRoutine(); }
async function routineLib() { await loadLib('routine.js?v=2', () => window.EscRoutine); EscRoutine.init({ sb, esc, toast, friendly, openFull, escLoad, lead: staffRole === 'founder', got: gotRoutine, go: staffGo, enablePush, ttDay: t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Port_of_Spain' }), pushOn: async () => pushOK() && Notification.permission === 'granted' && !!(await mySub()) }); }
async function drawRoutine() { if (!$('stRoutine') || !rout) return; try { await routineLib(); } catch (e) { return; } const el = $('stRoutine'); if (!el) return; el.innerHTML = EscRoutine.button(rout); $('stRt').onclick = openRoutine; }
async function openRoutine() { if (!('routine_alerts' in ctl)) return toast('Run file 8 in Supabase first.'); try { await routineLib(); } catch (e) { return toast('No connection. Try again in a moment.'); } EscRoutine.open(); }
const routineTick = id => { if (isStaff && 'routine_alerts' in ctl) sb.rpc('staff_routine_tick', { p_id: id }).then(loadRoutine, () => {}); };
function staffGo(k) { if (k === 'page') return window.open('/weekend/', '_blank', 'noopener'); reg.secs = reg.secs || {};
  if (k === 'safety') { reg.secs.people = 'safety'; staffSub = 'people'; } else { staffSub = 'events'; reg.secs.events = k === 'missions' ? 'missions' : 'calendar'; if (k === 'numbers' || k === 'calendar') window.__calTab = k === 'numbers' ? 'num' : 'on'; } setView('staff'); }
const staffCalX = () => ({ sb, esc, toast, friendly, twoTap, openFull, escLoad, today: ttToday, cats: EscCal.CATS, W: EscWeekend, ctl, base: CTL0, shrink, picker: pickLib, did: routineTick, changed: async () => { calCounts = {}; await Promise.all([loadListings(), loadControls()]); saveSnap(); return ctl; } });
/* the calendar looks after itself when the founder or an admin opens the app: saves what the daily check read and counts what's left for a person */
let calWait = null; async function calSelf() { if (!['founder', 'admin'].includes(staffRole)) return { n: 0 }; if (calWait && Date.now() - calWait.at < 3e5) return calWait; await loadLib('links.js?v=1', () => window.EscLinks); await loadLib('staffcal.js?v=11', () => window.EscStaffCal); calWait = { ...await EscStaffCal(null, { ...staffCalX(), quiet: true }), at: Date.now() }; return calWait; }
async function missionLib() { await loadLib('staffmission.js?v=1', () => window.EscStaffMission); EscStaffMission.init({ sb, esc, toast, friendly, okImg, twoTap, openFull, escLoad, cropPhoto, role: staffRole, uid: () => user.id, changed: () => checkStaffDots(), setCtl: (k, v) => { ctl[k] = v; saveSnap(); } }); }
async function renderStaff() {
  if (!isStaff) return setView('roam');
  if (!events.length) { const { data } = await sb.from('events').select('id,seq,name,date').order('seq'); events = data || []; }
  if (!evId) { const today = new Date().toISOString().slice(0, 10); evId = (events.find(e => e.date >= today) || events[events.length - 1] || {}).id; }
  const lead = ['founder', 'admin'].includes(staffRole);
  const tabs = [['checkin', 'Check-in'], ...(lead ? [['todo', 'To do'], ['people', 'People'], ['events', 'Events']] : [])];
  /* opens on the work: To do for the founder and admins, the scanner on the day of an event */
  if (!tabs.some(t => t[0] === staffSub)) staffSub = lead && !events.some(e => e.date === ttToday()) ? 'todo' : 'checkin';
  $('v-staff').innerHTML = `<h2 style="margin-bottom:2px">Staff</h2>${staffTitle ? `<p class="st-title">${esc(staffTitle)}</p>` : ''}
  <div id="stRoutine"></div><div class="subtabs" id="stSeg">${tabs.map(([k, l]) => `<button data-st="${k}" aria-selected="${k === staffSub}">${l}<i class="dot" id="stDot_${k}" hidden></i></button>`).join('')}</div>
  <div id="stBody"></div><button class="link" data-go="me">Back to Me</button>`;
  $('stSeg').querySelectorAll('[data-st]').forEach(b => b.onclick = () => { stopScan(); staffSub = b.dataset.st; renderStaff(); });
  $('v-staff').querySelector('[data-go]').onclick = () => { stopScan(); setView('me'); };
  const body = $('stBody'); drawRoutine(); loadRoutine();
  if (['todo', 'people', 'events'].includes(staffSub)) { reg.group = staffSub; if (staffSub === 'todo') attnSet('staff', attn.staff); return renderRegistry(body); }
  body.innerHTML = `<div class="panel"><label class="f" for="stEv" style="margin-top:0">Event</label><select id="stEv">${events.map(e => `<option value="${e.id}">${esc(e.name)} · ${e.date}</option>`).join('')}</select>
    <div class="row" style="margin-top:14px"><button class="btn go" id="stScan">Scan QR</button><button class="btn" id="stFind">Search by name</button></div>
    <div id="stArea"></div><div id="stWho"></div></div><h3 class="td-h st-tt">Team tools</h3><h3 class="td-h">Forms</h3><div id="stForms"></div>${lead && bdayOK() ? '<h3 class="td-h">Birthdays this week</h3><div id="stBday"></div>' : ''}`;
  renderStaffForms($('stForms')); if ($('stBday')) renderStaffBdays($('stBday'));
  $('stEv').value = evId; $('stEv').onchange = () => { evId = $('stEv').value; showWho(); };
  $('stScan').onclick = startScan; $('stFind').onclick = () => { stopScan(); $('stArea').innerHTML = `<label class="f" for="stQ">Name or username</label><input type="text" id="stQ" autocomplete="off"><ul class="list" id="stRes"></ul>`; $('stQ').focus(); $('stQ').oninput = searchPeople; };
  showWho();
}
/* ---------- Forms (JotForm for now; built in later) ---------- */
const FORMS = {
  member: { url: 'https://form.jotform.com/hofclubofficial/runclubmembership', t: 'HOF Run Club membership', d: 'The full membership form.' },
  dues: { url: 'https://form.jotform.com/262917889783885', t: 'HOF Run Club dues', d: 'Pay monthly or annual dues with your receipt.' },
  tops: { url: 'https://form.jotform.com/262867041644057', t: 'Staff top order', d: 'Every volunteer needs one. Order by Tue 15 Dec if you are on the team now, or within 2 months of joining. Without it your volunteer place lapses, unless the founder grants an exception.' },
  intake: { url: 'https://form.jotform.com/262917938640872', t: 'HOF next intake', d: 'Join the list for the next HOF intake.' },
  volunteer: { url: 'https://form.jotform.com/262988364099881', t: 'Volunteer interest', d: 'Volunteers get exclusive access and benefits across HOF and Escapaid. Tap to find out more.' }
};
const formBtn = (k, dark) => `<a class="${dark ? 'hof-link' : 'soc-l fm'}" href="${FORMS[k].url}" target="_blank" rel="noopener"><span><b>${FORMS[k].t}</b><small>${FORMS[k].d}</small></span><i>›</i></a>`;
const INTAKE1_CLOSED = () => new Date() >= new Date('2027-01-04T00:00:00-04:00');
function renderTeam(body) {
    body.innerHTML = `<div class="panel" id="stTeam"><h3 style="margin-top:0">Staff team</h3>
    <p class="muted" style="margin:4px 0 12px">Add people here as <b>Pending</b>: team prices and free duty entry, no tools. They switch on by themselves (volunteers to Scanner, execs to Admin) when you tap <b>Mark paid</b> on their staff top or <b>Approve</b> their sign-up in To do.</p>
    <label class="f" for="tmU" style="margin-top:0">Username</label><input type="text" id="tmU" autocomplete="off" autocapitalize="off" placeholder="their username">
    <label class="f" for="tmT">Title</label><select id="tmT">${TITLES.map(t => `<option>${t}</option>`).join('')}</select>
    <div class="row" style="margin-top:10px"><select id="tmR" style="flex:1"><option value="team" selected>Pending</option><option value="scanner">Scanner (override)</option>${staffRole === 'founder' ? '<option value="admin">Admin (override)</option>' : ''}</select><button class="btn go" id="tmAdd" style="flex:1">Save</button></div>
    <div class="err" id="tmErr"></div><ul class="list" id="tmList"><li>${escLoad()}</li></ul></div>`;
    $('tmAdd').onclick = () => setRole($('tmU').value, $('tmR').value, $('tmT').value); loadTeam();
}
function renderStaffForms(el) {
  el.innerHTML = `<p class="muted" style="margin-top:0">Every form in one place. They open in JotForm for now and fill the Register as before.</p>
  <div class="soc-links">${['member', 'dues', 'tops', 'volunteer', 'intake'].map(k => formBtn(k)).join('')}</div>`;
}

/* ---------- Registry (the HOF Register, run from the app) ---------- */
let reg = { sec: 'pending', data: null, q: '', st: '' };
async function regCall(action, data) {
  const { data: { session } } = await sb.auth.getSession();
  return hofCall(action, Object.assign({ token: session && session.access_token }, data || {}));
}
/* Two-tap confirm: first tap arms (and disarms itself after a few seconds), second tap runs. While it runs the button says so,
   and if it fails the reason shows right under the button as well as in a toast, so nothing ever fails silently. */
/* directions, anywhere in the app: Google Maps starts from where the phone is. If they've saved a home (the map keeps it, on this phone only), they choose first */
const homeAt = () => user ? ls.get('home_' + user.id, null) : null;
/* Directions, wherever they're asked for. From where they are, or from home. No home yet: they can set it right here, and the same home shows on their map (diary.js, homePin). Setting it on the map does the same the other way round.
   Home is a point and what they typed. It stays on this phone and is never sent to us. "Always from where I am" skips the question until they save a home. */
const waySv = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, WAY = { me: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', home: 'M4 11.500L12 5l8 6.500M6.500 10v9h11v-9M10 19v-5h4v5', find: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800' };
function wayBox(html, label) { document.querySelectorAll('.wy').forEach(x => x.shut()); const o = document.createElement('div'); o.className = 'wy'; o.innerHTML = `<div class="wy-in" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>`; const key = e => e.key === 'Escape' && o.shut(); o.shut = () => { removeEventListener('keydown', key); o.remove(); }; addEventListener('keydown', key); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.wy-x')) o.shut(); }); document.body.append(o); return o; }
function wayTo(url) { const h = homeAt(), to = decodeURIComponent((/destination=([^&]*)/.exec(url) || [])[1] || ''), has = !!(h && h.at); if (!user || (has && to === h.at[1] + ',' + h.at[0]) || (!has && ls.get('way_me', 0))) return false;
  const o = wayBox(`<h3>Where are you starting?</h3><a class="btn go" data-w href="${esc(url)}" target="_blank" rel="noopener">${waySv(WAY.me)}From where I am</a>${has ? `<a class="btn" data-w href="${esc(url)}&amp;origin=${h.at[1]},${h.at[0]}" target="_blank" rel="noopener">${waySv(WAY.home)}From home</a>` : `<button class="btn" data-wh>${waySv(WAY.home)}<span>From home<small>Set it once and it's on your map too</small></span></button>`}<button class="wy-x">Not now</button><p>Opens Google Maps</p>${has ? '' : '<button class="wy-s">Always from where I am</button>'}`, 'Directions');
  o.addEventListener('click', e => { if (e.target.closest('[data-wh]')) return wayHome(url); if (e.target.closest('.wy-s')) { ls.set('way_me', 1); o.shut(); window.open(url, '_blank', 'noopener'); } else if (e.target.closest('a')) setTimeout(o.shut, 60); }); o.querySelector('a').focus({ preventScroll: true }); return true; }
/* setting home without leaving what they were looking at. With an address the map opens for one moment, so the pin lands on the house and not just the village */
function wayHome(url) { const o = wayBox(`<h3>Where's home?</h3><p class="wy-p">Set it once. It goes on your map, and directions can start from there.</p><button class="btn go" data-now>${waySv(WAY.me)}I'm home now</button>${mapOpen() ? `<label for="wyA">Not home? Type your address</label><input id="wyA" maxlength="90" autocomplete="street-address" placeholder="12 Main Road, Arouca"><button class="btn" data-find>${waySv(WAY.find)}Find it on the map</button>` : ''}<button class="wy-x">Not now</button><p>Home stays on this phone. Only you can see it.</p>`, 'Set your home');
  const done = (at, a) => { ls.set('home_' + user.id, { at, a: a || '' }); if (window.EscDiary && EscDiary.homePin) EscDiary.homePin(); ls.set('way_me', 0); toast(mapOpen() ? 'Home is saved, and on your map' : 'Home is saved'); wayTo(url); };
  o.addEventListener('click', e => { const n = e.target.closest('[data-now]'), f = e.target.closest('[data-find]'); if (n) { if (!navigator.geolocation) return toast('This phone can\'t share its location.'); n.disabled = true; n.lastChild.textContent = 'Finding you…'; navigator.geolocation.getCurrentPosition(g => { if (o.isConnected) done([+g.coords.longitude.toFixed(5), +g.coords.latitude.toFixed(5)]); }, x => { if (!o.isConnected) return; n.disabled = false; n.lastChild.textContent = 'I\'m home now'; toast(x.code === 1 ? 'Location is off for Escapaid. You can turn it on in your phone\'s settings.' : 'We couldn\'t find you just now. Try again outside.'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 6e4 }); }
    if (f) { const i = o.querySelector('#wyA'), a = i.value.trim(); if (a.length < 3) { i.focus(); return toast('Type your address first.'); } o.shut(); const was = view, y = scrollY; document.body.classList.add('wy-map'); const back = c => { document.body.classList.remove('wy-map'); EscDiary.live(false); if (was !== view) setView(was); window.scrollTo(0, y); if (c) done(c, a); else wayTo(url); }; setView('map'); setTimeout(async () => { try { await openMyMap(); EscDiary.homeFor(a, back); } catch (x) { document.body.classList.remove('wy-map'); if (was !== view) setView(was); toast('The map needs a connection the first time.'); } }, 60); } }); }
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="https://www.google.com/maps/dir/"]'); if (a && !('w' in a.dataset) && wayTo(a.href)) { e.preventDefault(); e.stopPropagation(); } }, true);
const twoTap = (b, label, fn) => { let armed = false, t = null; const orig = b.textContent;
  const reset = () => { armed = false; b.textContent = orig; b.classList.remove('arm'); };
  b.onclick = async e => { e.preventDefault(); e.stopPropagation(); if (b.disabled) return;
    const old = b.nextElementSibling && b.nextElementSibling.classList.contains('tt-err') ? b.nextElementSibling : null; if (old) old.remove();
    if (!armed) { armed = true; b.textContent = label; b.classList.add('arm'); clearTimeout(t); t = setTimeout(reset, 5000); return; }
    clearTimeout(t); b.disabled = true; b.textContent = 'Working on it…';
    try { await fn(); } catch (err) { const m = (err && err.message) || 'That didn\'t go through. Try again.'; toast(m); b.disabled = false; reset();
      b.insertAdjacentHTML('afterend', `<div class="err tt-err" role="alert">${esc(m)}</div>`); } }; };
const copyTxt = t => { try { navigator.clipboard.writeText(t); toast('Copied'); } catch (e) {} };
/* Staff tabs To do / People / Events all run through here. reg.group picks the tab, reg.secs[group] the section. */
const REG_GROUPS = {
  todo: [],
  people: [['everyone', 'Everyone'], ['team', 'Team list'], ['credits', 'Credits'], ['safety', 'Safety']],
  events: [['events', 'Events'], ['bookings', 'Bookings'], ['calendar', 'Calendar'], ['missions', 'Missions'], ['map', 'Map'], ['book', 'Roambook'], ['featured', 'Featured'], ['news', 'News'], ['billboard', 'Billboard']]
};
async function renderRegistry(el, keep) {
  const g = reg.group || 'todo'; reg.secs = reg.secs || {};
  const redo = k => renderRegistry(el, k);
  if (g !== 'todo') {   // People and Events don't need the whole Register loaded
    const secs = REG_GROUPS[g].filter(x => x[0] === 'missions' ? 'proofs' in ctl : x[0] === 'map' ? 'diary' in ctl && ['founder', 'admin'].includes(staffRole) : x[0] === 'book' ? 'book' in ctl && ['founder', 'admin'].includes(staffRole) : x[0] === 'billboard' ? 'billboard' in ctl && ['founder', 'admin'].includes(staffRole) : x[0] === 'featured' ? 'featured' in ctl && ['founder', 'admin'].includes(staffRole) : true), sec = secs.some(x => x[0] === reg.secs[g]) ? reg.secs[g] : secs[0][0];
    el.innerHTML = `<div class="reg-seg">${secs.map(([k, l]) => `<button data-s="${k}" class="${sec === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="regBody"></div>`;
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { reg.secs[g] = b.dataset.s; redo(true); });
    const onB = el.querySelector('.reg-seg .on'); if (onB) onB.parentElement.scrollLeft = onB.offsetLeft - (onB.parentElement.clientWidth - onB.offsetWidth) / 2;
    const B = $('regBody');
    if (sec === 'events') return renderEvents(B);
    if (sec === 'calendar') { B.innerHTML = escLoad(); try { await loadLib('links.js?v=1', () => window.EscLinks); await loadLib('staffcal.js?v=11', () => window.EscStaffCal); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; }   // everything staff can change on the calendar: staffcal.js
      calWait = null; return EscStaffCal(B, staffCalX()); }
    if (sec === 'missions') { B.innerHTML = escLoad(); try { await missionLib(); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; } return EscStaffMission.draw(B); }
    if (sec === 'book') { B.innerHTML = escLoad(); try { await mapLib(); await loadLib('roambook/host.js?v=3', () => window.EscRoambook); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; } return EscRoambook.staff(B, { sb, esc, toast, friendly, founder: staffRole === 'founder', reload: loadControls }); }
    if (sec === 'map') { B.innerHTML = escLoad(); try { await mapLib(); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; } return EscDiary.staff(B); }
    if (sec === 'featured') { B.innerHTML = escLoad(); try { if (!$('ftCss')) await new Promise(ok => { const l = document.createElement('link'); l.id = 'ftCss'; l.rel = 'stylesheet'; l.href = 'featured.css?v=1'; l.onload = l.onerror = ok; document.head.appendChild(l); }); await loadLib('featured.js?v=1', () => window.EscFeatured); await loadLib('staffeat.js?v=1', () => window.EscFeatStaff); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; }
      return EscFeatStaff.draw(B, { sb, esc, toast, friendly, shrink, twoTap, openFull, load: escLoad, uid: () => user.id, today: ttToday, title: evTitle, events: () => calEvents || [], scene: x => window.EscScenes ? EscScenes.html(EscScenes.kind({ category: x.cat, title: x.title }), { starts: x.starts }) : '', spot: x => EscWeekend.spot({ place: x.place, area: x.area }), pic: featPic, changed: async () => { feat = { at: 0, items: [], el: null, sig: '' }; ls.set('feat', null); await loadControls(); saveSnap(); } }); }
    if (sec === 'news') return renderNews(B);
    if (sec === 'billboard') { B.innerHTML = escLoad(); try { await boardLib(); await loadLib('boardstaff.js?v=1', () => window.EscBoardStaff); } catch (e) { B.innerHTML = '<div class="panel"><p style="margin:0">No connection. Try again in a moment.</p></div>'; return; }
      return EscBoardStaff.draw(B, { sb, esc, toast, friendly, shrink, twoTap, openFull, load: escLoad, uid: () => user.id, today: ttToday, title: evTitle, events: () => calEvents || [], ad: b => { b.className = 'ad6'; return adIn(b); }, photo: boardPhoto, book: () => ctl.book === 'on', changed: () => { boardAt = 0; socStale = true; } }); }
    if (sec === 'team') return renderTeam(B);
    if (sec === 'safety') return renderSafety(B);
    if (sec === 'everyone') return renderPeople(B, redo);
    await regSection(sec, B, el, reg.data, staffRole === 'founder', redo);
    B.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyTxt(b.dataset.copy));
    return;
  }
  /* One list. What the app knows shows straight away, the Register comes in under it, and it only says all clear when everything has answered */
  el.innerHTML = `<div class="td-top"><p class="muted">Start at the top. All clear means you're finished.</p><button class="link" id="regRe">Refresh</button></div><div id="tdBk"></div><div id="tdMs"></div><div id="tdTp"></div><div id="tdReg"></div>`;
  $('regRe').onclick = () => { calWait = null; redo(); }; let left = 0, bad = false;
  const row = (id, n, title, where, go) => { const x = $(id); if (!x || !n) return; left += n; x.innerHTML = `<button class="panel td-bk" id="${id}Go"><span><b>${esc(title)}</b><small>${where}</small></span><i>›</i></button>`; $(id + 'Go').onclick = go; };
  const to = sec => () => { reg.group = 'events'; reg.secs.events = sec; if (sec === 'bookings') reg.ev = ''; if (sec === 'calendar') window.__calTab = 'todo'; staffSub = 'events'; renderStaff(); };
  const app = [sb.rpc('staff_bookings', { p_event: null }).then(({ data }) => { const n = (data || []).filter(b => b.status === 'submitted').length; row('tdBk', n, `${n} booking${n > 1 ? 's' : ''} to confirm paid`, 'Check the receipt, then tap Paid', to('bookings')); }),
    'proofs' in ctl ? sb.rpc('staff_proofs').then(({ data }) => { const n = data && data.waiting ? data.waiting.length : 0; row('tdMs', n, `${n} mission photo${n > 1 ? 's' : ''} to check`, 'Look at each one and say yes or no', () => staffGo('missions')); }) : 0,
    calSelf().then(w => row('tdTp', w.n, `Calendar: ${w.say || w.n + ' to do'}`, 'One card at a time', to('calendar')))].map(p => Promise.resolve(p).catch(() => { bad = true; }));
  if (reg.fresh && reg.data) { keep = true; reg.fresh = false; }
  if (reg.data && !reg.data.me) reg.data = null; const T = $('tdReg');
  if (!keep || !reg.data) { T.innerHTML = escLoad('Loading the Register');
    try { reg.data = await regCall('regOverview'); if (!reg.data || !reg.data.me) { reg.data = null; throw new Error('Try Refresh.'); } } catch (e) { if (T.isConnected) T.innerHTML = `<div class="panel"><p style="margin:0">${/Unknown request/.test(e.message) ? 'The Register needs the latest HOF script. Ask Njanu to deploy the new version.' : 'The HOF Register didn\'t load. ' + esc(e.message)}</p></div>`; return; } }
  if (!T.isConnected) return; const d = reg.data, founder = d.me.role === 'founder', parts = [['pending', 'New sign-ups', d.pending.length], ['tops', 'Staff tops to confirm', d.tops.length], ['dues', 'Dues to verify', d.dues.length], ['alerts', 'Alerts', d.alerts.length]].filter(x => x[2]);
  T.innerHTML = parts.map(([k, l, n]) => `<h3 class="td-h">${l}<em>${n}</em></h3><div id="td_${k}"></div>`).join('');
  for (const [k] of parts) { const B = $('td_' + k); if (!B) return; await regSection(k, B, el, d, founder, redo); B.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyTxt(b.dataset.copy)); }
  await Promise.all(app); if (T.isConnected && !left && !parts.length) T.innerHTML = `<div class="panel sc-ok"><h3>${bad ? 'Nothing here yet' : 'All clear'}</h3><p>${bad ? 'Some of it didn\'t load. Tap Refresh.' : 'Nothing is waiting on you. We\'ll put a dot on Staff when something is.'}</p></div>`;
}
async function regSection(sec, B, el, d, founder, redo) {
  const empty = t => `<div class="panel"><p class="muted" style="margin:0">${t}</p></div>`;
  const rcpt = u => /^https:\/\//i.test(u || '') ? `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">View receipt</a>` : '<span class="hint">No receipt attached</span>';
  if (sec === 'pending') {
    B.innerHTML = d.pending.length ? d.pending.map(m => `<div class="panel reg-card"><div class="row sp"><b>${esc(m.name)}</b><span class="chip pend">PENDING</span></div>
      <div class="muted">${esc(m.num)} · ${esc(m.type)}${m.plan ? ' · ' + esc(m.plan) : ''}${m.joined ? ' · joined ' + m.joined : ''}</div>
      <div class="reg-kv"><button class="link" data-copy="${esc(m.whatsapp)}">${esc(m.whatsapp)}</button>${m.email ? `<span>${esc(m.email)}</span>` : ''}</div>
      ${m.notes ? `<p class="hint" style="white-space:pre-line">${esc(m.notes)}</p>` : ''}
      <div class="row" style="margin-top:10px">${rcpt(m.proof)}<button class="btn sm" data-ed="${esc(m.id)}">Edit details</button>${/VOLUNTEER|EXEC/.test(m.type) ? `<span data-acct="${esc(m.id)}" data-ty="${esc(m.type)}"></span>` : ''}${m.type === 'VOLUNTEER' ? `<span class="hint">Goes ACTIVE once their staff top is marked paid.</span>${founder ? `<button class="btn sm" data-ap="${esc(m.id)}">Approve anyway</button>` : ''}` : founder ? `<button class="btn go sm" data-ap="${esc(m.id)}">Approve</button>` : '<span class="hint">Waiting on Njanu\'s approval</span>'}</div></div>`).join('') : empty('No sign-ups waiting.');
    B.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => editMember(d.pending.find(m => m.id === b.dataset.ed), () => redo()));
    if (B.querySelector('[data-acct]')) peopleList().then(pl => B.querySelectorAll('[data-acct]').forEach(x => { const a = pl.find(p => p.hof_id === x.dataset.acct); if (!a) { x.innerHTML = '<span class="hint">No app account linked yet</span>'; return; }
      if (a.role) { x.innerHTML = `<span class="hint">@${esc(a.handle)} · ${ROLE[a.role] || a.role}</span>`; return; }
      x.innerHTML = `<button class="btn sm" data-at="${esc(a.handle)}">Add @${esc(a.handle)} to app team</button>`;
      x.querySelector('button').onclick = async () => { if (await setRole(a.handle, 'team', x.dataset.ty === 'VOLUNTEER' ? 'Volunteer' : '')) { reg.people = null; redo(true); } }; }));
    B.querySelectorAll('[data-ap]').forEach(b => twoTap(b, 'Tap again to set ACTIVE', async () => { const r = await regCall('regAct', { act: 'approve', id: b.dataset.ap }); toast(r.member.name + ' is ACTIVE'); await redo(); alertNext(r.next, r.welcome); }));
  } else if (sec === 'dues') {
    B.innerHTML = d.dues.length ? d.dues.map(x => `<div class="panel reg-card"><div class="row sp"><b>${esc(x.name)}</b><span class="muted">${esc(x.member)}</span></div>
      <div class="muted">${esc(x.paidFor)}${x.expected ? ' · expected TT$' + esc(x.expected) : ''}${x.submitted ? ' · ' + x.submitted : ''}</div>
      <div class="row" style="margin-top:10px">${rcpt(x.proof)}<button class="btn go sm" data-dv="${x.row}">Verify</button></div></div>`).join('') : empty('No dues payments waiting.');
    B.querySelectorAll('[data-dv]').forEach(b => twoTap(b, 'Receipt matches? Tap again', async () => { const r = await regCall('regDuesVerify', { row: b.dataset.dv }); toast(r.message); redo(); }));
  } else if (sec === 'tops') {
    B.innerHTML = d.tops.length ? d.tops.map(x => `<div class="panel reg-card"><div class="row sp"><b>${esc(x.name)}</b><span class="muted">${esc(x.num)}</span></div>
      <div class="muted">${esc(x.role)} · ${esc(x.style)} ${esc(x.size)}${x.due ? ' · TT$' + esc(x.due) : ''}</div>
      <div class="row" style="margin-top:10px">${rcpt(x.proof)}${founder ? `<button class="btn go sm" data-tp="${x.row}">Mark paid</button>` : '<span class="hint">Njanu confirms payment</span>'}</div></div>`).join('') : empty('No unpaid staff tops.');
    B.querySelectorAll('[data-tp]').forEach(b => twoTap(b, 'Money received? Tap again', async () => { const r = await regCall('regTopPaid', { row: b.dataset.tp }); await redo(); alertNext(r.message, r.welcome); }));
  } else if (sec === 'bookings') {
    const evs = (await sb.from('events').select('id,name,date').order('date')).data || [];
    if (!reg.ev) { const t = new Date().toISOString().slice(0, 10); reg.ev = (evs.find(e => e.date >= t) || evs[evs.length - 1] || {}).id || ''; }
    B.innerHTML = `<div class="panel"><div class="row"><select id="bkEv" style="flex:2"><option value="">Roam Passes and all</option>${evs.map(e => `<option value="${e.id}" ${reg.ev === e.id ? 'selected' : ''}>${esc((e.name || '').split('·').pop().trim())} · ${e.date}</option>`).join('')}</select><button class="btn sm" id="bkList">Hike list</button></div></div><div id="bkL">${escLoad()}</div>`;
    const lab = { submitted: 'TO CHECK', paid: 'PAID', cancelled: 'CANCELLED', refunded: 'REFUNDED', waitlist: 'WAITLIST' };
    let rows = [];
    const drawB = async () => { const { data, error } = await sb.rpc('staff_bookings', { p_event: reg.ev || null }); const L = $('bkL'); if (!L) return;
      if (error) return L.innerHTML = `<div class="panel"><p style="margin:0">${/staff_bookings/.test(error.message) ? 'Run patch-6.sql in Supabase to turn this on.' : esc(error.message)}</p></div>`;
      rows = (data || []).filter(b => reg.ev ? true : b.kind === 'pass' || true);
      const live = rows.filter(b => b.status === 'submitted' || b.status === 'paid');
      L.innerHTML = `<div class="reg-stats"><span><b>${live.length}</b>Booked</span><span><b>${live.filter(b => b.status === 'paid').length}</b>Paid</span><span><b>${live.filter(b => b.status === 'submitted').length}</b>To check</span><span><b>${rows.filter(b => b.status === 'waitlist').length}</b>Waitlist</span></div>` + (rows.length ? rows.map(b => `<div class="panel reg-card"><div class="row sp"><b>${esc(b.full_name)}</b><span class="chip ${b.status === 'paid' ? 'active' : b.status === 'submitted' ? 'pend' : 'inactive'}">${lab[b.status]}</span></div>
        <div class="muted">${b.kind === 'pass' ? `Roam Pass (${b.pass_mode === 'friends' ? 'me + friends' : '4 hikes'})` : b.kind === 'guest' ? 'Roam Pass guest of ' + esc(b.pass_holder || '') : b.option === 'ride' ? 'Hike + ride' : 'Hike only'}${b.pickup ? ' · ' + esc(b.pickup) : ''}${b.member ? ' · <b>member price</b> ' + esc(b.member_no || '') : ''}</div>
        <div class="muted">${b.kind === 'guest' ? 'No payment' : `Expect <b>TT$${+b.total}</b>`}${+b.discount ? ` (reward −TT$${+b.discount}, ${esc(b.redemption_code || '')})` : ''} · ${esc(b.ref)}</div>
        <div class="reg-kv"><button class="link" data-copy="${esc(b.whatsapp)}">${esc(b.whatsapp)}</button>${b.friends ? `<span>Friends: ${esc(b.friends)}</span>` : ''}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm" data-be="${esc(b.ref)}">Edit details</button>${b.receipt_path ? `<button class="btn sm" data-rcp="${esc(b.receipt_path)}">View receipt</button>` : ''}${b.status === 'submitted' ? `<button class="btn go sm" data-bs="paid" data-r="${esc(b.ref)}">Confirm paid</button>` : ''}${['submitted', 'paid'].includes(b.status) ? `<button class="btn sm" data-bs="cancelled" data-r="${esc(b.ref)}">Cancel</button>` : ''}${b.status === 'cancelled' ? `<button class="btn sm" data-bs="refunded" data-r="${esc(b.ref)}">Refund sent</button>` : ''}${b.status === 'waitlist' ? `<button class="btn go sm" data-bs="submitted" data-r="${esc(b.ref)}">Offer place</button><button class="btn sm" data-bs="cancelled" data-r="${esc(b.ref)}">Remove</button>` : ''}</div></div>`).join('') : '<div class="panel"><p class="muted" style="margin:0">No bookings yet.</p></div>');
      L.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyTxt(b.dataset.copy));
      L.querySelectorAll('[data-be]').forEach(b => b.onclick = () => editBooking(rows.find(x => x.ref === b.dataset.be), rows, drawB));
      L.querySelectorAll('[data-rcp]').forEach(b => b.onclick = async () => { const w = window.open('', '_blank'); const { data: u } = await sb.storage.from('receipts').createSignedUrl(b.dataset.rcp, 600); if (u && u.signedUrl) { if (w) w.location = u.signedUrl; else location.href = u.signedUrl; } else { if (w) w.close(); toast('Couldn\'t open the receipt.'); } });
      L.querySelectorAll('[data-bs]').forEach(b => twoTap(b, b.dataset.bs === 'paid' ? 'Money received? Tap again' : 'Tap again', async () => { const { error } = await sb.rpc('staff_set_booking', { p_ref: b.dataset.r, p_status: b.dataset.bs }); if (error) throw new Error(error.message.replace(/^.*?:\s/, '')); logBooking(b.dataset.r); toast(b.dataset.r + ' updated'); drawB(); }));
    };
    $('bkEv').onchange = () => { reg.ev = $('bkEv').value; drawB(); };
    $('bkList').onclick = () => { const live = rows.filter(b => b.status === 'paid' || b.status === 'submitted'), by = {};
      live.forEach(b => { const k = b.pickup || 'Own way'; (by[k] = by[k] || []).push(b); });
      const txt = Object.keys(by).map(k => `${k} (${by[k].length})\n` + by[k].map(b => `- ${b.full_name}${b.status === 'submitted' ? ' [unpaid]' : ''}`).join('\n')).join('\n\n')
        + '\n\nSwimming: ' + live.filter(b => b.swim && b.swim !== 'Yes').map(b => `${b.full_name} (${b.swim})`).join(', ')
        + '\n\nTrail boxes (allergies/diet):\n' + live.filter(b => b.allergies && !/^none/i.test(b.allergies)).map(b => `- ${b.full_name}: ${b.allergies}`).join('\n')
        + '\n\nHealth (private):\n' + live.filter(b => b.health && !/^none/i.test(b.health)).map(b => `- ${b.full_name}: ${b.health}`).join('\n')
        + '\n\nEmergency contacts:\n' + live.map(b => `- ${b.full_name}: ${b.emergency}`).join('\n');
      openSheet(`<h2>Hike list</h2><p class="muted">For the team on the day. Health details stay private: don't post this in group chats.</p><pre class="bk-pre">${esc(txt)}</pre><button class="btn go" id="bkCopy" style="width:100%">Copy</button>`); $('bkCopy').onclick = () => copyTxt(txt); };
    drawB();
  } else if (sec === 'credits') {
    B.innerHTML = `<div class="panel"><label class="f" for="rcQ" style="margin-top:0">Code from a booking</label><div class="row"><input id="rcQ" placeholder="ESC-XXXX" autocapitalize="characters" style="flex:2"><button class="btn sm" id="rcF">Find</button></div><p class="hint">Check the code on the booking, then confirm once their reduced payment is verified.</p></div><div id="rcL">${escLoad()}</div>`;
    const draw = async () => { const { data, error } = await sb.rpc('staff_redemptions'); const L = $('rcL'); if (!L) return;
      if (error) return L.innerHTML = `<div class="panel"><p style="margin:0">${/staff_redemptions/.test(error.message) ? 'Run patch-5.sql in Supabase to turn this on.' : esc(error.message)}</p></div>`;
      const q = ($('rcQ').value || '').trim().toUpperCase(), rows = (data || []).filter(x => !q || x.code.includes(q));
      L.innerHTML = rows.length ? rows.map(x => `<div class="panel reg-card"><div class="row sp"><b>${esc(x.code)}</b><span class="chip ${x.status === 'held' ? 'pend' : x.status === 'redeemed' ? 'active' : 'inactive'}">${x.status.toUpperCase()}</span></div>
        <div class="muted">${esc(x.display_name)} · @${esc(x.handle)}</div><div class="muted">${x.pct}% off · ${esc((x.event_name || '').split('·').pop().trim())} · ${x.event_date} · ${x.credits} credits</div>
        ${x.status === 'held' ? `<div class="row" style="margin-top:10px"><button class="btn go sm" data-rs="redeem" data-c="${esc(x.code)}">Used</button><button class="btn sm" data-rs="release" data-c="${esc(x.code)}">Give credits back</button><button class="btn sm" data-rs="forfeit" data-c="${esc(x.code)}">No-show</button></div>` : ''}</div>`).join('') : '<div class="panel"><p class="muted" style="margin:0">No rewards found.</p></div>';
      L.querySelectorAll('[data-rs]').forEach(b => twoTap(b, 'Tap again', async () => { const { error } = await sb.rpc('staff_settle_redemption', { p_code: b.dataset.c, p_action: b.dataset.rs }); if (error) throw new Error(error.message.replace(/^.*?:\s/, '')); toast(b.dataset.c + ' updated'); draw(); })); };
    $('rcF').onclick = draw; $('rcQ').oninput = () => { clearTimeout(reg.t); reg.t = setTimeout(draw, 300); }; draw();
  } else if (sec === 'alerts') {
    B.innerHTML = d.alerts.length ? d.alerts.map(a => `<div class="panel reg-card"><div class="row sp"><b>${esc(a.title)}</b><span class="muted">${a.when}</span></div>
      ${a.who ? `<div class="muted">For: ${esc(a.who)}</div>` : ''}<p style="white-space:pre-line;margin:8px 0 0">${esc(a.body)}</p>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-ad="${a.row}">Mark done</button></div></div>`).join('') : empty('No open alerts.');
    B.querySelectorAll('[data-ad]').forEach(b => b.onclick = async () => { b.disabled = true; try { await regCall('regAlertDone', { row: b.dataset.ad }); redo(); } catch (e) { toast(e.message); b.disabled = false; } });
  } else if (sec === 'members') {
    B.innerHTML = `<div class="panel"><div class="row"><input type="search" id="rmQ" placeholder="Name, number, WhatsApp or email" value="${esc(reg.q)}" style="flex:2">
      <select id="rmS" style="flex:1"><option value="">All</option><option>ACTIVE</option><option>PENDING</option><option>INACTIVE</option></select></div>
      <div class="reg-types">${[['', 'Everyone'], ['members', 'Members'], ['VOLUNTEER', 'Volunteers'], ['EXEC', 'Execs']].map(([k, l]) => `<button data-ty="${k}" class="${(reg.ty || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="rmL"><p class="hint">Search or pick a status.</p></div></div>`;
    $('rmS').value = reg.st;
    let tq; const run = async () => { reg.q = $('rmQ').value; reg.st = $('rmS').value; $('rmL').innerHTML = '<p class="hint">Searching…</p>';
      try { const r = await regCall('regMembers', { q: reg.q, status: reg.st, type: reg.ty || '' }); $('rmL').innerHTML = r.members.length ? r.members.map(m => `<details class="reg-m"><summary><span><b>${esc(m.name)}</b><small>${esc(m.num)} · ${esc(m.type)}${m.role ? ' · ' + esc(m.role) : ''}${m.founding ? ' · Founding ' + esc(m.founding) : ''}</small></span><span class="chip ${m.status.toLowerCase()}">${m.status}</span></summary>
        <div class="reg-kv"><button class="link" data-copy="${esc(m.whatsapp)}">${esc(m.whatsapp)}</button>${m.email ? `<span>${esc(m.email)}</span>` : ''}${m.paidThrough ? `<span>Paid through ${esc(m.paidThrough)}</span>` : ''}${m.top ? `<span>${esc(m.top)} ${esc(m.size)}</span>` : ''}</div>
        <div class="row" style="margin-top:8px"><button class="btn sm" data-me="${esc(m.id)}">Edit details</button>${m.status === 'ACTIVE' ? `<button class="btn sm" data-pl="${esc(m.id)}">Send PIN link</button>` : ''}${!founder ? '' : m.status === 'INACTIVE' ? `<button class="btn go sm" data-ra="reactivate" data-id="${esc(m.id)}">Reactivate</button>` : m.status === 'ACTIVE' ? `<button class="btn sm" data-ra="deactivate" data-id="${esc(m.id)}">Set INACTIVE</button>` : ''}</div></details>`).join('') : '<p class="hint">No one found.</p>';
        $('rmL').querySelectorAll('[data-ra]').forEach(b => twoTap(b, b.dataset.ra === 'deactivate' ? 'Tap again to set INACTIVE' : 'Tap again to reactivate', async () => { const r = await regCall('regAct', { act: b.dataset.ra, id: b.dataset.id }); toast(r.member.name + ' is ' + r.member.status); alertNext(r.next); run(); }));
        $('rmL').querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyTxt(b.dataset.copy));
        $('rmL').querySelectorAll('[data-pl]').forEach(b => twoTap(b, 'Email it? Tap again', async () => { const r = await regCall('regPinLink', { id: b.dataset.pl }); toast(r.message); }));
        $('rmL').querySelectorAll('[data-me]').forEach(b => b.onclick = () => editMember(r.members.find(m => m.id === b.dataset.me), run));
      } catch (e) { $('rmL').innerHTML = `<p class="err">${esc(e.message)}</p>`; } };
    $('rmQ').oninput = () => { clearTimeout(tq); tq = setTimeout(run, 400); }; $('rmS').onchange = run;
    B.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { reg.ty = b.dataset.ty; B.querySelectorAll('[data-ty]').forEach(x => x.classList.toggle('on', x === b)); run(); });
    run();
  } else if (sec === 'accounts') {
    B.innerHTML = `<div class="panel"><div class="row"><input type="search" id="raQ" placeholder="Name or username" style="flex:2"><select id="raF" style="flex:1"><option value="">Everyone</option><option value="team">On the team</option><option value="hof">HOF card linked</option><option value="none">Not linked</option></select></div><div id="raL">${escLoad()}</div></div>`;
    const pl = await peopleList(true), draw = () => { const q = $('raQ').value.trim().toLowerCase(), f = $('raF').value;
      const rows = pl.filter(p => (!q || (p.handle + ' ' + p.display_name).toLowerCase().includes(q)) && (!f || (f === 'team' ? p.role : f === 'hof' ? p.hof_id : !p.hof_id)));
      $('raL').innerHTML = `<p class="hint">${rows.length} of ${pl.length} accounts</p>` + rows.slice(0, 200).map(p => `<div class="reg-m"><div class="row sp"><span><b>${esc(p.display_name)}</b><small>@${esc(p.handle)} · joined ${new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}${p.minor ? ' · under 18' : ''}</small></span>${p.role ? `<span class="chip active">${p.role === 'team' ? 'TEAM · PENDING' : p.role === 'scanner' ? 'TEAM' : 'EXEC'}</span>` : p.hof_id ? '<span class="chip">HOF</span>' : ''}</div>
        ${p.role !== 'founder' ? `<div class="row" style="margin-top:6px"><button class="link" data-man="${esc(p.handle)}">${p.role ? 'Change team access' : 'Add to team'}</button></div>` : ''}</div>`).join('');
      $('raL').querySelectorAll('[data-man]').forEach(b => b.onclick = () => { reg.secs.people = 'team'; redo(true); setTimeout(() => { if ($('tmU')) { $('tmU').value = b.dataset.man; $('tmU').focus(); } }, 120); }); };
    $('raQ').oninput = draw; $('raF').onchange = draw; draw();
  }
}
/* ---------- People: one search over the Register and app accounts, one card per person ---------- */
async function renderPeople(B, redo) {
  const founder = staffRole === 'founder';
  const ct = reg.data && reg.data.counts; B.innerHTML = `${ct ? `<div class="reg-stats"><span><b>${ct.active}</b>Active</span><span><b>${ct.pending}</b>Pending</span><span><b>${ct.inactive}</b>Inactive</span></div>` : ''}<div class="panel"><input type="search" id="pqQ" placeholder="Name, @username, number, WhatsApp or email" value="${esc(reg.pq || '')}">
    <div class="reg-types">${[['', 'Everyone'], ['team', 'Team'], ['mem', 'Members'], ['VOLUNTEER', 'Volunteers'], ['EXEC', 'Execs'], ['roam', 'Roamers']].map(([k, l]) => `<button data-pf="${k}" class="${(reg.pf || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="pqL">${escLoad('Loading people')}</div></div>`;
  let all = [];
  try {
    const [r, pl] = await Promise.all([regCall('regMembers', { q: '', status: '', type: '' }).catch(() => ({ members: [] })), peopleList(true)]);
    const used = new Set();
    all = r.members.map(m => { const a = pl.find(p => p.hof_id === m.id); if (a) used.add(a.handle); return { m, a }; })
      .concat(pl.filter(p => !used.has(p.handle)).map(a => ({ m: null, a })));
  } catch (e) { $('pqL').innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
  const name = x => x.m ? x.m.name : x.a.display_name;
  const draw = () => { const L = $('pqL'); if (!L) return; const q = ($('pqQ').value || '').trim().toLowerCase(), f = reg.pf || ''; reg.pq = $('pqQ').value;
    const rows = all.filter(x => (!q || [name(x), x.a && '@' + x.a.handle, x.m && x.m.num, x.m && x.m.whatsapp, x.m && x.m.email].join(' ').toLowerCase().includes(q))
      && (!f || (f === 'team' ? x.a && x.a.role : f === 'roam' ? !x.m : f === 'mem' ? x.m && /MEMBER|FOUNDING/.test(x.m.type) : x.m && x.m.type === f)))
      .sort((a, b) => name(a).localeCompare(name(b)));
    L.innerHTML = `<p class="hint">${rows.length} of ${all.length}</p>` + rows.slice(0, 250).map((x, i) => `<button class="pq-r" data-i="${all.indexOf(x)}"><span><b>${esc(name(x))}</b>
      <small>${x.m ? `${esc(x.m.num)} · ${esc(x.m.type)}` : 'Roamer'}${x.a ? ` · @${esc(x.a.handle)}` : ''}</small></span>
      <span class="pq-c">${x.m ? `<span class="chip ${x.m.status === 'ACTIVE' ? 'active' : x.m.status === 'PENDING' ? 'pend' : 'inactive'}">${esc(x.m.status)}</span>` : ''}${x.a && x.a.role ? `<span class="chip">${x.a.role === 'team' ? 'TEAM · PENDING' : x.a.role === 'scanner' ? 'TEAM' : x.a.role === 'founder' ? 'FOUNDER' : 'EXEC'}</span>` : ''}</span></button>`).join('');
    L.querySelectorAll('[data-i]').forEach(b => b.onclick = () => personCard(all[+b.dataset.i], () => renderPeople(B, redo))); };
  let t; $('pqQ').oninput = () => { clearTimeout(t); t = setTimeout(draw, 200); };
  B.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { reg.pf = b.dataset.pf; B.querySelectorAll('[data-pf]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}
function personCard(x, after) {
  const m = x.m, a = x.a, founder = staffRole === 'founder';
  const isVol = m ? m.type === 'VOLUNTEER' : false, title = m ? (isVol ? 'Volunteer' : m.type === 'EXEC' ? '' : null) : null;
  const team = a && a.role, step = !team ? 0 : a.role === 'team' ? 1 : 2;
  openSheet(`<h2 style="margin-bottom:2px">${esc(m ? m.name : a.display_name)}</h2><p class="muted" style="margin-top:0">${m ? `${esc(m.num)} · ${esc(m.type)} · ${esc(m.status)}` : 'Roamer (no HOF card)'}${a ? ` · @${esc(a.handle)}` : ' · no app account yet'}</p>
    ${m ? `<div class="reg-kv"><button class="link" data-copy="${esc(m.whatsapp)}">${esc(m.whatsapp)}</button>${m.email ? `<span>${esc(m.email)}</span>` : ''}${m.paidThrough ? `<span>Paid through ${esc(m.paidThrough)}</span>` : ''}${m.top ? `<span>${esc(m.top)}</span>` : ''}</div>` : ''}
    ${a && a.role !== 'founder' && (m ? /VOLUNTEER|EXEC/.test(m.type) || team : true) ? `<h3 class="td-h">Team access</h3>
      <ol class="pq-track"><li class="${step === 0 ? 'on' : ''}">Not on team</li><li class="${step === 1 ? 'on' : ''}">Pending<small>team prices</small></li><li class="${step === 2 ? 'on' : ''}">Active<small>${team === 'admin' || (m && m.type === 'EXEC') ? 'Admin' : 'Scanner'}</small></li></ol>
      <p class="hint">${step === 1 ? (m ? (isVol ? 'Switches to Active when you tap Mark paid on their staff top.' : 'Switches to Active when you Approve them.') : 'No HOF card, so move them up yourself in Team list.') : step === 2 ? 'Tools are on.' : 'Add them as Pending for team prices and free duty entry.'}</p>
      ${!m ? `<label class="f" for="pcT">Title</label><select id="pcT">${TITLES.map(t => `<option>${t}</option>`).join('')}</select>` : ''}` : ''}
    <div class="row" style="margin-top:12px;flex-wrap:wrap">
      ${a && !team && a.role !== 'founder' && (!m || /VOLUNTEER|EXEC/.test(m.type)) ? `<button class="btn go sm" id="pcAdd">Add to team (Pending)</button>` : ''}
      ${m && founder && m.status === 'PENDING' ? `<button class="btn ${isVol ? '' : 'go'} sm" id="pcAp">${isVol ? 'Approve anyway' : 'Approve'}</button>` : ''}
      ${m ? `<button class="btn sm" id="pcEd">Edit details</button>` : ''}
      ${m && m.status === 'ACTIVE' ? `<button class="btn sm" id="pcPin">Send PIN link</button>` : ''}
      ${m && founder && m.status === 'ACTIVE' ? `<button class="btn sm" id="pcIn">Set INACTIVE</button>` : ''}
      ${m && founder && m.status === 'INACTIVE' ? `<button class="btn go sm" id="pcRe">Reactivate</button>` : ''}
      ${a && team && a.role !== 'founder' ? `<button class="btn sm" id="pcRm">Remove from team</button>` : ''}
    </div><div class="err" id="pcErr"></div>`);
  const S = $('sheetBody'), done = () => { closeSheet(); reg.people = null; after(); };
  S.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyTxt(b.dataset.copy));
  const on = (id, fn) => $(id) && (fn.two ? twoTap($(id), fn.two, fn) : ($(id).onclick = fn));
  const two = (label, fn) => (fn.two = label, fn);
  on('pcAdd', async () => { if (await setRole(a.handle, 'team', m ? (title || '') : $('pcT').value)) done(); });
  on('pcAp', two('Tap again to set ACTIVE', async () => { const r = await regCall('regAct', { act: 'approve', id: m.id }); toast(r.member.name + ' is ACTIVE'); done(); alertNext(r.next, r.welcome); }));
  on('pcEd', () => { closeSheet(); editMember(m, after); });
  on('pcPin', two('Email it? Tap again', async () => { const r = await regCall('regPinLink', { id: m.id }); toast(r.message); }));
  on('pcIn', two('Tap again to set INACTIVE', async () => { const r = await regCall('regAct', { act: 'deactivate', id: m.id }); toast(r.member.name + ' is INACTIVE'); done(); }));
  on('pcRe', two('Tap again to reactivate', async () => { const r = await regCall('regAct', { act: 'reactivate', id: m.id }); toast(r.member.name + ' is ACTIVE'); done(); }));
  on('pcRm', two('Tap again to remove', async () => { if (await setRole(a.handle, 'none')) done(); }));
}
/* Staff fix mistakes after a form was sent: bookings (Supabase) and HOF sign-ups (Register) */
function fixForm(title, sub, fields, save) {
  openSheet(`<h2>${title}</h2><p class="muted">${sub}</p>${fields.map(f => `<label class="f" for="fx_${f.k}">${f.l}</label>${f.opts ? `<input id="fx_${f.k}" list="fxl_${f.k}" value="${esc(f.v || '')}"><datalist id="fxl_${f.k}">${f.opts.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : f.long ? `<textarea id="fx_${f.k}" rows="2">${esc(f.v || '')}</textarea>` : `<input id="fx_${f.k}" ${f.t ? `type="${f.t}"` : ''} value="${esc(f.v || '')}">`}`).join('')}
    <label class="f" for="fx_note">Why the change (optional)</label><input id="fx_note" placeholder="e.g. they sent the wrong number"><div class="err" id="fxErr"></div><button class="btn go" id="fxGo" style="width:100%;margin-top:12px">Save changes</button>`);
  $('fxGo').onclick = async () => { const v = { note: $('fx_note').value.trim() }; fields.forEach(f => v[f.k] = $('fx_' + f.k).value.trim()); $('fxGo').disabled = true; $('fxErr').textContent = '';
    try { await save(v); closeSheet(); } catch (e) { $('fxErr').textContent = e.message.replace(/^.*?:\s/, ''); $('fxGo').disabled = false; } };
}
function editBooking(b, rows, after) {
  if (!b) return; const uniq = k => [...new Set(rows.map(x => x[k]).filter(Boolean))];
  const f = [{ k: 'full_name', l: 'Full name', v: b.full_name }, { k: 'whatsapp', l: 'WhatsApp', v: b.whatsapp, t: 'tel' }, { k: 'email', l: 'Email', v: b.email, t: 'email' }];
  if (b.kind !== 'guest' || b.pickup) f.push({ k: 'pickup', l: 'Pickup point', v: b.pickup, opts: uniq('pickup') });
  if (b.kind === 'pass') f.push({ k: 'friends', l: 'Friends on the pass', v: b.friends, long: 1 });
  if (b.kind === 'guest') f.push({ k: 'pass_holder', l: 'Pass holder', v: b.pass_holder });
  f.push({ k: 'emergency', l: 'Emergency contact', v: b.emergency }, { k: 'swim', l: 'Swimming', v: b.swim, opts: uniq('swim') }, { k: 'allergies', l: 'Food and allergies', v: b.allergies, long: 1 }, { k: 'health', l: 'Health (private)', v: b.health, long: 1 });
  if ('shirt' in b) f.push({ k: 'shirt', l: 'Shirt size', v: b.shirt });
  fixForm('Edit booking ' + esc(b.ref), 'Fix details they got wrong. The price and payment stay the same, and the change is noted on the booking.', f, async v => {
    const { error } = await sb.rpc('staff_edit_booking', { p_ref: b.ref, p: v }); if (error) throw new Error(/staff_edit_booking/.test(error.message) ? 'Run patch-9.sql in Supabase to turn this on.' : error.message);
    logBooking(b.ref); toast(b.ref + ' saved'); after(); });
}
function editMember(m, after) {
  if (!m) return;
  fixForm('Edit ' + esc(m.name), esc(m.num) + '. Fix a typo in their name, WhatsApp or email. It\'s noted on their record.', [{ k: 'name', l: 'Full name', v: m.name }, { k: 'whatsapp', l: 'WhatsApp', v: m.whatsapp, t: 'tel' }, { k: 'email', l: 'Email', v: m.email, t: 'email' }], async v => {
    const r = await regCall('regEdit', Object.assign({ id: m.id }, v)); toast(r.message); after(); });
}
async function peopleList(fresh) {
  if (reg.people && !fresh) return reg.people;
  const { data, error } = await sb.rpc('staff_people'); reg.people = error ? [] : (data || []);
  if (error && /staff_people/.test(error.message)) toast('Run patch-10.sql in Supabase to see app accounts.'); return reg.people;
}
function alertNext(t, wel) { if (!t && !wel) return; const p = document.createElement('div'); p.className = 'panel reg-next';
  const wa = wel && wel.wa ? `https://wa.me/${wel.wa}?text=${encodeURIComponent(wel.text)}` : '';
  p.innerHTML = `<b>Next step</b><p>${esc(t || '')}</p>${wel ? `<div class="row" style="flex-wrap:wrap;gap:8px">${wa ? `<a class="btn go sm" href="${wa}" target="_blank" rel="noopener">Send ${esc(wel.first || '')} the welcome on WhatsApp</a>` : ''}<button class="btn sm" id="welCopy">Copy welcome</button></div>${wel.emailed ? '<p class="hint">The welcome email has already gone out.</p>' : '<p class="hint">No email on file, so only WhatsApp this time.</p>'}` : ''}<button class="link">Done</button>`;
  p.querySelector('button.link').onclick = () => p.remove(); const b = $('stBody'); if (b) b.prepend(p);
  if (wel && p.querySelector('#welCopy')) p.querySelector('#welCopy').onclick = () => copyTxt(wel.text); }
const ROLE = { founder: 'Founder', admin: 'Admin access', scanner: 'Scanner access', team: 'Pending, no tools yet' };
async function loadTeam() {
  const { data, error } = await sb.rpc('staff_team'); const ul = $('tmList'); if (!ul) return;
  if (error) { ul.innerHTML = `<li class="hint">${/staff_team/.test(error.message) ? 'Run patch-2.sql in Supabase to turn this on.' : esc(friendly(error))}</li>`; return; }
  ul.innerHTML = (data || []).map(t => `<li style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)"><span>${esc(t.display_name)} <span class="muted">@${esc(t.handle)}</span><br><small class="muted">${esc(t.title || '')}${t.title ? ' · ' : ''}${ROLE[t.role] || t.role}</small></span>${t.role === 'founder' || t.handle === profile.handle || (t.role === 'admin' && staffRole !== 'founder') ? '' : `<span class="row" style="gap:12px;flex:none">${t.role === 'team' ? `<button class="link" data-up="${esc(t.handle)}" data-t="${esc(t.title || '')}">Make active</button>` : ''}<button class="link" data-rm="${esc(t.handle)}">Remove</button></span>`}</li>`).join('');
  ul.querySelectorAll('[data-up]').forEach(b => b.onclick = () => setRole(b.dataset.up, !VOL_TITLES.includes(b.dataset.t) && staffRole === 'founder' ? 'admin' : 'scanner', b.dataset.t));
  ul.querySelectorAll('[data-rm]').forEach(b => { let armed = false; b.onclick = () => { if (!armed) { armed = true; b.textContent = 'Tap again to remove'; return; } setRole(b.dataset.rm, 'none'); }; });
}
const VOL_TITLES = ['Volunteer', 'Stride Guide', 'Hike Guide', 'First Aider'];
async function setRole(h, r, title) {
  // Works from Staff → Team and from Registry (where the Team form's fields aren't on screen)
  const fail = m => { if ($('tmErr')) $('tmErr').textContent = m; else toast(m); return false; };
  if (r === 'admin' && VOL_TITLES.includes(title)) return fail('Volunteers get Scanner access only. Admin is for execs.');
  if ($('tmErr')) $('tmErr').textContent = ''; h = String(h || '').trim().replace(/^@/, ''); if (!h) return fail('Type their username first.');
  const { data, error } = await sb.rpc('staff_set', r === 'none' ? { p_handle: h, p_role: r } : { p_handle: h, p_role: r, p_title: title || '' });
  if (error) return fail(error.message.replace(/^.*?: /, ''));
  toast(data === 'removed' ? `@${h} removed from staff` : `@${h} is now ${ROLE[data] || data}`); if ($('tmU')) { $('tmU').value = ''; loadTeam(); }
  return true;
}
let sq = 0;
async function searchPeople() {
  const q = $('stQ').value.trim().replace(/[%,()*\\]/g, ''); const my = ++sq; if (q.length < 2) return $('stRes').innerHTML = '';
  const { data } = await sb.from('profiles').select('id,handle,display_name,avatar_url').or(`handle.ilike.%${q}%,display_name.ilike.%${q}%`).limit(8);
  if (my !== sq) return; $('stRes').innerHTML = (data || []).map(p => `<li><button data-u="${p.id}">${esc(p.display_name)} <span class="muted">@${esc(p.handle)}</span></button></li>`).join('') || '<li class="hint" style="padding:10px 0">No one found.</li>';
  $('stRes').querySelectorAll('[data-u]').forEach(b => b.onclick = () => pick(b.dataset.u));
}
const libs = {};
const loadLib = (src, have) => have() ? Promise.resolve() : libs[src] || (libs[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete libs[src]; s.remove(); rej(new Error('No connection.')); }; document.head.appendChild(s); }));
async function loadScript(src) { if (window.jsQR) return; await new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function startScan() {
  $('stArea').innerHTML = `<div class="scan"><video id="stVid" playsinline muted></video></div><p class="hint" style="text-align:center">Point at the Roamer's QR on their Pass.</p>`;
  try {
    await loadScript('vendor/jsQR.js');
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    const v = $('stVid'); v.srcObject = stream; await v.play(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    const tick = () => { if (!stream) return; if (v.readyState >= 2) { c.width = v.videoWidth; c.height = v.videoHeight; x.drawImage(v, 0, 0); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
      if (r && /^ESC:[0-9a-f-]{36}$/i.test(r.data)) { stopScan(); $('stArea').innerHTML = ''; if (navigator.vibrate) navigator.vibrate(40); return pick(r.data.slice(4)); } } raf = requestAnimationFrame(tick); };
    tick();
  } catch (err) { stopScan(); $('stArea').innerHTML = `<p class="err">Camera not available (${esc(friendly(err))}). Use Search by name instead.</p>`; }
}
function stopScan() { cancelAnimationFrame(raf); if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
async function pick(uid) {
  const { data } = await sb.from('profiles').select('id,handle,display_name,avatar_url').eq('id', uid).maybeSingle();
  if (!data) return toast('No Roamer found for that code.'); target = data; $('stArea').innerHTML = ''; showWho();
}
async function showWho() {
  const w = $('stWho'); if (!w) return; if (!target) return w.innerHTML = '';
  const [ci, wins] = await Promise.all([sb.from('checkins').select('id').eq('event_id', evId).eq('user_id', target.id), sb.from('activity_wins').select('activity').eq('event_id', evId).eq('user_id', target.id)]);
  const inNow = (ci.data || []).length > 0, wn = (wins.data || []).length;
  w.innerHTML = `<div class="who">${okImg(target.avatar_url) ? `<img class="av" src="${esc(target.avatar_url)}" alt="">` : `<div class="av">${esc(target.display_name[0].toUpperCase())}</div>`}<div><b>${esc(target.display_name)}</b><div class="muted">@${esc(target.handle)} · ${inNow ? 'Checked in ✓' : 'Not checked in'} · ${wn}/2 wins</div></div></div>
    <button class="btn go wide" id="stIn" ${inNow ? 'disabled' : ''}>${inNow ? 'Already checked in' : 'Check in + stamp'}</button>
    <label class="f" for="stAct">Game or challenge won</label><input type="text" id="stAct" maxlength="60" placeholder="e.g. River relay">
    <button class="btn wide" id="stWin" ${!inNow || wn >= 2 ? 'disabled' : ''}>Award win pack</button><div class="res" id="stRes2"></div>`;
  $('stIn').onclick = async () => { $('stIn').disabled = true; const { data, error } = await sb.rpc('staff_checkin', { p_event: evId, p_user: target.id });
    if (error) { $('stRes2').className = 'res'; $('stRes2').textContent = friendly(error); $('stIn').disabled = false; return; }
    await showWho(); $('stRes2').className = 'res ok'; $('stRes2').textContent = `Checked in. Hike ${data.checkins} of the season, packs sent.`; };
  $('stWin').onclick = async () => { const act = $('stAct').value.trim(); if (!act) { $('stRes2').className = 'res'; $('stRes2').textContent = 'Add what they won.'; return; }
    $('stWin').disabled = true; const { error } = await sb.rpc('staff_award_win', { p_event: evId, p_user: target.id, p_activity: act });
    if (error) { $('stRes2').className = 'res'; $('stRes2').textContent = friendly(error); $('stWin').disabled = false; return; }
    await showWho(); $('stRes2').className = 'res ok'; $('stRes2').textContent = 'Win recorded, winner pack sent.'; };
}

/* ---------- map ---------- */
const placeMission = p => { const e = (calEvents || []).find(x => x.mission && x.name && x.name.includes(p.name)); return e ? e.mission : p.mission; };
const PLACES = [
  { seq: 1, name: 'Three Pools', area: 'Blanchisseuse, Trinidad', date: 'Sun 13 Dec', lon: -61.31, lat: 10.785, la: 'middle', lx: 0, ly: -16, mission: 'Make it to the third pool and get the group shot.' },
  { seq: 2, name: 'Peechon Cove', area: 'La Vache Bay, Trinidad', date: 'Sun 20 Dec', lon: -61.46, lat: 10.765, la: 'end', lx: -14, ly: -10, mission: 'Get your shot of the cove, post it and tag @official.escapaid on Instagram.' },
  { seq: 0, name: 'Mount Tabor', area: 'Northern Range, Trinidad', date: '', lon: -61.36, lat: 10.70, la: 'middle', lx: 0, ly: 26, mission: 'Coming later.' },
  { seq: 0, name: 'Toco Coast Trek', area: 'Rio Seco · La Foret · Saline', date: '', lon: -60.97, lat: 10.81, la: 'end', lx: -6, ly: 26, mission: 'Coming later.' }];
const pst = p => p.seq && stamps.some(s => s.events.seq === p.seq) ? 'done' : (p.seq && p.seq === Math.min(...PLACES.filter(q => q.seq && !stamps.some(s => s.events.seq === q.seq)).map(q => q.seq)) ? 'next' : 'lock');
let mapLive = false;
function setMapLive(on) { mapLive = on; $('map').classList.toggle('live', on); }
let mapReady = false, msvg, gW, gP, zoom, cur = null, homeK = 200, sel = 0, drawPins = null, proj, path;   // the map libraries load the first time the map opens
const TRI = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-61.97, 10.0], [-61.97, 10.9], [-60.88, 10.9], [-60.88, 10.0], [-61.97, 10.0]]] } };
function fitTo(f, pad, dur) { const box = $('map'), W = box.clientWidth, H = box.clientHeight, [[x0, y0], [x1, y1]] = path.bounds(f), k = Math.min(W / (x1 - x0), H / (y1 - y0)) * pad; if (f === TRI) homeK = k; msvg.transition().duration(dur).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k)); }
function placeCard() { const p = PLACES[sel], st = pst(p); $('placeCard').innerHTML = `<span class="pill ${st === 'done' ? 'done' : ''}">${{ done: 'Roamed ✓', next: 'Your next hike', lock: p.seq ? 'Season 1' : 'Coming later' }[st]}</span><h2 style="margin-top:10px">${esc(p.name)}</h2><div class="muted">${p.date ? p.date + ' · ' : ''}${esc(p.area)}</div><p>${esc(placeMission(p))}</p>`; }
/* My map and my diary (map.js draws it, diary.js is what people use). Shows once the database has it (file 9) and the founder opens it. Until then, the small map below. */
const mapOpen = () => ctl.diary === 'on' || (ctl.diary === 'team' && (onTeam || isStaff));
async function mapLib() { await Promise.all([loadLib('map.js?v=3', () => window.EscMap), loadLib('pin.js?v=1', () => window.EscPin), loadLib('diary.js?v=6', () => window.EscDiary)]); if (!document.getElementById('dcss')) await new Promise(ok => { const l = document.createElement('link'); l.id = 'dcss'; l.rel = 'stylesheet'; l.href = 'diary.css?v=6'; l.onload = l.onerror = ok; document.head.appendChild(l); });
  EscDiary.init({ sb, esc, toast: (...m) => window.EscRoambook && EscRoambook.shown && EscRoambook.api ? EscRoambook.api.say(m[0]) : toast(...m), friendly, shrink, openFull, escLoad, twoTap, openOn, store, ls, still: RM, uid: () => user.id, today: ttToday, add: EscWeekend.add, stamps: () => stamps, saves: () => saves, events: () => calEvents || [], list: () => calList.map(l => l.status === 'cancelled' ? { ...l, cancelled: true } : l), listing: id => calList.find(l => l.id === id), fixed: n => PLACES.find(p => p.name === n), book: o => bookOpen() && window.EscDiary.core.on() && (openBook(o), true), guide: f => loadGuide().then(() => f(EscGuide), () => toast('No connection. Try again in a moment.')),  hikeCard: n => window.EscRewards && EscRewards.cardOf ? EscRewards.cardOf(n) : '', lead: ['founder', 'admin'].includes(staffRole), founder: staffRole === 'founder', reload: loadControls, sound: loadSound, snd }); }
/* the Roambook (roambook/host.js): the same memories as the map, as a book. Switched on for a person by the database; ctl only says whether to look */
const bookOpen = () => mapOpen() && (ctl.book === 'on' || (ctl.book === 'team' && (onTeam || isStaff)));
const loadGuide = async () => { await loadLib('guide.js?v=1', () => window.EscGuide); if (!document.getElementById('gcss')) await new Promise(ok => { const l = document.createElement('link'); l.id = 'gcss'; l.rel = 'stylesheet'; l.href = 'guide.css?v=1'; l.onload = l.onerror = ok; document.head.appendChild(l); }); };
let bookUp = null; const bookLib = () => bookUp ||= (async () => { await mapLib(); await loadLib('roambook/host.js?v=3', () => window.EscRoambook); await EscMap.data().catch(() => {}); if (!EscDiary.core.up()) await EscDiary.core.load();
  EscRoambook.init({ diary: EscDiary.core, map: () => EscMap, toast, store, ls, uid: () => user.id, today: ttToday, name: () => String(profile.display_name || '').trim().split(/\s+/)[0].slice(0, 22), sound: () => !window.EscSound || EscSound.on('fx'), closed: () => EscDiary.refresh(), shelf: goShelf, shrink, toMap: bookToMap, guide: f => loadGuide().then(() => f(EscGuide), () => toast('No connection. Try again in a moment.')) }); })().catch(e => { bookUp = null; throw e; });
const openBook = o => bookLib().then(() => EscRoambook.on() ? EscRoambook.open(o) : toast('Your Roambook isn\'t open yet.'), () => toast('Your Roambook needs a connection the first time.'));
/* from a page to the real map, and back to the same page */
function bookToMap(r, back) { setView('map'); setTimeout(async () => { try { await openMyMap(); EscDiary.show(r); } catch (e) {} }, 60); let b = $('rbBack'); if (b) b.remove(); b = document.createElement('button'); b.id = 'rbBack'; b.className = 'rb-back'; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back to my Roambook'; b.onclick = () => { b.remove(); EscDiary.live(false); back(); }; document.body.append(b); }
async function openMyMap() { const el = $('myMap'); $('oldMap').hidden = true; el.hidden = false; if (!el.firstChild) el.innerHTML = escLoad('Opening your map');
  try { await mapLib(); await EscDiary.mount(el); } catch (e) { console.warn(e); el.innerHTML = '<div class="panel"><p style="margin:0 0 12px">The map needs a connection the first time.</p><button class="btn" id="mmAgain">Try again</button></div>'; $('mmAgain').onclick = () => { el.innerHTML = ''; openMyMap(); }; } }
async function initMap() {
  if (mapOpen()) return openMyMap(); $('oldMap').hidden = false; $('myMap').hidden = true;
  if (mapReady) { if (msvg) { setMapLive(false); setTimeout(() => fitTo(TRI, .92, 0), 0); } placeCard(); return; } mapReady = true; placeCard();
  try { await loadLib('vendor/d3.min.js', () => window.d3); await loadLib('vendor/topojson.min.js', () => window.topojson); } catch (e) { mapReady = false; toast('The map needs a connection. Try again in a moment.'); return; }
  cur = d3.zoomIdentity; proj = d3.geoMercator().scale(160).translate([0, 0]); path = d3.geoPath(proj);
  const box = $('map'); msvg = d3.select(box).insert('svg', ':first-child'); gW = msvg.append('g'); gP = msvg.append('g');
  try {
    const [w, t] = await Promise.all([fetch('world.json').then(r => r.json()), fetch('tt.json').then(r => r.json())]);
    msvg.insert('rect', ':first-child').attr('x', -1e5).attr('y', -1e5).attr('width', 2e5).attr('height', 2e5).attr('fill', '#2b6880');
    gW.selectAll('path.c').data(topojson.feature(w, w.objects.countries).features.filter(f => f.id !== '780')).join('path').attr('d', path).attr('fill', '#6f7f30').attr('stroke', '#f3e6c8').attr('stroke-width', .6).attr('vector-effect', 'non-scaling-stroke');
    gW.selectAll('path.tt').data(t.features).join('path').attr('d', path).attr('fill', '#86983a').attr('stroke', '#ff9900').attr('stroke-width', 1.6).attr('vector-effect', 'non-scaling-stroke');
  } catch (e) { box.insertAdjacentHTML('beforeend', '<p style="position:absolute;inset:45% 0 auto;text-align:center;color:#fff">Map could not load.</p>'); }
  drawPins = () => { const show = cur.k > homeK * .45;
    gP.html(PLACES.map((p, i) => { const [x, y] = cur.apply(proj([p.lon, p.lat])), st = pst(p), c = st === 'done' ? '#ff9900' : st === 'next' ? '#fff' : '#8f8b74', r = show ? (i === sel ? 11 : 9) : 6;
      return `<g data-i="${i}" style="cursor:pointer">${st === 'next' && !RM ? `<circle class="pulse" cx="${x}" cy="${y}" r="8" fill="none" stroke="#fff" stroke-width="2"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${st === 'next' ? '#ff9900' : '#14170A'}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="22" fill="transparent"/>${show ? `<text x="${x + p.lx}" y="${y + p.ly}" text-anchor="${p.la}" font-family="Inter" font-weight="700" font-size="14" fill="#fbf4e2" style="paint-order:stroke;stroke:#14170A;stroke-width:4px">${esc(p.name)}</text>` : ''}</g>`; }).join(''));
    gP.selectAll('g[data-i]').on('click', function () { sel = +this.dataset.i; placeCard(); drawPins(); }); };
  zoom = d3.zoom().scaleExtent([.5, 2200]).filter(e => mapLive && !e.button).on('zoom', e => { cur = e.transform; gW.attr('transform', cur); drawPins(); });
  msvg.call(zoom); fitTo(TRI, .92, 0); placeCard();
  box.insertAdjacentHTML('beforeend', '<button class="maptap" id="mTap">Tap to explore the map</button>');
  $('mTap').onclick = () => setMapLive(true); msvg.on('click.live', () => { if (!mapLive) setMapLive(true); });
  $('mDone').onclick = () => setMapLive(false);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(x => { if (x.intersectionRatio < .35 && mapLive) setMapLive(false); }), { threshold: [.35] }).observe(box);
  $('mHome').onclick = () => fitTo(TRI, .92, 800); $('mWorld').onclick = () => fitTo({ type: 'Sphere' }, .95, 1000);
}

/* ---------- Welcome: the onboarding for new Roamers (and once for existing ones) ----------
   It runs in its own page (welcome.html) inside a full-screen frame, so its look and animations never clash with the app.
   The frame calls window.escOB for everything that touches accounts. */
let obFrame = null, obMember = false, obAfter = null, obTimer = null;
const obPicksSaved = () => ls.get('ob_picks', null);
function safeInsets() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(d); const s = getComputedStyle(d), r = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft]; d.remove(); return r; }
function openOB(member) {
  if (obFrame) return; obMember = !!member;
  const f = document.createElement('iframe'); f.className = 'obframe'; f.title = 'Welcome to Escapaid';
  f.src = 'welcome.html?v=6' + (member ? '&member=1' : ''); obFrame = f; document.body.appendChild(f);
  if (!obStageEl) { obStageEl = document.createElement('div'); obStageEl.className = 'obstage'; obStageEl.setAttribute('aria-hidden', 'true'); obStageEl.innerHTML = OB_STAGE; obRot = document.createElement('div'); obRot.className = 'obrot'; obRot.innerHTML = OB_ROT; }
  document.body.append(obStageEl, obRot); obFit(); addEventListener('resize', obFit); try { screen.orientation.addEventListener('change', obFit); } catch (e) {}
  bootHold = true; clearTimeout(obTimer);
  obTimer = setTimeout(() => { if (!obFrame || obFrame.dataset.ready) return; closeOB(); bootHold = false;   /* the welcome didn't load: fall back to the plain screens */
    if (!obMember) { setMode('up'); show('s-auth'); } else { bootFade(); if (obAfter) { const a = obAfter; obAfter = null; a(); } } }, 9000);
}
function closeOB() { if (obFrame) { obFrame.remove(); obFrame = null; } document.body.classList.remove('ob-on', 'ob-stage', 'ob-rot'); if (obStageEl) { obStageEl.remove(); obRot.remove(); }
  removeEventListener('resize', obFit); try { screen.orientation.removeEventListener('change', obFit); } catch (e) {} }
/* The welcome is a portrait story. On iPad, laptops and desktops it plays as a larger card on a full-width scene
   (the frame keeps a phone-shaped viewport and is scaled to fit). Phones turned sideways get a "turn upright" note;
   the rest of the app works in landscape. */
let obStageEl = null, obRot = null, obStaged = false, obLastW = 0;
const OB_STAGE = `<svg class="obs-hills" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice"><path d="M0 300 210 170 380 260 560 120 760 250 930 150 1110 270 1300 140 1460 230 1600 170V420H0Z" fill="#262C02" opacity=".55"/><path d="M0 360 160 270 330 330 520 230 700 320 880 250 1060 330 1240 240 1420 320 1600 260V420H0Z" fill="#1a1f05"/><path d="M0 360 160 270 330 330 520 230 700 320 880 250 1060 330 1240 240 1420 320 1600 260" fill="none" stroke="#F4FFAE" stroke-opacity=".22" stroke-width="2"/></svg><i class="obs-sun"></i>`;
const OB_ROT = `<div><svg class="obr-ph" viewBox="0 0 48 48" aria-hidden="true"><rect x="15" y="6" width="18" height="34" rx="4"/><path d="M22 35h4"/></svg><svg class="obr-mk" viewBox="23 17 1957 707" aria-hidden="true"><use href="#escMark"/></svg><b>Turn your phone upright</b><p>The welcome is made for portrait. Everything else in the app works either way.</p></div>`;
function obPhoneSideways() { if (!matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) > 540 || innerWidth <= innerHeight || Math.max(screen.width, screen.height) >= 1000) return false;
  let t = ''; try { t = screen.orientation.type || ''; } catch (e) {} if (t) return t.startsWith('landscape');   // the window alone can look sideways when a keyboard is up
  return typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : innerWidth > innerHeight; }
function obFit() { const f = obFrame; if (!f) return; const vw = innerWidth, vh = innerHeight, rot = obPhoneSideways();
  document.body.classList.toggle('ob-rot', rot);
  let typing = false; try { const a = f.contentDocument.activeElement; typing = !!a && /input|textarea/i.test(a.tagName); } catch (e) {}
  if (typing && vw === obLastW) return; obLastW = vw;   // Android shrinks the window for the keyboard: keep the card as it is while typing
  const stage = vw >= 600 && !rot;
  if (!stage) { if (obStaged) { obStaged = false; f.removeAttribute('style'); document.body.classList.remove('ob-stage'); obInsets(); } return; }
  const [t, , b] = safeInsets().map(parseFloat), mt = Math.max(20, t + 10), mb = Math.max(20, b + 10), avail = vh - mt - mb;
  const sc = Math.min(1.45, (vw - 40) / 430, Math.max(avail / 820, Math.min(1, avail / 700))), H = avail / sc;   // tall screens scale up; short windows keep at least a 700px-tall card (the iPhone SE size the welcome is built for)
  f.style.cssText = `width:430px;height:${H}px;left:50%;top:${mt + avail / 2}px;transform:translate(-50%,-50%) scale(${sc})`;
  document.body.classList.add('ob-stage'); if (!obStaged) { obStaged = true; obInsets(); } }
function obInsets() { try { const [t, r, b2, l] = obStaged ? ['0px', '0px', '0px', '0px'] : safeInsets(), d = obFrame.contentDocument.documentElement; d.style.setProperty('--sat', t); d.style.setProperty('--sar', r); d.style.setProperty('--sab', b2); d.style.setProperty('--sal', l); } catch (e) {} }
const obWin = () => obFrame && obFrame.contentWindow;
window.escOB = {
  member: () => obMember,
  /* is the Roambook open to everybody? A yes or no, for people with no account yet (book_open in the Roambook's database file) */
  book: async () => { try { const { data } = await sb.rpc('book_open'); return data === true; } catch (e) { return false; } },
  ready() { if (!obFrame) return; obFrame.dataset.ready = 1; clearTimeout(obTimer);
    obInsets();
    document.body.classList.add('ob-on'); onBootOut = () => { try { obWin().obStart(); } catch (e) {} };
    bootHold = false; if (!obMember) show('s-ob'); else bootFade();
    if ($('boot').hidden) { const f = onBootOut; onBootOut = null; f && f(); } },
  async create(email, password, picks) {
    ls.set('ob_picks', picks);
    try { const r = await sb.auth.signUp({ email, password, options: { emailRedirectTo: HOME(), data: { ob_interests: picks.interests, ob_pace: picks.pace, ...(picks.rb ? { ob_rb: 1 } : {}) } } });
      if (r.error) return { error: friendly(r.error) };
      return { state: r.data.session ? 'in' : 'confirm' };
    } catch (e) { return { error: friendly(e) }; } },
  async signIn(email, password) {
    try { const r = await sb.auth.signInWithPassword({ email, password });
      if (r.error) { if (/not confirmed/i.test(r.error.message)) return { state: 'confirm' }; return { error: friendly(r.error) }; }
      return { state: 'in' };
    } catch (e) { return { error: friendly(e) }; } },
  async resend(email) { const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: HOME() } }); return error ? { error: friendly(error) } : { ok: 1 }; },
  async forgot(email) { if (!/^\S+@\S+\.\S+$/.test(email || '')) return { error: 'Type your email above first.' };
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: HOME() });
    return error ? { error: friendly(error) } : { msg: 'If that email has an account, a reset link is on its way.' }; },
  async enter(picks) { ls.set('ob_picks', picks); if (user) { if (picks.rb && !(user.user_metadata || {}).ob_rb) { ls.set('wn_rbk_' + user.id, 1); sb.auth.updateUser({ data: { ob_rb: 1 } }).catch(() => {}); } ls.set('ob_done_' + user.id, 1); await saveProfileExtras({ interests: picks.interests, pace: picks.pace, onboarded_at: new Date().toISOString() }); } },
  land() {   /* the welcome has folded away: load screen, then into the app */
    bootAgain(obMember ? 700 : 1100);
    setTimeout(async () => { closeOB();
      if (obMember) { bootPending = true; bootFade(); arrive(); setTimeout(() => toast('You\'re all set, Roamer. Welcome in.'), 1100); if (obAfter) { const a = obAfter; obAfter = null; setTimeout(a, 3600); } return; }
      try { await boot(); } catch (e) { show('s-auth'); $('authErr').textContent = friendly(e); } arrive(); }, 480); }
};
/* the app eases in under the fading load screen */
function arrive() { const m = $('s-main'); m.classList.remove('arrive'); void m.offsetWidth; m.classList.add('arrive'); setTimeout(() => m.classList.remove('arrive'), 1400); }
/* write onboarding picks to the profile; quietly skip any field the database doesn't have yet */
async function saveProfileExtras(extra) {
  if (!user) return; let e = { ...extra };
  for (let n = 0; n < 4 && Object.keys(e).length; n++) {
    const { error } = await sb.from('profiles').update(e).eq('id', user.id); if (!error) { Object.assign(profile || {}, e); return; }
    const m = /'(\w+)' column|column "?(\w+)"?/.exec(error.message || ''); const c = m && (m[1] || m[2]); if (!c || !(c in e)) return; delete e[c]; }
}
const needsOB = p => !RM_SKIP_OB && !p.onboarded_at && !ls.get('ob_done_' + user.id, 0);
const RM_SKIP_OB = /[?&]noob\b/.test(location.search);

/* ---------- boot ---------- */
/* A saved copy of the last visit, kept on this phone only and cleared on sign out. The app opens from it straight away,
   then quietly checks for changes, so a weak signal never means a blank screen or being asked to sign in again. */
const SNAP = 'snap1_', isNet = e => !!e && (navigator.onLine === false || /failed to fetch|networkerror|load failed|network|timed? ?out|aborted/i.test((e.message || '') + ' ' + (e.details || '') + ' ' + (e.name || '')));
const storedUid = () => { try { const t = JSON.parse(localStorage.getItem(sb.auth.storageKey) || 'null'); return t && t.user ? t.user : null; } catch (e) { return null; } };
const snapNow = () => ({ v: 1, profile, st: { onTeam, isStaff, staffRole, staffTitle }, mine, inst: window.__inst || [], packs, stamps, credits, events: calEvents, list: calList, saves, ctl, hof: { id: hof.id || null, loaded: !!hof.loaded, noTable: !!hof.noTable, status: hof.status, type: hof.type } });
const saveSnap = () => { if (user && profile && !leaving) store.set(SNAP + user.id, snapNow()); };
const clearSnaps = () => { try { Object.keys(localStorage).filter(k => k.startsWith('snap1_')).forEach(k => localStorage.removeItem(k)); } catch (e) {} };
function useSnap(n) { profile = n.profile; ({ onTeam, isStaff, staffRole, staffTitle } = n.st); mine = n.mine || {}; window.__inst = n.inst || []; packs = n.packs || []; stamps = n.stamps || []; credits = n.credits || 0; calEvents = n.events || []; calList = n.list || []; saves = n.saves || {}; if (n.ctl) ctl = n.ctl; Object.assign(hof, n.hof || {});
  const c = store.get('designs_v1'); if (c && c.length === 60) designs = c; }
function staffTab() { if (isStaff && !document.querySelector('[data-v=staff]')) { const b = document.createElement('button'); b.dataset.v = 'staff'; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3"/><path d="M8 12h8"/></svg>Staff'; $('tabbar').appendChild(b); $('tabbar').classList.add('six'); }
  if (!isStaff) { const b = document.querySelector('[data-v=staff]'); if (b) { b.remove(); $('tabbar').classList.remove('six'); if (view === 'staff') setView('roam'); } } }
/* redraw without interrupting someone who is typing or has something open */
function calmRender(n = 0) { const a = document.activeElement; if (n < 40 && a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('s-main').contains(a)) return setTimeout(() => calmRender(n + 1), 3000); renderAll(); }
function offline(on) { let b = $('offbar'); if (!on) { if (b) b.remove(); return; } if (b || !profile) return; b = document.createElement('div'); b.id = 'offbar'; b.setAttribute('role', 'status'); b.textContent = 'No connection. Showing your last saved view.'; document.body.appendChild(b); }
function bootOffline() { const b = $('boot'); if (b.querySelector('.boot-off')) return; const d = document.createElement('div'); d.className = 'boot-off'; d.innerHTML = '<b>No connection</b><p>Check your internet, then try again. You\'re still signed in.</p><button class="btn go" type="button">Try again</button>'; b.appendChild(d); d.querySelector('button').onclick = () => location.reload(); addEventListener('online', () => location.reload(), { once: true }); }
let catching = false, goLater = '';
addEventListener('offline', () => offline(true));
addEventListener('online', async () => { if (!profile || catching) return; catching = true; try { await loadLive(); offline(false); } catch (e) {} catching = false; });
/* everything the home screens need, asked for at the same time */
async function loadLive() {
  const was = JSON.stringify(snapNow());
  const [pr, st0, ev] = await Promise.all([
    sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    sb.from('staff').select('role,title').eq('user_id', user.id).maybeSingle(),
    sb.from('events').select('*').order('date'),
    loadDesigns(), loadMine(), loadListings(), loadHofLink().catch(() => {}), loadBlocks().catch(() => {}), loadSaves().catch(() => {}), loadControls().catch(() => {})]);
  await loadCrewGo().catch(() => {});
  if (pr.error) throw pr.error;
  let st = st0; if (st.error) st = await sb.from('staff').select('role').eq('user_id', user.id).maybeSingle();
  if (!pr.data) return { none: true };
  profile = pr.data;
  if (!st.error) { onTeam = !!st.data; isStaff = onTeam && st.data.role !== 'team'; staffRole = st.data ? st.data.role : ''; staffTitle = st.data ? st.data.title || '' : ''; }
  if (!ev.error) calEvents = (ev.data || []).filter(e => e.published !== false);
  staffTab(); saveSnap();
  return { changed: JSON.stringify(snapNow()) !== was };
}
const goParam = () => { const q = location.search; if (/[?&]go=/.test(q)) return q; const g = ls.get('go_after', null); return g && Date.now() - g.t < 3 * 864e5 ? g.q : ''; };
async function boot() {
  const su = storedUid(), snap = su && store.get(SNAP + su.id), fast = !!(snap && snap.v === 1 && snap.profile && snap.profile.id === su.id && (snap.profile.onboarded_at || RM_SKIP_OB || ls.get('ob_done_' + su.id, 0)));
  try { if (fast) localStorage.setItem('openday', ttToday()); } catch (e) {}
  if (fast) { user = su; useSnap(snap); applyTheme(getTheme() !== 'system' ? getTheme() : profile.theme); staffTab(); show('s-main'); renderAll(); setView(view); if (navigator.onLine === false) offline(true); }
  let res, serr = null; try { const r = await sb.auth.getSession(); res = r.data; serr = r.error; } catch (e) { serr = e; }
  const session = res && res.session;
  if (!session) {
    if (serr && isNet(serr) && su) { if (fast) offline(true); else bootOffline(); return; }
    clearSnaps(); if (fast) { location.reload(); return; }
    if (/[?&]go=/.test(location.search)) ls.set('go_after', { q: location.search, t: Date.now() });   // keep the place a shared link points to until they're in
    if (RM_SKIP_OB) { setMode('up'); return show('s-auth'); } openOB(false); return; }
  user = session.user;
  let r; try { r = await loadLive(); } catch (e) {
    if (isNet(e)) { if (fast) offline(true); else bootOffline(); return; }
    if (fast) return; show('s-auth'); $('authErr').textContent = friendly(e); return; }
  if (r.none) { clearSnaps(); return show('s-onboard'); }
  offline(false); const p = profile; applyTheme(getTheme() !== 'system' ? getTheme() : p.theme);
  const ob = needsOB(p); if (ob) openOB(true);
  if (!fast) { show('s-main'); renderAll(); setView(view); } else if (r.changed) calmRender(); const gq = goParam(); ls.set('go_after', null); if (needsOB(p)) goLater = gq; else handleGo(gq);
  liveAt = Date.now(); loadAnn(); setTimeout(() => takePicks().catch(() => {}), 1500); checkBookingDots(); checkStaffDots(); loadRoutine(); loadBadges().then(loadRewards, loadRewards); loadSocial();
  /* pop-ups (birthday, what's new, setup, tour) wait until the welcome is finished */
  const after = () => { if (goLater) { const g = goLater; goLater = ''; setTimeout(() => handleGo(g), 600); return; } setTimeout(() => checkBirthday(), 1500); setTimeout(nudgeNotif, 9000); setTimeout(() => checkWhatsNew(), 2400); setTimeout(() => checkSetup(), 3200);
    if (!ls.get('tour1_' + user.id, 0) && !(user.user_metadata || {}).tour1) setTimeout(() => { if (!document.querySelector('.full, .sheet:not([hidden]), #tour')) openTour(); }, 900); };
  const bo = ls.get('bk_open', null);
  if (bo && Date.now() - bo.t < 27e5 && !obFrame) { ls.set('bk_open', null); setTimeout(() => openBooking(bo.event), 300); }
  else if (obFrame) obAfter = after; else after();
}
let leaving = false;   /* set when the person taps Sign out */
/* Sign out for sure: end the session on the server if we can, but always clear it on this device, then open a clean address.
   Before, if the server call failed (a blocked or dropped request, as seen on Firefox), the saved session stayed and the reload signed them straight back in. */
async function signOutNow() { if (leaving) return; leaving = true; clearSnaps(); if (window.caches) caches.delete('escapaid-post-1').catch(() => {}); if (user) try { localStorage.removeItem('home_' + user.id); } catch (e) {}
  document.querySelectorAll('#signOut,#obOut').forEach(b => { b.disabled = true; b.textContent = 'Signing out…'; });
  try { await Promise.race([sb.auth.signOut(), new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
  try { await Promise.race([sb.auth.signOut({ scope: 'local' }), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}   // a stuck server call can hold the lock: don't wait forever, the lines below clear it anyway
  try { Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
  try { Object.keys(sessionStorage).filter(k => /^sb-/.test(k)).forEach(k => sessionStorage.removeItem(k)); } catch (e) {}
  location.replace(location.origin + location.pathname); }
sb.auth.onAuthStateChange(ev => {
  /* Only reload for a real sign-out. A token refresh that hiccups (phone waking up, weak signal) can briefly report
     SIGNED_OUT; check again before throwing the person out of what they were doing. */
  if (ev === 'SIGNED_IN' && obFrame && !obMember && !user) { try { obWin().obLanding(); } catch (e) {} }
  if (ev === 'SIGNED_OUT') { if (leaving) return; setTimeout(async () => { const { data: { session } } = await sb.auth.getSession(); if (!session && user && navigator.onLine !== false) { clearSnaps(); location.reload(); } }, 2500); } if (ev === 'PASSWORD_RECOVERY') setTimeout(() => passwordSheet(true), 600); });
/* Coming back to the app: quietly fetch fresh data only after a real break (45s+ away), at most once a minute,
   and only redraw if something actually changed. The old version redrew everything on every window focus, which
   felt like the app reloading (lists rebuilt, animations replayed, open views reset). */
let awayAt = 0, lastSoft = 0;
const dataSig = () => JSON.stringify([mine, packs.map(p => [p.id, p.opened_at]), stamps.map(s => s.event_id), credits]);
async function softRefresh() {
  if (!(user && profile) || $('s-main').hidden || !$('packov').hidden || document.querySelector('.full, .sheet:not([hidden])')) return;
  if (Date.now() - lastSoft < 60000) return; lastSoft = Date.now();
  const before = dataSig(); try { await loadMine(); } catch (e) { return; } liveAt = Date.now(); if (dataSig() !== before) { saveSnap(); renderAll(); } loadRewards(); loadRoutine(); if (window.EscSocial) EscSocial.count(); else loadSocial();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) awayAt = Date.now(); else if (awayAt && Date.now() - awayAt > 45000) softRefresh(); });
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.go) handleGo(e.data.go.slice(e.data.go.indexOf('?'))); }); }
/* Pending team member whose HOF card has gone ACTIVE: the server upgrades their app access (Scanner or Admin) */
async function teamSync() {
  if (staffRole !== 'team' || hof.status !== 'ACTIVE') return;
  try { const { data: { session } } = await sb.auth.getSession(); if (!session) return;
    const r = await fetch(PUSH_FN, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ action: 'team_sync' }) });
    const d = await r.json(); if (d && d.upgraded) { toast('Welcome to the team. Your staff tools are on.'); setTimeout(() => location.reload(), 1800); } } catch (e) {}
}
/* ---------- HOF team: what's left before the card goes active ---------- */
let team2 = null;
async function loadTeam2() {
  if (!hof.id || hof.status !== 'PENDING') { team2 = null; attnSet('hof', false); return null; }
  try { team2 = await hofCall('teamStatus', { id: hof.id }); } catch (e) { team2 = null; }
  attnSet('hof', !!(team2 && /VOLUNTEER|EXEC/.test(team2.type) && !team2.topSent)); return team2;
}
const niceDate = ymd => { try { return new Date(ymd + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return ymd; } };
function drawTeam() {
  const el = $('hofTeam'); if (!el || !team2 || !/VOLUNTEER|EXEC/.test(team2.type)) return;
  const t = team2, step = t.topPaid ? 3 : t.topSent ? 3 : 2, exec = t.type === 'EXEC';
  const due = t.deadline ? 'by ' + niceDate(t.deadline) : exec ? 'as soon as you can' : 'within 2 months of joining';
  el.innerHTML = `<div class="hof-team"><small>HOF TEAM · STEP ${step} OF 3</small><h3>Finish joining the team</h3>
    <ol class="hof-steps"><li class="done"><b>Signed up</b><span>Your ${exec ? 'exec' : 'volunteer'} sign-up is in.</span></li>
    <li class="${t.topSent ? 'done' : 'now'}"><b>Order your staff top</b><span>${t.topSent ? 'Order received. Thank you.' : `Order and pay ${due}. This is what makes your place official.`}</span>
      ${t.topSent ? '' : `<a class="hof-pill" id="hofTop" href="${esc(t.topUrl || FORMS.tops.url)}" target="_blank" rel="noopener">ORDER MY STAFF TOP</a>`}</li>
    <li class="${t.topPaid ? 'done' : t.topSent ? 'now' : ''}"><b>Payment confirmed</b><span>${t.topSent ? 'Njanu checks your payment. Your card goes active by itself after that, and you\'ll get a welcome message.' : 'Once your payment is confirmed, your card goes active by itself.'}</span></li></ol></div>`;
  if ($('hofTop')) { focusOnce($('hofTop'), 'top_' + hof.id); $('hofTop').addEventListener('click', () => setTimeout(() => loadTeam2().then(drawTeam), 60000)); }
}

/* ---------- Attention: dots on sections that need a look, and one gentle focus pulse ---------- */
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
/* HOW TO USE (keep every new feature on these, so the app grows as one):
   - Dot on a tab/button: add a line to ATTN below, then call attnSet('key', true/false) when the state changes.
     Several keys can share a tab; the tab shows a dot if any of them is on. Clear it when the person opens that place.
   - One-time highlight on a button you want tapped: focusOnce(element, 'unique-key'). Use at most one per screen.
   - Strip message: staff post it in Staff > Updates, or push an auto item inside loadAnn().
   - Guide step: add an entry in tourSteps() (v = tab name, or sel = CSS selector). The counter updates itself.
   - Colours: Escapaid uses mango, HOF uses red on black; body.hofmode switches the CSS for all of these. */
const ATTN = {
  bk: { tab: 'me', el: '#meBk', cls: 'has-dot' },       // a booking changed since they last looked
  hof: { tab: 'hof' },                                   // a HOF team step is waiting on them
  staff: { tab: 'staff', el: '#stDot_todo' },        // Registry has things to check
  routine: { tab: 'staff' },                          // a routine task of theirs is due today or missed
  social: { tab: 'me' },                              // somebody followed, high-fived or wished them (Activity)
  setup: { tab: 'me', el: '#meSetupCard', cls: 'has-dot' } // profile setup not finished (snoozed with Later)
};
const attn = {};
function attnSet(k, on) {
  attn[k] = !!on; const cfg = ATTN[k]; if (!cfg) return;
  const b = document.querySelector(`.tabbar [data-v="${cfg.tab}"]`);
  if (b) { let d = b.querySelector('.attn'); if (!d) { d = document.createElement('i'); d.className = 'dot attn'; b.appendChild(d); }
    d.hidden = !Object.keys(ATTN).some(x => ATTN[x].tab === cfg.tab && attn[x]); }
  const el = cfg.el && document.querySelector(cfg.el);
  if (el) { if (cfg.cls) el.classList.toggle(cfg.cls, !!on); else el.hidden = !on; }
}
function focusOnce(el, key) {
  if (!el || ls.get('focus_' + key, 0)) return;
  el.classList.add('pulse-focus');
  const done = () => { ls.set('focus_' + key, 1); el.classList.remove('pulse-focus'); };
  el.addEventListener('pointerdown', done, { once: true }); el.addEventListener('keydown', done, { once: true });
}
async function checkBookingDots() {
  const { data, error } = await sb.from('event_bookings').select('ref,status'); if (error || !data) return;
  const k = 'bkseen_' + user.id, seen = ls.get(k, null);
  if (!seen) { ls.set(k, Object.fromEntries(data.map(b => [b.ref, b.status]))); return; }
  attnSet('bk', data.some(b => seen[b.ref] ? seen[b.ref] !== b.status : b.status !== 'submitted'));
}
async function markBookingsSeen() { const { data } = await sb.from('event_bookings').select('ref,status'); if (data) ls.set('bkseen_' + user.id, Object.fromEntries(data.map(b => [b.ref, b.status]))); attnSet('bk', false); }
async function checkStaffDots() {
  if (!['founder', 'admin'].includes(staffRole)) return;
  let n = 0;
  const { data } = await sb.rpc('staff_bookings', { p_event: null }); if (Array.isArray(data)) n += data.filter(b => b.status === 'submitted').length;
  try { reg.data = await regCall('regOverview'); reg.fresh = true; n += reg.data.pending.length + reg.data.dues.length + reg.data.tops.length + reg.data.alerts.length; } catch (e) {}
  if ('proofs' in ctl) { const { data: ms } = await sb.rpc('staff_proofs'); if (ms && ms.waiting) n += ms.waiting.length; }
  try { n += (await calSelf()).n; } catch (e) {}
  attnSet('staff', n > 0);
}

/* ---------- Announcement strip: deadlines and updates, rotating, closable for this visit ---------- */
let annAll = [], annI = 0, annT = null;
async function loadAnn() {
  const { data } = await sb.from('announcements').select('*').order('sort').order('created_at', { ascending: false });
  const now = Date.now();
  annAll = (data || []).filter(a => a.active && (!a.starts_at || Date.parse(a.starts_at) <= now) && (!a.ends_at || Date.parse(a.ends_at) > now));
  calEvents.filter(e => e.closes_at && Date.parse(e.closes_at) > now && Date.parse(e.closes_at) - now < 7 * 864e5).forEach(e => {
    const d = new Date(e.closes_at), when = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '').toLowerCase();
    annAll.push({ id: 'ev' + e.id, body: `Bookings for ${evTitle(e)} close ${when}`, link: '?go=book&ev=' + e.id, brand: 'esc' }); });
  const wd = (new Date(ttToday() + 'T12:00:00').getDay() + 6) % 7, wk = wd >= 3 && ctl.weekend_panel && window.EscWeekend ? EscWeekend.split(wkItems(), ttToday()).now.filter(i => !i.off) : [];   // Thursday to Sunday
  if (wk.length) annAll.push({ id: 'wknd', body: `This weekend: ${EscWeekend.title(wk[0])}${wk.length > 1 ? ` and ${wk.length - 1} more` : ''}`, link: '?go=cal', brand: 'esc' });
  renderAnn();
}
function renderAnn() {
  const el = $('ann'); if (!el) return; clearInterval(annT);
  let off = false; try { off = sessionStorage.getItem('annx') === '1'; } catch (e) {}
  const hofv = view === 'hof', list = annAll.filter(a => a.brand === 'both' || a.brand === (hofv ? 'hof' : 'esc'));
  if (off || !list.length) { el.hidden = true; return; }
  el.hidden = false; annI = annI % list.length;
  el.innerHTML = `<i class="ann-dot"></i><div class="ann-vp">${list.map((a, i) => `<button class="ann-it ${i === annI ? 'on' : ''}" data-i="${i}">${esc(a.body)}${a.link ? ' <u>›</u>' : ''}</button>`).join('')}</div>${list.length > 1 ? `<span class="ann-n">${annI + 1}/${list.length}</span>` : ''}<button class="ann-x" aria-label="Hide updates">×</button>`;
  el.querySelectorAll('.ann-it').forEach(b => b.onclick = () => { const a = list[+b.dataset.i]; if (!a.link) return; if (/^\?go=/.test(a.link)) handleGo(a.link); else if (/^https:\/\//i.test(a.link)) window.open(a.link, '_blank', 'noopener'); });
  el.querySelector('.ann-x').onclick = () => { try { sessionStorage.setItem('annx', '1'); } catch (e) {} el.hidden = true; clearInterval(annT); };
  if (list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) annT = setInterval(() => {
    const its = el.querySelectorAll('.ann-it'); if (!its.length) return; its[annI].classList.remove('on'); its[annI].classList.add('out');
    const was = its[annI]; setTimeout(() => was.classList.remove('out'), 500);
    annI = (annI + 1) % its.length; its[annI].classList.add('on'); const n = el.querySelector('.ann-n'); if (n) n.textContent = (annI + 1) + '/' + its.length; }, 5200);
}
async function renderNews(el) {
  el.innerHTML = escLoad();
  const { data, error } = await sb.from('announcements').select('*').order('sort').order('created_at', { ascending: false });
  if (error) { el.innerHTML = `<div class="panel"><p style="margin:0">${/announcements/.test(error.message) ? 'Run patch-9.sql in Supabase to turn this on.' : esc(error.message)}</p></div>`; return; }
  const PL = [['', 'Nothing (just the message)'], ['?go=book', 'Book a hike'], ['?go=bookings', 'My bookings'], ['?go=packs', 'Packs'], ['?go=hof', 'HOF'], ['?go=cal', 'Calendar'], ['web', 'A web link…']];
  const live = a => a.active && (!a.ends_at || Date.parse(a.ends_at) > Date.now());
  el.innerHTML = `<div class="panel"><h3 style="margin-top:0">Post news</h3><p class="muted" style="margin:4px 0 0">Shows in the thin strip at the top for everyone. Keep it short: deadlines, changes, reminders.</p>
    <label class="f" for="nwB">Message</label><input id="nwB" maxlength="140" placeholder="e.g. Staff tops are due Tue 15 Dec"><div class="hint" id="nwC">0 / 140</div>
    <label class="f" for="nwW">Show in</label><select id="nwW"><option value="esc">Escapaid</option><option value="hof">HOF</option><option value="both">Both</option></select>
    <label class="f" for="nwL">Tapping it opens</label><select id="nwL">${PL.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><input id="nwU" type="url" placeholder="https://" hidden style="margin-top:8px">
    <label class="f" for="nwE">Hide it after (optional)</label><input id="nwE" type="date">
    <div class="err" id="nwErr"></div><button class="btn go" id="nwGo" style="width:100%;margin-top:10px">Post news</button></div>
    <h3>Posted</h3>${(data || []).length ? data.map(a => `<div class="panel reg-card"><div class="row sp"><b style="flex:1">${esc(a.body)}</b><span class="chip ${live(a) ? 'active' : 'inactive'}">${live(a) ? 'LIVE' : 'OFF'}</span></div>
      <div class="muted">${{ esc: 'Escapaid', hof: 'HOF', both: 'Escapaid and HOF' }[a.brand]}${a.ends_at ? ' · until ' + new Date(a.ends_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}${a.link ? ' · opens ' + esc((PL.find(x => x[0] === a.link) || [0, a.link])[1]) : ''}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-nt="${a.id}" data-on="${a.active ? 0 : 1}">${a.active ? 'Turn off' : 'Turn on'}</button><button class="btn sm" data-nd="${a.id}">Delete</button></div></div>`).join('') : '<div class="panel"><p class="muted" style="margin:0">No updates yet. Booking deadlines show by themselves in the week before they close.</p></div>'}`;
  $('nwB').oninput = () => $('nwC').textContent = $('nwB').value.length + ' / 140';
  $('nwL').onchange = () => $('nwU').hidden = $('nwL').value !== 'web';
  $('nwGo').onclick = async () => { const body = $('nwB').value.trim(), L = $('nwL').value, link = L === 'web' ? $('nwU').value.trim() : L;
    if (body.length < 3) return $('nwErr').textContent = 'Write the message first.'; if (L === 'web' && !/^https:\/\//.test(link)) return $('nwErr').textContent = 'Web links start with https://';
    $('nwGo').disabled = true; const e = $('nwE').value;
    const { error } = await sb.from('announcements').insert({ body, link: link || null, brand: $('nwW').value, ends_at: e ? new Date(e + 'T23:59:00-04:00').toISOString() : null, created_by: user.id });
    if (error) { $('nwErr').textContent = friendly(error); $('nwGo').disabled = false; return; }
    toast('News posted'); try { sessionStorage.removeItem('annx'); } catch (x) {} loadAnn(); renderNews(el); };
  el.querySelectorAll('[data-nt]').forEach(b => b.onclick = async () => { await sb.from('announcements').update({ active: b.dataset.on === '1' }).eq('id', b.dataset.nt); loadAnn(); renderNews(el); });
  el.querySelectorAll('[data-nd]').forEach(b => twoTap(b, 'Tap again to delete', async () => { await sb.from('announcements').delete().eq('id', b.dataset.nd); loadAnn(); renderNews(el); }));
}

/* ---------- Navigation guide: a short tour with a counter, skippable, reopened from the compass ---------- */
function tourSteps() {
  const s = [
    { t: 'Welcome to Escapaid', d: 'A quick look at where everything lives. It takes under a minute.' },
    { v: 'roam', t: 'Roam', d: 'Book a hike, fill your Trail Card, open packs and collect Wild Cards. ' + (bookOpen() ? 'Your map and your Roambook are here too. Press and hold the map to mark where you\'ve been, then give it a page.' : 'Your own map is here too. Press and hold it to mark where you\'ve been.') },
    { v: 'cal', t: 'Calendar', d: 'What\'s on around T&T, what it costs and when sign-up ends. Can\'t decide? Spin the compass. Escapaid trips are booked here too.' },
    { v: 'social', t: 'Socials', d: 'Find Roamers, see what your Crew has been up to and high-five them. The leaderboard and the community chat are here too.' },
    { v: 'hof', t: 'HOF', d: 'Heart of Fire is the performance and training side of Escapaid: one club, with clubs inside it. HOF Run Club is first, with cycling, aquatics and more coming soon. Join here, or link your card if you\'re already in.' },
    { v: 'me', t: 'Me', d: 'Your Pass for check-in, Activity (who followed or high-fived you), your wallet, bookings and profile.' }];
  if (isStaff) s.push({ v: 'staff', t: 'Staff', d: ['founder', 'admin'].includes(staffRole) ? 'Start with To do. Everything waiting on you is there, one thing at a time.' : 'Check people in at events and see the team forms.' });
  s.push({ v: 'me', t: 'Need this again?', d: 'Open Me, then App guide, whenever you want this tour. News and deadlines show in the strip at the top.' });
  return s;
}
function openTour(fromSkip) {
  closeTour(); const steps = tourSteps(); let i = fromSkip ? steps.length - 1 : 0;
  const ov = document.createElement('div'); ov.className = 'tour'; ov.id = 'tour'; document.body.appendChild(ov);
  const draw = () => {
    document.querySelectorAll('.tour-hl').forEach(x => x.classList.remove('tour-hl'));
    const st = steps[i], tgt = st.v ? document.querySelector(`.tabbar [data-v="${st.v}"]`) : st.sel ? document.querySelector(st.sel) : null;
    if (tgt) tgt.classList.add('tour-hl');
    const last = i === steps.length - 1, skipped = fromSkip && last;
    ov.innerHTML = `<div class="tour-card ${st.sel ? 'up' : tgt ? '' : 'mid'}" role="dialog" aria-modal="true" aria-label="Navigation guide">
      <div class="tour-top"><span class="tour-n">${skipped ? 'GUIDE' : (i + 1) + ' / ' + steps.length}</span>${last ? '' : '<button class="tour-skip">Skip</button>'}</div>
      <div class="tour-bar"><i style="width:${(i + 1) / steps.length * 100}%"></i></div>
      <h3>${skipped ? 'No problem' : st.t}</h3><p>${skipped ? 'You can open it any time from Me, then App guide.' : st.d}</p>
      <div class="tour-row">${i && !skipped ? '<button class="btn sm tour-back">Back</button>' : '<span></span>'}<button class="btn go tour-next">${last ? 'Got it' : i ? 'Next' : 'Show me'}</button></div></div>`;
    if (st.sel) { const tp = document.querySelector('.top'); if (tp) ov.querySelector('.tour-card').style.top = (tp.getBoundingClientRect().bottom + 12) + 'px'; }
    ov.querySelector('.tour-next').onclick = () => { if (last) return finish(); i++; draw(); };
    if (ov.querySelector('.tour-back')) ov.querySelector('.tour-back').onclick = () => { i--; draw(); };
    if (ov.querySelector('.tour-skip')) ov.querySelector('.tour-skip').onclick = () => { ls.set('tour1_' + user.id, 1); if (!(user.user_metadata || {}).tour1) sb.auth.updateUser({ data: { tour1: true } }).catch(() => {}); fromSkip = true; i = steps.length - 1; draw(); };
    ov.querySelector('.tour-next').focus();
  };
  const finish = () => { ls.set('tour1_' + user.id, 1); if (!(user.user_metadata || {}).tour1) sb.auth.updateUser({ data: { tour1: true } }).catch(() => {}); closeTour(); };
  draw();
}
function closeTour() { const t = $('tour'); if (t) { t.remove(); setTimeout(celebrateBadges, 400); } document.querySelectorAll('.tour-hl').forEach(x => x.classList.remove('tour-hl')); }

/* ---------- download the app (install to home screen) ---------- */
let deferredInstall = null;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installed() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (profile) renderAll(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; toast('Escapaid is installed'); if (profile) renderAll(); });
async function installApp() {
  if (deferredInstall) { deferredInstall.prompt(); const r = await deferredInstall.userChoice; deferredInstall = null; if (r.outcome === 'accepted') closeSheet(); else installSheet(); return; }
  installSheet();
}
function installSheet(afterSignup) {
  const ua = navigator.userAgent, mobile = /android|mobi/i.test(ua), macSafari = !isIOS && /macintosh/i.test(ua) && /safari/i.test(ua) && !/chrome|crios|edg|firefox/i.test(ua);
  const steps = isIOS
    ? '<ol class="facts"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with the arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>'
    : macSafari ? '<ol class="facts"><li>Open this page in <b>Safari</b>.</li><li>In the menu bar, choose <b>File</b>, then <b>Add to Dock</b>.</li><li>Click <b>Add</b>.</li></ol>'
    : mobile ? '<ol class="facts"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu at the top right.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>'
    : '<ol class="facts"><li>Open this page in <b>Chrome</b> or <b>Edge</b>.</li><li>Click the <b>install</b> icon at the right end of the address bar (or the <b>⋮</b> menu, then <b>Install</b>).</li><li>Click <b>Install</b>.</li></ol>';
  openSheet(`<div style="text-align:center"><svg viewBox="23 17 1957 707" style="width:120px;color:var(--ink)" aria-hidden="true"><use href="#escMark"/></svg></div>
    <h2>${afterSignup ? 'You’re in. Get the app.' : 'Get the Escapaid app'}</h2>
    <p class="muted">Keep your Pass, Trail Card and Wild Cards one tap away. It opens full screen, loads faster and works with a weak signal on the trail.</p>
    ${deferredInstall ? '<button class="btn go wide" id="instGo">Download the app</button>' : steps}
    <button class="link" id="instLater">Maybe later</button>`);
  if ($('instGo')) $('instGo').onclick = installApp;
  $('instLater').onclick = closeSheet;
}
function installBanner() {
  if (installed()) return '';
  return `<div class="inst2"><div class="i2-top"><img class="i2-ic" src="icons/icon-180.png" alt="Escapaid app icon" width="60" height="60"><div class="i2-tx"><h3>Get the Escapaid app</h3><p>Keep it right on your home screen so everything Escapaid is one tap away.</p></div></div><button class="i2-btn" data-install><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>Download the app</button></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-install]')) installApp(); });
boot().catch(err => { show('s-auth'); $('authErr').textContent = friendly(err); });
})();
