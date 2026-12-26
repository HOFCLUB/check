/* Escapaid monthly calendar: the "THE ESCAPAID CALENDAR" template, live and animated, Sunday to Saturday */
window.EscCal = (() => {
const WAVE = ["90,0 94,5 97,10 98,16 96,20 93,25 88,29 83,32 77,34 73,37 70,40 69,45 68,50 69,56 69,62 68,68 66,73 62,77 57,79 51,79 45,78 39,77 34,76 29,76 25,78 22,81 18,85 14,90 10,95 5,98 0,99", "137,0 140,7 140,15 138,22 134,29 129,35 123,40 118,45 113,50 110,56 108,62 107,70 107,77 106,86 103,93 100,100 94,104 87,108 79,109 71,110 64,110 56,111 50,112 44,116 39,120 34,126 28,132 22,136 15,140 7,141 0,139", "182,0 183,10 181,19 176,28 171,36 165,44 159,52 154,59 151,67 149,76 148,85 147,95 145,105 141,114 136,122 129,129 120,134 111,137 101,139 92,141 83,143 75,147 68,152 61,158 54,165 46,172 38,177 29,180 19,182 10,180 0,177", "225,0 223,12 218,23 213,34 207,44 201,54 197,64 194,74 192,86 190,97 189,109 186,121 182,132 175,142 166,150 156,156 145,161 134,165 123,169 113,174 104,180 95,186 86,194 78,202 68,210 58,216 47,220 35,222 23,221 11,218 0,214", "264,0 260,14 255,27 249,40 244,52 240,64 238,77 236,91 235,104 233,119 229,132 224,145 216,157 206,167 194,175 182,182 170,188 158,195 146,202 136,209 126,218 116,228 106,237 94,246 82,253 69,258 55,260 41,260 27,258 13,254 0,251", "301,0 297,16 292,31 288,46 285,60 283,76 282,92 280,108 278,124 274,140 268,154 259,168 248,180 235,190 222,200 208,208 195,217 183,226 172,236 161,247 149,259 138,270 125,280 111,288 95,294 80,297 63,297 47,296 31,294 15,292 0,291"];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const wave = (pos) => `<svg class="cal-wv ${pos}" viewBox="0 0 380 380" aria-hidden="true"><g fill="none" stroke="#F4FFAE" stroke-width="6" opacity=".3">${WAVE.map(p => `<polyline points="${p}"/>`).join('')}</g></svg>`;
const CATS = { run: ['Run', 'Runs'], hike: ['Hike', 'Hikes'], ride: ['Ride', 'Rides'], swim: ['Swim', 'Swims'], fitness: ['Fitness', 'Fitness'], sport: ['Sport', 'Sports'], wellness: ['Wellness', 'Wellness'], other: ['Explore', 'Exploring'] };
const mins = t => { const m = /(\d{1,2})(?::(\d\d))?\s*([ap])\.?m/i.exec(t || ''); return m ? (+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + +(m[2] || 0) : 9999; }; // "6:30 AM" to minutes, so a morning event is never listed after an evening one
const EV_CAT = { hike: 'hike', run: 'run', race: 'run', challenge: 'fitness' }; // Escapaid event kinds that match a filter
// the key under the month: one small tile for each thing a day can show, drawn with the same styles as the days themselves
const key = (c, t, x) => `<span data-key="${c}"><b class="cal-c ${c}" aria-hidden="true">${x || ''}</b>${t}</span>`;
// people open or close the key themselves and it stays that way; it starts open
const SHOW = 6;   // events listed under the month before "Show all"
let listOpen = '';
/* One line for each month, worked out for any year: the season, Carnival, and where the long weekends fall. A line staff write in Controls ("Mar 2027: ...") replaces it. */
const SEASON = [['Dry season is starting', 'Good month for hikes and long runs'], ['Dry season', 'The trails are at their best'], ['Turtle season starts on the 1st'], ['Still dry, and the poui start to bloom'], ['Last month of the dry season'], ['Rainy season starts, so check the trail first'], ['Rainy season', 'Go early and check the trail first'], ['Last month of turtle season'], ['Rainy season', 'Go early and check the trail first'], ['Rainy season', 'Go early and check the trail first'], ['Rainy season is still here, so check the trail first'], ['Rainy season is easing off']];
/* Public holidays, worked out for any year, one block for each country: the fixed ones, the ones counted from Easter, the ones that go by the moon, and days most people have off without it being official.
   A new country is a new block here and setDays(text, 'xx'). Trinidad and Tobago: when one falls on a Sunday, or two land together, the next free day is off too.
   Eid and Divali are announced each year: the likely date is here and says "expected" until staff put the real one in Controls ("10 Mar 2027: Eid-ul-Fitr", or "9 Mar 2027: off" to take one away). */
const LAND = { tt: { name: 'Trinidad and Tobago', shift: true,
  fixed: [['01-01', 'New Year’s Day'], ['03-30', 'Spiritual Baptist Liberation Day'], ['05-30', 'Indian Arrival Day'], ['06-19', 'Labour Day'], ['08-01', 'Emancipation Day'], ['08-31', 'Independence Day'], ['09-24', 'Republic Day'], ['12-25', 'Christmas Day'], ['12-26', 'Boxing Day']],
  easter: [[-2, 'Good Friday'], [1, 'Easter Monday'], [60, 'Corpus Christi']], custom: [[-48, 'Carnival Monday'], [-47, 'Carnival Tuesday']],
  moon: { 2027: [['03-09', 'Eid-ul-Fitr'], ['10-29', 'Divali']] } } };
let land = LAND.tt;
/* the mark: the sun coming up behind the date. It's part of the tile, under everything else, so nothing has to move for it */
const SUN = `<svg class="hol-i" viewBox="0 0 41 41" aria-hidden="true"><circle cx="20.5" cy="41" r="12.5"/><path d="${[10, 32, 148, 170, 55, 125].map((d, i) => { const a = d * Math.PI / 180, q = i > 3 ? 17.6 : 19, f = r => `${(20.5 + r * Math.cos(a)).toFixed(1)} ${(41 - r * Math.sin(a)).toFixed(1)}`; return `M${f(15.4)}L${f(q)}`; }).join('')}"/></svg>`;
let OWN = []; const setDays = (text, code) => { land = LAND[code] || LAND.tt; OWN = String(text || '').split('\n').map(l => { const r = /^\s*(\d{1,2})\s+([a-z]{3})[a-z]*\s+(20\d\d)\s*:\s*(.+?)\s*$/i.exec(l), i = r ? MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === r[2].toLowerCase()) : -1; return i < 0 ? null : { d: `${r[3]}-${String(i + 1).padStart(2, '0')}-${r[1].padStart(2, '0')}`, n: r[4] }; }).filter(Boolean); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function easter(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, k = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * k + 114; return new Date(y, (n / 31 | 0) - 1, n % 31 + 1, 12); }
function holidays(y) { const L = [], off = new Set(), e = easter(y), from = n => { const d = new Date(e); d.setDate(d.getDate() + n); return ymd(d); }, own = OWN.filter(o => +o.d.slice(0, 4) === y), key = n => n.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5), gone = o => /^(off|no|not a holiday|remove)$/i.test(o.n);
  const put = (d, n, x) => { let t = d; const dt = new Date(d + 'T12:00:00'); while (land.shift && (off.has(t) || dt.getDay() === 0)) { dt.setDate(dt.getDate() + 1); t = ymd(dt); } off.add(t); if (t !== d) L.push({ d, n, ...x }); L.push({ d: t, n, lieu: t !== d, ...x }); };
  [...land.easter.map(([k, n]) => [from(k), n]), ...land.fixed.map(([d, n]) => [`${y}-${d}`, n]), ...(land.moon[y] || []).filter(([, n]) => !own.some(o => key(o.n) === key(n))).map(([d, n]) => [`${y}-${d}`, n, { moon: true }]), ...own.filter(o => !gone(o)).map(o => [o.d, o.n])].filter(([d]) => !own.some(o => o.d === d && gone(o))).forEach(a => put(...a));
  land.custom.forEach(([k, n]) => L.push({ d: from(k), n, mas: true }));
  return L.sort((a, b) => a.d.localeCompare(b.d)); }
const holiday = d => holidays(+d.slice(0, 4)).filter(h => h.d === d);
function daysOff(y) { const H = holidays(y), S = new Set(H.filter(h => !h.mas).map(h => h.d)); return { has: d => S.has(ymd(d)), carnival: H.filter(h => h.mas).map(h => new Date(h.d + 'T12:00:00')) }; }
/* the run of days off around a date: weekends and holidays joined up */
function stretch(day) { const c = {}, free = d => [0, 6].includes(d.getDay()) || (c[d.getFullYear()] = c[d.getFullYear()] || new Set(holidays(d.getFullYear()).map(h => h.d))).has(ymd(d)), a = new Date(day + 'T12:00:00'), b = new Date(a); if (!free(a)) return null; for (;;) { a.setDate(a.getDate() - 1); if (!free(a)) { a.setDate(a.getDate() + 1); break; } } for (;;) { b.setDate(b.getDate() + 1); if (!free(b)) { b.setDate(b.getDate() - 1); break; } } return { from: ymd(a), to: ymd(b), days: Math.round((b - a) / 864e5) + 1 }; }
function autoNote(y, m) { const H = daysOff(y), N = daysOff(y + 1), free = d => [0, 6].includes(d.getDay()) || (d.getFullYear() === y ? H : N).has(d), day = d => `${DOW[d.getDay()]} ${d.getDate()}${d.getMonth() === m ? '' : ' ' + MONTHS[d.getMonth()]}`;
  if (H.carnival[0].getMonth() === m) return `Carnival is ${DOW[1]} ${H.carnival[0].getDate()} and ${DOW[2]} ${H.carnival[1].getDate()}${H.carnival[1].getMonth() === m ? '' : ' ' + MONTHS[H.carnival[1].getMonth()]}`;
  for (let d = new Date(y, m, 1, 12); d.getMonth() === m; d.setDate(d.getDate() + 1)) { if (!free(d)) continue; const a = new Date(d), b = new Date(d); for (;;) { a.setDate(a.getDate() - 1); if (!free(a)) { a.setDate(a.getDate() + 1); break; } } for (;;) { b.setDate(b.getDate() + 1); if (!free(b)) { b.setDate(b.getDate() - 1); break; } }
    if (Math.round((b - a) / 864e5) >= 2) return `${SEASON[m][0]}. Long weekend: ${day(a)} to ${day(b)}`; d.setTime(b.getTime()); if (d.getMonth() !== m) break; }
  return SEASON[m].join('. '); }
/* "Oct 2027: something" on each line, into { '2027-10': ['something'] } */
function byMonth(text) { const o = {}; String(text || '').split('\n').forEach(l => { const r = /^\s*([a-z]{3})[a-z]*\s+(20\d\d)\s*:\s*(.+?)\s*$/i.exec(l), i = r ? MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === r[1].toLowerCase()) : -1; if (i >= 0) { const k = `${r[2]}-${String(i + 1).padStart(2, '0')}`; (o[k] = o[k] || []).push(r[3]); } }); return o; }
const open = () => { try { return localStorage.getItem('esc_key') !== '0'; } catch (e) { return true; } };
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.cal-mb'); if (a) { listOpen = a.dataset.ym; a.previousElementSibling.hidden = false; a.remove(); return; } const b = e.target.closest && e.target.closest('.cal-kb'); if (!b) return; const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on; try { localStorage.setItem('esc_key', on ? '1' : '0'); } catch (x) {} });
// ex: { list: outside events, counts: {id: {interested}}, filter: 'all' | 'esc' | category, months, watch: the two lists staff can edit }
function html(y, m, events, info, ex) {
  ex = ex || {}; const list = ex.list || [], fl = ex.filter || 'all';
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay();
  const iso = d => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const today = new Date(); const tIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  /* booked out and closed events stay on the calendar, and say so. Organisers often open them again */
  const sg = l => l.status !== 'cancelled' && l.date >= tIso && window.EscWeekend ? { full: 'Booked out', closed: 'Sign-up closed' }[EscWeekend.sign(l, tIso)] || '' : '';
  const ym = iso(1).slice(0, 7);
  const monthEv = events.filter(e => e.date && e.date.slice(0, 7) === ym).sort((a, b) => a.date.localeCompare(b.date));
  const monthLs = list.filter(l => l.date && l.date.slice(0, 7) === ym).sort((a, b) => a.date.localeCompare(b.date) || mins(a.starts) - mins(b.starts));
  const evOk = e => fl === 'all' || fl === 'esc' || EV_CAT[e.kind] === fl, lsOk = l => fl === 'all' || l.category === fl;
  const mine = monthEv.filter(evOk), outs = monthLs.filter(lsOk);
  setDays(ex.days); const hol = holidays(y).filter(h => h.d.slice(0, 7) === ym), HD = {}; hol.forEach(h => (HD[h.d] = HD[h.d] || []).push(h.n + (h.lieu ? ', day off' : '') + (h.moon ? ', expected' : '')));
  let cells = ''; let k = 0;
  for (let i = 0; i < lead; i++) cells += `<span class="cal-c pad" style="--i:${k++}"></span>`;
  for (let d = 1; d <= days; d++) { const ev = mine.filter(e => e.date === iso(d)), ox = outs.filter(l => l.date === iso(d)), past = iso(d) < tIso, more = ox.length + Math.max(0, ev.length - 1); // the dots: everything besides the event that colours the day
    const hd = HD[iso(d)], lab = [hd ? hd.join(', ') : '', ev.map(e => info(e).title).join(', '), ox.length ? `${ox.length} event${ox.length > 1 ? 's' : ''} around T&T` : ''].filter(Boolean).join(', ');
    cells += `<button class="cal-c ${ev.length ? 'ev' : ''} ${ox.length ? 'ox' : ''} ${iso(d) === tIso ? 'today' : ''} ${past ? 'past' : ''} ${hd ? 'hol' : ''}" style="--i:${k++}" ${ev.length ? `data-ev="${ev[0].id}" ` : ''}${more ? `data-day="${iso(d)}" data-n="${more}"` : ev.length || hd ? `data-day="${iso(d)}"` : 'tabindex="-1"'} aria-label="${d} ${MONTHS[m]}${iso(d) === tIso ? ', today' : ''}${lab ? ', ' + esc(lab) : ''}">${hd ? SUN : ''}<span>${d}</span>${ev.length ? '<i></i>' : ''}${more ? `<b class="ox-d">${'<u></u>'.repeat(Math.min(3, more))}</b>` : ''}</button>`; }
  const title = MONTHS[m].toUpperCase();
  const items = [...mine.map(e => ({ d: e.date, t: e.starts || '', e })), ...outs.map(l => ({ d: l.date, t: l.starts || '', l }))].sort((a, b) => a.d.localeCompare(b.d) || mins(a.t) - mins(b.t) || (a.e ? 0 : 1) - (b.e ? 0 : 1));
  const rows = items.map((it, n) => { const dt = new Date(it.d + 'T12:00:00'), db = `<span class="cal-db"><small>${it.d === tIso ? 'Today' : DOW[dt.getDay()]}</small><b>${String(dt.getDate()).padStart(2, '0')}</b></span>`, dl = `style="--n:${Math.min(n, 8)}"`;
    if (it.e) { const f = info(it.e); return `<button class="cal-row" data-ev="${it.e.id}" ${dl}>${db}<span class="cal-rx"><b>${esc(f.title)}</b><small>${esc(f.detail)}</small></span><span class="cal-chip">${esc(f.tag)}</span></button>`; }
    const l = it.l, c = (ex.counts || {})[l.id], line = L => L.filter(Boolean).map(x => `<span class="nb">${esc(x)}</span>`).join(' · '), sub = line([EscWeekend.time(l), l.area || l.organiser]), fx = l.status === 'cancelled' || l.date < tIso ? '' : line(EscWeekend.facts(l, tIso));
    return `<button class="cal-row ox${l.status === 'cancelled' ? ' cx' : ''}" data-ls="${l.id}" ${dl}>${db}<span class="cal-rx"><b>${esc(l.title)}</b><small>${l.status === 'cancelled' ? 'Cancelled' : sub}${c && c.interested ? ` · ${c.interested} saved` : ''}</small>${fx ? `<small class="cal-fx">${fx}</small>` : ''}</span>${sg(l) ? `<span class="cal-chip ox no">${sg(l)}</span>` : `<span class="cal-chip ox">${esc((CATS[l.category] || CATS.other)[0])}</span>`}</button>`; });
  const cats = [...new Set(monthLs.map(l => l.category))].filter(c => CATS[c]);
  const chips = monthLs.length ? `<div class="cal-fl" role="group" aria-label="Show">${[['all', 'All'], ...(monthEv.length ? [['esc', 'Escapaid']] : []), ...cats.map(c => [c, CATS[c][1]])].map(([v, t]) => `<button data-fl="${v}" aria-pressed="${fl === v}">${t}</button>`).join('')}</div>` : '';
  const now = tIso.slice(0, 7), none = fl !== 'all' ? 'Nothing in this filter this month.' : ym > now ? `Nothing confirmed for ${MONTHS[m]} yet. Most events here are announced a few weeks before.` : 'Nothing on the calendar this month.';
  // short list first, the rest one tap away; what already happened goes to the bottom
  const gone = ym === now ? items.filter(i => i.d < tIso).length : 0, head = rows.slice(gone, gone + SHOW), rest = rows.slice(gone + SHOW), left = rows.length - gone;
  const listed = `${head.join('') || (gone ? '<p class="cal-none">Nothing else this month.</p>' : `<p class="cal-none">${none}</p>`)}${rest.length ? `<div${listOpen === ym ? '' : ' hidden'}>${rest.join('')}</div>${listOpen === ym ? '' : `<button class="cal-mb" data-ym="${ym}">Show all ${left}</button>`}` : ''}${gone ? `<details class="cal-old"><summary>Earlier this month (${gone})</summary>${rows.slice(0, gone).join('')}</details>` : ''}`;
  // the months ahead, one tap each; the bar shows how much is on. It starts with 18 and keeps growing as they look further, so the calendar has no end.
  const num = {}; [...events, ...list.filter(l => l.status !== 'cancelled')].forEach(e => { if (e.date) num[e.date.slice(0, 7)] = (num[e.date.slice(0, 7)] || 0) + 1; });
  const at = (y * 12 + m) - (today.getFullYear() * 12 + today.getMonth()), ahead = Math.max(18, at + 7);
  const strip = Array.from({ length: ahead }, (_, i) => { const d = new Date(today.getFullYear(), today.getMonth() + i, 1), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, n = num[k] || 0; return `<button data-ym="${k}" aria-label="${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${n} event${n === 1 ? '' : 's'}"${k === ym ? ' aria-current="true"' : ''}>${MONTHS[d.getMonth()].slice(0, 3)}${i && !d.getMonth() ? ` ’${String(d.getFullYear()).slice(2)}` : ''}<i style="--w:${Math.min(1, n / 16).toFixed(2)}"></i></button>`; }).join('');
  const note = (byMonth(ex.months)[ym] || [autoNote(y, m)])[0], tba = fl === 'all' ? byMonth(ex.watch)[ym] || [] : [];
  return `<div class="calp">${wave('tl')}${wave('br')}
    <svg class="cal-logo" viewBox="23 17 1957 707" aria-hidden="true"><use href="#escMark"/></svg>
    <div class="cal-k">The Escapaid calendar</div>
    <div class="cal-nav"><button class="cal-arw" data-mv="-1" aria-label="Previous month"${at < -1 ? ' disabled' : ''}>‹</button>
      <h2 class="cal-m" aria-live="polite">${[...title].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</h2>
      <button class="cal-arw" data-mv="1" aria-label="Next month">›</button></div>
    <div class="cal-y"><i></i>${y}<i></i></div>
    ${note ? `<p class="cal-note">${esc(note)}</p>` : ''}<div class="cal-yr" role="group" aria-label="Go to a month">${strip}</div>
    <div class="cal-grid">${DOW.map(d => `<span class="cal-h">${d[0]}</span>`).join('')}${cells}</div>
    ${hol.length ? `<div class="cal-hd" role="group" aria-label="Holidays this month">${hol.map(h => `<button data-hol="${h.d}"><b>${DOW[new Date(h.d + 'T12:00:00').getDay()]} ${+h.d.slice(8)}</b> ${esc(h.n)}${h.lieu ? ', day off' : ''}${h.moon ? ' <small>expected</small>' : ''}</button>`).join('')}</div>` : ''}
    <button class="cal-kb" aria-expanded="${open()}" aria-controls="calKey">How to read the calendar</button><div class="cal-key" id="calKey" role="group" aria-label="What a day shows"${open() ? '' : ' hidden'}>${monthEv.length ? key('ev', 'Escapaid') : ''}${monthLs.length ? key('ox', 'Other events', '<b class="ox-d"><u></u><u></u></b>') : ''}${hol.length ? key('hol', 'Holiday', SUN) : ''}${now === ym ? key('today', 'Today', `<span>${today.getDate()}</span>`) : ''}</div>
    ${chips}<div class="cal-list">${listed}</div>${tba.length ? `<div class="cal-tba"><b>Expected, not confirmed yet</b>${tba.slice(0, 6).map(t => { const [n, ...r] = t.split('|').map(x => x.trim()), u = r.find(x => /^https:\/\//.test(x)), w = r.find(x => x && x !== u) || 'Date TBA'; return `<p>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : `<span>${esc(n)}</span>`}<small>${esc(w)}</small></p>`; }).join('')}</div>` : ''}
    <p class="cal-ft"><span>Save it · Pick your days · See you out there</span></p></div>`;
}
return { html, key, byMonth, autoNote, SUN, where: () => land.name, setDays, holidays, holiday, stretch, MONTHS, CATS };
})();
