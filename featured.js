/* Featured events: the place at the top of the calendar and of escapaid.app/weekend. Moves by itself until somebody touches it, then it's theirs.
   Loaded only while the founder's switch is on (Staff, Events, Featured). The same file draws both pages and the staff preview. Names start with ft-.
   strip(items, opt) gives the markup, run(section, opt) makes it work. An item: { fid, pl: 'head' | 'feat', kind: 'paid' | 'trial' | 'pick', k: 'out' | 'esc', id, title, date, starts, place, area, closes, link, line, why, photo }
   opt: { photo(item) -> address, scene(item) -> drawing for when there's no photo, saved: {id: 1}, place(item), open, register, save, seen } */
window.EscFeatured = (() => {
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EACH = 6500, LABEL = { paid: 'Paid promotion', trial: 'Free trial', pick: 'Our pick' };
const say = x => x.kind === 'pick' ? '<b>Our pick</b>' : `<b>Featured</b>&ensp;${LABEL[x.kind] || LABEL.paid}`;
const day = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), known = s => s && !/^\s*(tba|tbc|to be)/i.test(s) ? s : '';
/* Headline is always first. The rest move up one each time the calendar is opened, so everybody who has the same place gets the same chance */
function turn(items) { const h = items.filter(x => x.pl === 'head'), r = items.filter(x => x.pl !== 'head'); let n = 0; try { n = (+localStorage.getItem('esc_ft') || 0) + 1; localStorage.setItem('esc_ft', n); } catch (e) { n = Math.floor(Math.random() * 60); } return [...h, ...r.map((_, i) => r[(i + n) % r.length])]; }
const pic = (x, opt) => x.photo && opt.photo ? `<img src="${esc(opt.photo(x))}" alt="" decoding="async" draggable="false" style="object-position:${+x.photo.x || 50}% ${+x.photo.y || 40}%">` : opt.scene ? opt.scene(x) : '';
/* the same poster every event has: the picture, the date, the name. What makes it Featured is the lime frame, the label and the light that passes over it */
const MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 4h11v16L12 15.800 6.500 20z"/></svg>', keep = (on, t, wide) => wide ? `<button class="ft-go" data-ft-save aria-pressed="${on}">${on ? 'Saved' : 'Save it'}</button>` : `<button class="ft-s" data-ft-save aria-pressed="${on}" aria-label="${on ? 'Saved' : 'Save'} ${esc(t)}">${MARK}</button>`;
const card = (x, i, n, opt) => { const d = new Date(x.date + 'T12:00:00'), at = opt.place && opt.place(x), on = !!(opt.saved || {})[x.id], z = x.title.length; return `<article class="ft-c${x.pl === 'head' ? ' ft-hl' : ''}${z > 34 ? ' xs' : z > 22 ? ' sm' : ''}" data-ft="${esc(x.fid)}" aria-label="${n > 1 ? `${i + 1} of ${n}: ` : ''}${esc(x.title)}, ${esc(day(x.date))}"><div class="ft-pic">${pic(x, opt)}</div><i class="ft-dk"></i><button class="ft-o" data-ft-open aria-label="Open ${esc(x.title)}"></button>
  <span class="ft-dt" aria-hidden="true"><small>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-GB', { month: 'short' })}</small></span><span class="ft-l">${say(x)}</span>
  <div class="ft-b"><h4>${esc(x.title)}</h4><p class="ft-at">${esc(known(x.starts) || 'Time TBA')}${at ? `, <span>${esc(at)}</span>` : ''}</p>${x.line ? `<p>${esc(x.line)}</p>` : ''}${x.closes ? `<p class="ft-cl">Sign-up closes ${esc(day(x.closes))}</p>` : ''}
    <div class="ft-a">${x.k === 'esc' ? '<button class="ft-go" data-ft-reg>Book it</button>' : `${x.link ? '<button class="ft-go" data-ft-reg>Sign up</button>' : ''}${keep(on, x.title, !x.link)}`}</div></div></article>`; };
function strip(items, opt = {}) { const n = items.length; if (!n) return ''; const one = items.every(x => x.kind === 'pick');
  return `<section class="ft-box${n === 1 ? ' one' : ''}" aria-roledescription="carousel" aria-label="${one ? 'Our pick' : 'Featured events'}">${n > 1 ? `<div class="ft-h"><h3>${one ? 'Our pick' : 'Featured'}</h3><div class="ft-bars">${items.map((x, i) => `<button data-ft-go="${i}" aria-label="Go to ${esc(x.title)}"><i></i></button>`).join('')}</div><button class="ft-p" aria-label="Stop moving"></button></div>` : ''}
    <div class="ft-t" tabindex="0">${items.map((x, i) => card(x, i, n, opt)).join('')}</div></section>`; }
function saved(el, S) { el.querySelectorAll('[data-ft]').forEach(c => { const x = (el._x || []).find(i => i.fid === c.dataset.ft), b = c.querySelector('[data-ft-save]'); if (!x || !b) return; const on = !!S[x.id]; b.setAttribute('aria-pressed', on); if (b.matches('.ft-go')) b.textContent = on ? 'Saved' : 'Save it'; else b.setAttribute('aria-label', `${on ? 'Saved' : 'Save'} ${x.title}`); }); }
function run(el, items, opt = {}) { if (!el) return () => {}; el._x = items;
  const t = el.querySelector('.ft-t'), cs = [...el.querySelectorAll('.ft-c')], bars = [...el.querySelectorAll('[data-ft-go]')], p = el.querySelector('.ft-p'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, on = cs.length > 1 && !calm, seen = false, timer = 0, eye = 0, moved = 0, aim = 0;
  const left = k => cs[k].offsetLeft - cs[0].offsetLeft;
  /* seen: more than half of it on screen for a second */
  const look = () => { clearTimeout(eye); if (seen && !document.hidden && opt.seen) eye = setTimeout(() => opt.seen(items[i]), 1000); };
  const paint = () => { cs.forEach((c, k) => c.classList.toggle('on', k === i)); bars.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i); }); el.classList.toggle('go', on && seen); if (p) { p.setAttribute('aria-label', on ? 'Stop moving' : 'Move by itself'); p.classList.toggle('off', !on); } look(); };
  const wait = () => { clearTimeout(timer); if (on && seen && !document.hidden) timer = setTimeout(() => { moved = Date.now(); to((i + 1) % cs.length); wait(); }, EACH); };
  const to = k => { i = k; aim = Date.now() + 800; paint(); t.scrollTo({ left: left(k), behavior: calm ? 'instant' : 'smooth' }); };
  const stop = () => { aim = 0; if (!on) return; on = false; clearTimeout(timer); paint(); };       // once a person takes over, it stays where they put it
  t.addEventListener('scroll', () => { if (t.isConnected) el._at = t.scrollLeft; if (Date.now() < aim) return; let k = 0, best = 1e9; cs.forEach((c, j) => { const d = Math.abs(left(j) - t.scrollLeft); if (d < best) { best = d; k = j; } }); if (t.scrollLeft > 4 && t.scrollLeft + t.clientWidth >= t.scrollWidth - 2) k = cs.length - 1; if (k !== i) { i = k; paint(); } }, { passive: true });
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(e => t.addEventListener(e, stop, { passive: true }));
  t.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) stop(); });
  t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); to(Math.max(0, Math.min(cs.length - 1, i + k))); } });
  bars.forEach((b, k) => b.onclick = () => { stop(); to(k); });
  if (p) p.onclick = () => { on = !on; paint(); wait(); };
  /* a card that slid in under a finger doesn't count as the one they meant to tap */
  el.addEventListener('click', e => { if (Date.now() - moved < 500 && e.target.closest('.ft-t button')) { e.stopPropagation(); e.preventDefault(); } }, true);
  t.addEventListener('click', e => { const b = e.target.closest('button'), c = b && b.closest('[data-ft]'), x = c && items.find(z => z.fid === c.dataset.ft); if (!x) return; if ('ftOpen' in b.dataset) { if (opt.open) opt.open(x); } else if ('ftReg' in b.dataset) { if (opt.register) opt.register(x); } else if ('ftSave' in b.dataset && opt.save) opt.save(x, b); });
  const io = new IntersectionObserver(r => { seen = r[r.length - 1].isIntersecting; paint(); wait(); }, { threshold: .6 }); io.observe(t);
  const vis = () => { look(); wait(); }; document.addEventListener('visibilitychange', vis); paint();
  return () => { clearTimeout(timer); clearTimeout(eye); io.disconnect(); document.removeEventListener('visibilitychange', vis); }; }
/* the month and the list: solid lime, in its real place */
function mark(box, items) { const cal = box.querySelector('.calp'); if (!cal) return;
  /* only what the filter is showing; a day already coloured by one featured event keeps its dots for the rest */
  const byDay = {}; items.forEach(x => { const r = cal.querySelector(`.cal-row[data-ls="${x.id}"]`); if (!r) return; (byDay[x.date] = byDay[x.date] || []).push(x);
    r.classList.add('ftr'); r.querySelector('.cal-chip').textContent = x.kind === 'pick' ? 'Our pick' : 'Featured'; const t = r.querySelector('.cal-rx small'); if (x.kind !== 'pick') t.textContent = (LABEL[x.kind] || LABEL.paid) + ' · ' + t.textContent; });
  Object.keys(byDay).forEach(d => { const c = cal.querySelector(`.cal-c[data-day="${d}"]`); if (!c) return; c.classList.add('ftd'); c.insertAdjacentHTML('afterbegin', '<b class="ft-sh"></b>');
    const left = Math.min(3, (+c.dataset.n || 1) - 1), dots = c.querySelectorAll('.ox-d u'); dots.forEach((u, i) => { if (i >= left) u.remove(); }); c.setAttribute('aria-label', c.getAttribute('aria-label') + ', ' + byDay[d].length + ' featured'); });
  const k = cal.querySelector('.cal-key'); if (k && Object.keys(byDay).length && !k.querySelector('[data-key=ftd]')) { const f = window.EscCal.key('ftd', 'Featured', '<b class="ft-sh"></b>'), e = k.querySelector('[data-key=ev]'); e ? e.insertAdjacentHTML('afterend', f) : k.insertAdjacentHTML('afterbegin', f); } }
return { strip, run, turn, mark, saved, say, EACH, LABEL };
})();
