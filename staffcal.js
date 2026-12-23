/* Staff, Events, Calendar: everything the founder and admins can change about the calendar without anyone touching code.
   What's on (check, edit, hide, cancel, copy, repeat) · Add (one event, or paste a whole batch) · Undo · Controls (switches and wording).
   Loaded only when someone opens that tab. The database checks who is allowed to do each of these again. */
window.EscStaffCal = async (B, x) => {
const { sb, esc, toast, friendly, twoTap, openFull, W } = x, $ = s => B.querySelector(s), today = x.today();
const CATS = Object.entries(x.cats), msg = e => /could not find|schema cache|does not exist/i.test(e.message || '') ? 'Run the latest calendar patch in Supabase first.' : friendly({ message: String(e.message || e).replace(/^.*?:\s(?=[a-z])/, '') });
let tab = window.__calTab || 'on', all = [], counts = {}, rides = {}, C = x.ctl, find = '';
const nice = d => W.day(d, { weekday: 'short', day: 'numeric', month: 'short' });
async function load() { const r = await sb.from('listings').select('*').order('date'); if (r.error) throw r.error; all = r.data || [];
  const up = all.filter(l => l.date >= today); counts = {}; rides = {}; if (!up.length) return;
  const [c, d] = await Promise.all([sb.rpc('listing_counts', { p_from: today, p_to: up[up.length - 1].date }), C.rides ? sb.rpc('staff_ride_counts') : { data: [] }]);
  (c.data || []).forEach(k => counts[k.id] = k); (d.data || []).forEach(k => (rides[k.id] = rides[k.id] || []).push(k.area + ' ' + k.n)); }
const refresh = async () => { C = await x.changed(); await load(); draw(); };
function draw() {
  window.__calTab = tab;
  B.innerHTML = `<div class="reg-seg cal-seg">${[['on', 'What\'s on'], ['add', 'Add'], ['undo', 'Undo'], ['ctl', 'Controls']].map(([k, l]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="scB"></div>`;
  B.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  ({ on: drawOn, add: drawAdd, undo: drawUndo, ctl: drawCtl })[tab]($('#scB'));
}

/* ---- What's on ---- */
function drawOn(el) {
  const live = all.filter(l => !l.removed_at), up = live.filter(l => (l.end_date || l.date) >= today), past = live.filter(l => (l.end_date || l.date) < today).reverse(), gone = all.filter(l => l.removed_at);
  const soon = up.filter(l => l.date <= W.add(today, 14) && l.status === 'published'), old = soon.filter(l => !l.checked_at || Date.now() - Date.parse(l.checked_at) > 7 * 864e5), wait = up.filter(l => l.status === 'draft');
  const row = l => { const n = counts[l.id] || {}, d = new Date(l.date + 'T12:00:00');
    return `<button class="ev-row" data-l="${l.id}"><span class="ev-d"><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-GB', { month: 'short' })}</small></span><span class="ev-m"><b>${esc(l.title)}</b><small>${esc([l.starts, l.organiser].filter(Boolean).join(' · ') || (x.cats[l.category] || x.cats.other)[0])}${l.removed_at ? ' · Removed' : l.status === 'draft' ? ' · Hidden' : l.status === 'cancelled' ? ' · Cancelled' : ''}${n.interested || n.registers ? ` · ${n.interested || 0} saved · ${n.registers || 0} register taps` : ''}${rides[l.id] ? ' · rides wanted: ' + esc(rides[l.id].join(', ')) : ''}</small></span><i>›</i></button>`; };
  const list = rows => rows.filter(l => !find || (l.title + ' ' + (l.organiser || '') + ' ' + (l.area || '')).toLowerCase().includes(find)).map(row).join('');
  el.innerHTML = `${soon.length ? `<div class="panel lx-ck"><b>${old.length ? `${old.length} of the next ${soon.length} need a check` : `The next ${soon.length} are checked`}</b><p class="muted">Open each organiser's page once a week. Still right? Tap Checked. Changed? Tap the event below and edit it.</p>${old.length ? `<ul>${old.map(l => `<li>${/^https:/.test(l.link || '') ? `<a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>` : esc(l.title)}<button class="btn sm" data-ck="${l.id}">Checked</button></li>`).join('')}</ul>` : ''}</div>` : ''}
    <input type="search" id="scQ" placeholder="Find an event" value="${esc(find)}" autocomplete="off" style="margin:0 0 12px"><div id="scL"></div>`;
  const fill = () => { $('#scL').innerHTML = `${wait.length ? `<h3 class="td-h">Hidden, waiting for you<em>${wait.length}</em></h3>${list(wait)}` : ''}<h3 class="td-h">Coming up</h3>${list(up.filter(l => l.status !== 'draft')) || '<p class="hint">Nothing here.</p>'}
      ${past.length ? `<details class="sf-old"><summary>Past (${past.length})</summary>${list(past)}</details>` : ''}${gone.length ? `<details class="sf-old"><summary>Removed (${gone.length})</summary><p class="hint">Members can't see these. Open one and save it to bring it back.</p>${list(gone)}</details>` : ''}`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => edit(all.find(l => l.id === b.dataset.l))); };
  fill(); $('#scQ').oninput = e => { find = e.target.value.trim().toLowerCase(); fill(); };
  el.querySelectorAll('[data-ck]').forEach(b => b.onclick = async () => { b.disabled = true; const { error } = await sb.rpc('staff_check_listings', { p_ids: [b.dataset.ck] }); if (error) { b.disabled = false; return toast(msg(error)); } b.textContent = 'Checked ✓'; const l = all.find(k => k.id === b.dataset.ck); if (l) l.checked_at = new Date().toISOString(); x.changed(); });
}

/* ---- one event ---- `give`: hand the values back instead of saving (used while checking a pasted batch) */
function edit(l, give) {
  l = l || { category: 'run', status: 'published', tags: [] }; const v = k => esc(l[k] || ''), tags = l.tags || [];
  const o = openFull(`<div class="full-hd"><small>Outside event</small><h2>${l.id ? 'Edit' : 'Add'}</h2></div>${l.removed_at ? '<div class="callout">This one was removed. Saving brings it back.</div>' : ''}
    <div class="bk-sec"><h3><span>1</span>What and who</h3>
      <label class="f" for="lTitle">Name</label><input id="lTitle" maxlength="90" value="${v('title')}" placeholder="e.g. Fit For Fete 5K">
      <label class="f" for="lOrg">Organiser</label><input id="lOrg" maxlength="80" value="${v('organiser')}" placeholder="e.g. Extra Mile Events">
      <label class="f" for="lCat">Type</label><select id="lCat">${CATS.map(([k, c]) => `<option value="${k}" ${l.category === k ? 'selected' : ''}>${c[0]}</option>`).join('')}</select>
      <p class="f">Good for (only what the organiser says)</p>${Object.entries(W.TAGS).map(([k, t]) => `<label class="chk"><input type="checkbox" data-tag="${k}" ${tags.includes(k) ? 'checked' : ''}><span>${t[0]}</span></label>`).join('')}</div>
    <div class="bk-sec"><h3><span>2</span>When and where</h3>
      <div class="row"><div style="flex:1"><label class="f" for="lDate">Date</label><input id="lDate" type="date" value="${l.date || ''}"></div><div style="flex:1"><label class="f" for="lStart">Start time</label><input id="lStart" maxlength="20" value="${v('starts')}" placeholder="6:00 AM"></div></div>
      <label class="f" for="lEnd">Ends on (only if it runs over several days)</label><input id="lEnd" type="date" value="${l.end_date || ''}">
      <label class="f" for="lVenue">Venue</label><input id="lVenue" maxlength="100" value="${v('venue')}" placeholder="e.g. Queen's Park Savannah">
      <label class="f" for="lArea">Town</label><input id="lArea" maxlength="60" value="${v('area')}" placeholder="e.g. Port of Spain">
      <label class="f" for="lReg">Part of the country</label><select id="lReg"><option value="">Work it out from the town</option>${W.AREAS.map(a => `<option ${l.region === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
    <div class="bk-sec"><h3><span>3</span>Entry and link</h3>
      <label class="f" for="lPrice">Entry (as the organiser states it)</label><input id="lPrice" maxlength="40" value="${v('price')}" placeholder="e.g. TT$160 or Free">
      <label class="f" for="lClose">Sign-up closes on (optional)</label><input id="lClose" type="date" value="${l.closes_on || ''}">
      <label class="f" for="lLink">Registration link</label><input id="lLink" type="url" inputmode="url" value="${v('link')}" placeholder="https://…">
      <label class="f" for="lNote">Good to know (optional)</label><textarea id="lNote" rows="2" maxlength="280">${v('note')}</textarea>
      <label class="f" for="lSrc">Where we found it (team only)</label><input id="lSrc" maxlength="120" value="${v('source')}" placeholder="e.g. Extra Mile race calendar"></div>
    <div class="bk-sec"><h3><span>4</span>Show it</h3>
      <select id="lStat"><option value="published" ${l.status === 'published' || l.removed_at ? 'selected' : ''}>On the calendar</option><option value="draft" ${l.status === 'draft' && !l.removed_at ? 'selected' : ''}>Hidden (team only)</option><option value="cancelled" ${l.status === 'cancelled' ? 'selected' : ''}>Cancelled (stays on, marked cancelled)</option></select>
      ${l.id && C.reminders ? '<p class="hint">Changing the date, time or venue, or cancelling, tells everyone who saved it.</p>' : ''}</div>
    <div class="err" id="lErr" role="alert"></div><button class="btn go wide" id="lSave">${give ? 'Done' : 'Save'}</button>
    ${l.id && !give && !l.removed_at ? `<div class="bk-sec" style="margin-top:16px"><h3>More</h3><button class="btn wide" id="lCopy">Copy to a new event</button><div class="row" style="margin-top:12px;align-items:flex-end"><div style="flex:1"><label class="f" for="lTimes" style="margin-top:0">Repeat every week for</label><select id="lTimes">${[4, 8, 12, 26].map(n => `<option value="${n}">${n} more weeks</option>`).join('')}</select></div><button class="btn" id="lRep">Repeat</button></div><button class="btn wide" id="lDel" style="margin-top:12px">Remove from the calendar</button><p class="hint">Removing only hides it. You can bring it back from Undo or the Removed list.</p></div>` : ''}`, 'esc');
  const q = i => o.querySelector('#' + i), close = () => o.querySelector('.full-x').click();
  const read = () => ({ id: l.id || '', title: q('lTitle').value.trim(), organiser: q('lOrg').value.trim(), category: q('lCat').value, tags: [...o.querySelectorAll('[data-tag]:checked')].map(c => c.dataset.tag), date: q('lDate').value, starts: q('lStart').value.trim(), end_date: q('lEnd').value,
    venue: q('lVenue').value.trim(), area: q('lArea').value.trim(), region: q('lReg').value, price: q('lPrice').value.trim(), closes_on: q('lClose').value, link: q('lLink').value.trim(), note: q('lNote').value.trim(), source: q('lSrc').value.trim(), status: q('lStat').value });
  q('lSave').onclick = async () => { const p = read(), bad = problem(p); if (bad) return q('lErr').textContent = bad; if (give) { give(p); return close(); }
    if (p.region === l.region && p.area !== (l.area || '')) p.region = '';   // the town changed: work the area out again
    q('lSave').disabled = true; const { error } = await sb.rpc('staff_save_listing', { p }); if (error) { q('lSave').disabled = false; return q('lErr').textContent = msg(error); } toast('Saved'); close(); refresh(); };
  if (q('lCopy')) q('lCopy').onclick = () => { const p = read(); close(); setTimeout(() => edit({ ...p, id: '', date: '', closes_on: '', end_date: '' }), 300); };
  if (q('lRep')) twoTap(q('lRep'), 'Tap again', async () => { const { data, error } = await sb.rpc('staff_repeat_listing', { p_id: l.id, p_times: +q('lTimes').value }); if (error) return toast(msg(error)); toast(data ? `Added ${data} more` : 'Those weeks are already there'); close(); refresh(); });
  if (q('lDel')) twoTap(q('lDel'), 'Tap again to remove', async () => { const { error } = await sb.rpc('staff_remove_listings', { p_ids: [l.id] }); if (error) return toast(msg(error)); toast('Removed. Undo is one tab over.'); close(); refresh(); });
}
function problem(p) { if (!p.title || p.title.length < 3) return 'Add a name.'; if (!/^\d{4}-\d\d-\d\d$/.test(p.date || '')) return 'Add a date.'; if (p.link && !/^https:\/\/\S+$/i.test(p.link)) return 'The link has to start with https://'; if (p.end_date && p.end_date < p.date) return 'The end date is before the start date.'; if (p.closes_on && p.closes_on > p.date) return 'Sign-up can\'t close after the event.'; return ''; }

/* ---- paste a batch ---- one event a line: date | time | name | organiser | type | town | venue | entry | link | good for | sign-up closes | note | source */
const COLS = ['date', 'starts', 'title', 'organiser', 'category', 'area', 'venue', 'price', 'link', 'tags', 'closes_on', 'note', 'source'];
const HEAD = { date: 'date', day: 'date', time: 'starts', start: 'starts', starts: 'starts', name: 'title', title: 'title', event: 'title', organiser: 'organiser', organizer: 'organiser', type: 'category', category: 'category', town: 'area', area: 'area', venue: 'venue', place: 'venue', entry: 'price', price: 'price', cost: 'price', link: 'link', url: 'link', 'good for': 'tags', suits: 'tags', 'sign-up closes': 'closes_on', closes: 'closes_on', note: 'note', notes: 'note', source: 'source' };
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function toDate(s) { s = String(s || '').trim(); let m; const p = (y, mo, d) => { const t = new Date(+y, mo - 1, +d); return t.getMonth() === mo - 1 && t.getDate() === +d ? `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}` : ''; };
  if (m = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(s)) return p(m[1], +m[2], +m[3]); if (m = /^(\d\d?)\/(\d\d?)\/(\d{4})$/.exec(s)) return p(m[3], +m[2], +m[1]);   // day first, the way we write it here
  if (m = /(\d\d?)\s+([a-z]{3})[a-z]*\.?,?\s*(\d{4})?/i.exec(s)) { const mo = MON.indexOf(m[2].toLowerCase()) + 1; if (!mo) return ''; const y = m[3] || today.slice(0, 4), g = p(y, mo, +m[1]); return !m[3] && g && g < today ? p(+y + 1, mo, +m[1]) : g; } return ''; }
const toTime = s => { const m = /^(\d{1,2})(?:[:.](\d\d))?\s*([ap])\.?\s*m/i.exec(String(s || '').trim()); return m ? `${+m[1]}:${m[2] || '00'} ${m[3].toUpperCase()}M` : String(s || '').trim().slice(0, 20); };
const toCat = s => { s = String(s || '').toLowerCase(); return CATS.find(([k]) => k === s) ? s : /run|5k|10k|race|marathon|walk/.test(s) ? 'run' : /hik|trail/.test(s) ? 'hike' : /rid|cycl|bik/.test(s) ? 'ride' : /swim|water|kayak/.test(s) ? 'swim' : /yoga|well|health|medit/.test(s) ? 'wellness' : /fit|boot|gym|class/.test(s) ? 'fitness' : /sport|ball|tourn|game/.test(s) ? 'sport' : 'other'; };
const toTags = s => { s = String(s || '').toLowerCase(); return [['first', /first|begin|new/], ['walk', /walk/], ['kids', /kid|child|famil/], ['dogs', /dog|pet/], ['wheels', /wheel|access/]].filter(([, r]) => r.test(s)).map(t => t[0]); };
function readBatch(text) { let cols = COLS; const out = [];
  String(text).replace(/\r/g, '').split('\n').forEach(line => { if (!line.trim() || /^\s*(#|```|\|?\s*:?-{3})/.test(line)) return; const cells = (line.includes('\t') ? line.split('\t') : line.replace(/^\s*\||\|\s*$/g, '').split('|')).map(c => c.trim()); if (cells.length < 2) return;
    const h = cells.map(c => HEAD[c.toLowerCase()]); if (h.includes('date') && h.includes('title')) { cols = h; return; }
    const r = {}; cols.forEach((c, i) => { if (c) r[c] = cells[i] || ''; }); const raw = r.date; r.date = toDate(r.date); r.starts = toTime(r.starts); r.category = toCat(r.category || r.title); r.tags = toTags(r.tags); r.closes_on = toDate(r.closes_on); r.title = (r.title || '').slice(0, 90); r.status = 'published';
    const dup = all.some(l => !l.removed_at && l.date === r.date && l.title.toLowerCase() === r.title.toLowerCase());
    out.push({ r, why: !r.date && raw ? `Can't read the date "${raw}"` : problem(r) || (r.date < today ? 'That date has passed' : dup ? 'Already on the calendar' : ''), on: !(problem(r) || r.date < today || dup) }); }); return out.slice(0, 100); }
let rows = [];
function drawAdd(el) {
  el.innerHTML = `<button class="btn go wide" id="scN">Add one event</button>
    <div class="panel" style="margin-top:14px"><h3 style="margin-top:0">Add a batch</h3><p class="muted" style="margin:4px 0 12px">Paste the list from the weekly calendar task, or copy rows straight from a spreadsheet. You check it before anything is added.</p>
      <textarea id="scT" rows="5" placeholder="date | time | name | organiser | type | town | venue | entry | link | good for | sign-up closes | note | source" style="font-size:16px"></textarea>
      <label class="btn wide" style="display:block;text-align:center;margin-top:10px;cursor:pointer">Or choose the file<input type="file" id="scF" accept=".txt,.csv,.tsv,text/plain" hidden></label><div class="err" id="scE" role="alert"></div><button class="btn go wide" id="scR" style="margin-top:10px">Check the list</button></div><div id="scP"></div><div id="scBt"></div>`;
  $('#scN').onclick = () => edit(); $('#scF').onchange = async e => { const f = e.target.files[0]; if (f) { $('#scT').value = await f.text(); $('#scR').click(); } };
  $('#scR').onclick = () => { rows = readBatch($('#scT').value); $('#scE').textContent = rows.length ? '' : 'I can\'t find any events in that. Each line needs a date and a name.'; preview(); }; preview();
  sb.rpc('staff_calendar_log').then(({ data }) => { const b = data && data.batches, t = $('#scBt'); if (!t || !b || !b.length) return; t.innerHTML = `<h3 class="td-h">Batches added</h3>${b.map(k => `<div class="panel reg-card"><div class="row sp"><b>${esc(k.name)}</b><span class="muted">${k.n} event${k.n === 1 ? '' : 's'}</span></div><button class="btn sm" data-rb="${esc(k.name)}" style="margin-top:10px">Remove the whole batch</button></div>`).join('')}`;
    t.querySelectorAll('[data-rb]').forEach(q => twoTap(q, 'Tap again to remove them all', async () => { const { data: n, error } = await sb.rpc('staff_remove_listings', { p_ids: [], p_batch: q.dataset.rb }); if (error) return toast(msg(error)); toast(`Removed ${n}`); refresh(); })); });
}
function preview() { const t = $('#scP'); if (!t) return; if (!rows.length) { t.innerHTML = ''; return; } const n = rows.filter(r => r.on).length;
  t.innerHTML = `<h3 class="td-h">Check these<em>${rows.length}</em></h3><p class="hint">Untick what you don't want. Tap a name to fix it.</p>${rows.map((k, i) => `<div class="sc-row${k.on ? '' : ' off'}"><input type="checkbox" data-i="${i}" aria-label="Add ${esc(k.r.title)}" ${k.on ? 'checked' : ''} ${problem(k.r) ? 'disabled' : ''}><button data-e="${i}"><b>${esc(k.r.title || 'No name')}</b><small>${esc([k.r.date ? nice(k.r.date) : '', k.r.starts, k.r.venue || k.r.area].filter(Boolean).join(' · '))}</small>${k.why ? `<small class="sc-why">${esc(k.why)}</small>` : ''}</button></div>`).join('')}
    <div class="err" id="scE2" role="alert"></div><button class="btn go wide" data-go="published" ${n ? '' : 'disabled'}>Add ${n} to the calendar</button><button class="btn wide" data-go="draft" style="margin-top:10px" ${n ? '' : 'disabled'}>Add ${n} hidden, I'll check them later</button>`;
  t.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { rows[+c.dataset.i].on = c.checked; preview(); });
  t.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const k = rows[+b.dataset.e]; edit({ ...k.r }, p => { k.r = p; k.why = problem(p); k.on = !k.why; preview(); }); });
  t.querySelectorAll('[data-go]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = 'Adding…'; const { data, error } = await sb.rpc('staff_import_listings', { p_rows: rows.filter(k => k.on).map(k => ({ ...k.r, status: b.dataset.go })), p_batch: nice(today) + ' ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Port_of_Spain' }) });
    if (error) { preview(); return $('#scE2').textContent = msg(error); } toast(`Added ${data.added}${data.skipped.length ? `, skipped ${data.skipped.length}: ${data.skipped[0].why}` : ''}`); rows = []; tab = 'on'; refresh(); }); }

/* ---- Undo ---- */
async function drawUndo(el) { el.innerHTML = x.escLoad(); const { data, error } = await sb.rpc('staff_calendar_log'); if (!el.isConnected) return; if (error) { el.innerHTML = `<div class="panel"><p style="margin:0">${esc(msg(error))}</p></div>`; return; }
  const word = { edited: 'Edited', removed: 'Removed', cancelled: 'Cancelled' }, diff = c => c.act !== 'edited' ? '' : [['title', 'Name'], ['date', 'Date'], ['starts', 'Time'], ['venue', 'Venue']].filter(([k]) => (c[k] || '') !== (c['now_' + k] || '')).map(([k, n]) => `${n}: ${k === 'date' ? nice(c[k]) : c[k] || 'blank'} → ${k === 'date' ? nice(c['now_' + k]) : c['now_' + k] || 'blank'}`).join('. ');
  el.innerHTML = `<p class="hint" style="margin-top:0">The last 40 changes to outside events. Putting one back is quiet unless reminders are on and the time or place changes.</p>${data.changes.length ? data.changes.map(c => `<div class="panel reg-card"><div class="row sp"><b>${esc(c.title)}</b><span class="chip">${c.undone ? 'PUT BACK' : esc((word[c.act] || c.act).toUpperCase())}</span></div><div class="muted">${c.handle ? '@' + esc(c.handle) + ' · ' : ''}${new Date(c.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>${diff(c) ? `<p class="hint">${esc(diff(c))}</p>` : ''}${c.undone ? '' : `<button class="btn sm" data-u="${c.id}" style="margin-top:10px">Put it back</button>`}</div>`).join('') : '<div class="panel"><p class="muted" style="margin:0">No changes yet.</p></div>'}`;
  el.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { b.disabled = true; const { error: e } = await sb.rpc('staff_undo_listing', { p_history: +b.dataset.u }); if (e) { b.disabled = false; return toast(msg(e)); } toast('Put back'); refresh(); }); }

/* ---- Controls ---- */
function drawCtl(el) {
  const SW = [['weekend_panel', 'This weekend on the Calendar', 'The panel at the top of the Calendar tab.'], ['public_page', 'Public page', 'escapaid.app/weekend, for people without an account. Off shows a "back soon" note.'], ['crew_going', 'Crew going', 'Members can let people they follow, who follow them back, see they\'re going. 18 and over.'], ['did_you_go', 'Did you go?', 'Asks after an event they saved, and counts weekends out in a row.'], ['reminders', 'Reminders', 'Phone notifications: saved plans, sign-up closing, changes, and the weekend note. Never on a Friday or Saturday, except when an event someone saved changes.'], ['rides', 'Ask who needs a ride', 'Only counts requests by area. Keep it off until you have a plan for transport.']];
  const TX = [['t_panel', 'Panel title in the app', 30, 'This weekend'], ['t_headline', 'Headline on the public page', 40, 'The active weekend'], ['t_intro', 'Line under the headline', 160, 'What\'s on around T&T this weekend. Hikes, runs, rides and more. Pick one and bring somebody.'], ['t_push_title', 'Weekend notification, title', 50, 'Your weekend is ready'], ['t_push_end', 'Weekend notification, last line', 60, 'Pick one and go.']];
  el.innerHTML = `<div class="panel">${SW.map(([k, t, d]) => `<label class="sc-sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" data-k="${k}" ${C[k] ? 'checked' : ''}></label>`).join('')}</div>
    <div class="panel"><h3 style="margin-top:0">Timing</h3><label class="f" for="cDay">Weekend reminder goes out on</label><select id="cDay" data-n="reminder_day">${[[2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday']].map(([v, l]) => `<option value="${v}" ${+C.reminder_day === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label class="f" for="cHr">At</label><select id="cHr" data-n="reminder_hour">${Array.from({ length: 13 }, (_, i) => i + 8).map(h => `<option value="${h}" ${+C.reminder_hour === h ? 'selected' : ''}>${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}</option>`).join('')}</select>
      <label class="f" for="cNx">Later events shown on the public page</label><select id="cNx" data-n="public_next">${[0, 1, 2, 3, 5, 8, 12, 20].map(n => `<option value="${n}" ${+C.public_next === n ? 'selected' : ''}>${n || 'None, this weekend only'}</option>`).join('')}</select><p class="hint">Show fewer to give people more reason to join. Show more to give them more to share.</p></div>
    <div class="panel"><h3 style="margin-top:0">Wording</h3><p class="muted" style="margin:4px 0 0">Leave one blank to use the usual words.</p>${TX.map(([k, l, n, ph]) => `<label class="f" for="c_${k}">${l}</label>${n > 100 ? `<textarea id="c_${k}" data-x="${k}" maxlength="${n}" rows="3" placeholder="${esc(ph)}">${esc(C[k] || '')}</textarea>` : `<input id="c_${k}" data-x="${k}" maxlength="${n}" value="${esc(C[k] || '')}" placeholder="${esc(ph)}">`}`).join('')}<button class="btn go wide" id="cSave" style="margin-top:14px">Save wording</button></div>
    <p class="hint">Changes reach members the next time they open the app. Every change is in the security log.</p>`;
  const put = async (k, v) => { const { error } = await sb.rpc('staff_set_control', { p_k: k, p_v: v }); if (error) { toast(msg(error)); return false; } C[k] = v; return true; };
  el.querySelectorAll('[data-k]').forEach(c => c.onchange = async () => { c.disabled = true; const ok = await put(c.dataset.k, c.checked); c.disabled = false; if (!ok) c.checked = !c.checked; else { toast(c.checked ? 'On' : 'Off'); x.changed(); } });
  el.querySelectorAll('[data-n]').forEach(c => c.onchange = async () => { if (await put(c.dataset.n, +c.value)) { toast('Saved'); x.changed(); } });
  $('#cSave').onclick = async () => { $('#cSave').disabled = true; let ok = true; for (const t of el.querySelectorAll('[data-x]')) if ((C[t.dataset.x] || '') !== t.value.trim()) ok = await put(t.dataset.x, t.value.trim()) && ok; $('#cSave').disabled = false; if (ok) toast('Wording saved'); x.changed(); };
}
try { await load(); draw(); } catch (e) { B.innerHTML = `<div class="panel"><p style="margin:0">${esc(msg(e))}</p></div>`; }
};
