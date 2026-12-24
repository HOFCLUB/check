/* What a Roamer earns for being there, outside the packs. Loaded after sign-in, only when the database has it (file 8).
   Location cards: one per hike, owned by everybody checked in at it. Shown full screen once, then kept in Roam › Cards.
   Mission photos: send a photo of the mission, the team approves it, a pack lands by itself. It never counts toward the two win packs.
   The database decides who owns what and who gets a pack. This file only shows it. */
window.EscRewards = (() => {
const OFF = { on: false, due: [], sent: [] }; let X, P = OFF, L = [], up = false;
const e = s => X.esc(s), short = t => String(t || '').split('·').pop().trim(), day = (d, o) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' });
const why = x => { const m = String((x && x.message) || x || ''); return /could not find|schema cache|does not exist/i.test(m) ? 'This isn\'t open yet.' : X.friendly({ message: m.replace(/^.*?:\s(?=[a-z])/, '') }); };
/* the picture: uploaded by staff in the event editor, or shipped with the app (ESC_PLACE in art/art.js) */
const art = c => X.okImg(c.art) || ((window.ESC_PLACE || []).includes(c.id) ? `art/pl/${c.id}.webp` : '');

/* ---- the card: a portrait postage stamp on textured off-white paper. Picture 3:4, name and place at the bottom left, hike number in mango, postmark on top ---- */
const mark = d => { const t = d ? new Date(d + 'T12:00:00') : null, w = [36, 51, 66, 81].map(y => `<path d="M2 ${y}q9-7 18 0t18 0 18 0 18 0 18 0 18 0"/>`).join(''), x = 'text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900"';
  return `<svg class="plc-mk" viewBox="0 0 230 120" aria-hidden="true"><g fill="none" stroke="#262C02" stroke-opacity=".38" stroke-width="8" stroke-linecap="round">${w}</g><circle cx="170" cy="60" r="57" fill="#EFEBE0" fill-opacity=".94"/><g fill="none" stroke="#FF9900" stroke-width="4">${w}<circle cx="170" cy="60" r="56"/><circle cx="170" cy="60" r="47.5" stroke-width="1.8"/></g><g fill="#FF9900" ${x}><text x="170" y="40" font-size="15" letter-spacing="1">ESCAPAID</text><text x="170" y="70" font-size="26" letter-spacing=".8">ROAMED</text>${t ? `<text x="170" y="91" font-size="16" letter-spacing=".5">${t.getDate()} ${t.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()} ${String(t.getFullYear()).slice(2)}</text>` : ''}</g></svg>`; };
const card = (c, o = {}) => { const n = String(c.name || ''), a = String(c.area || ''), pic = o.soon ? '' : art(c), room = c.part ? 1 : 1.25, long = Math.max(...n.split(/\s+/).map(k => k.length), Math.ceil(n.length / (n.length > 15 ? 2 : 1))), fs = (room * Math.min(n.length > 15 ? 7.3 : 10.8, 119 / Math.max(1, long))).toFixed(1), as = Math.max(3.4, Math.min(5.3, room * 84 / Math.max(1, a.length))).toFixed(1);
  return `<div class="plc${o.big ? ' big' : ''}${c.got ? '' : ' lock'}${o.soon ? ' soon' : ''}"><div class="plc-p"><div class="plc-a">${pic ? `<img src="${e(pic)}" alt="" ${o.big ? '' : 'loading="lazy"'}>` : ''}</div>
    <div class="plc-n"><span><b style="font-size:${fs}cqw">${e(n)}</b>${a ? `<small style="font-size:${as}cqw">${e(a)}</small>` : ''}</span>${c.part ? `<i>${String(+c.part).padStart(2, '0')}</i>` : ''}</div></div>${c.got ? mark(c.date) : '<svg class="plc-lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'}</div>`; };
const shown = () => L.filter(art);

/* ---- full screen moment, the same one badges use ---- */
function shine(o) {
  const d = document.createElement('div'); d.className = 'bdg-cel pl-cel'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', o.label);
  d.innerHTML = `<div class="bdg-in"><small>${o.label}</small><div class="bdg-stage${o.tall ? ' tall' : ''}"><i class="bdg-halo"></i><i class="bdg-rays"></i>${o.stage}</div><h2>${e(o.title)}</h2><p>${e(o.text)}</p>${o.foot ? `<p class="bdg-where">${o.foot}</p>` : ''}
    <div class="row" style="gap:10px;justify-content:center">${o.no ? `<button class="btn" data-no>${o.no}</button>` : ''}<button class="btn go" data-yes>${o.yes}</button></div></div>`;
  document.body.appendChild(d); if (window.EscSound) setTimeout(() => EscSound.fx('win'), 250); const shut = go => { d.classList.add('out'); setTimeout(() => { d.remove(); if (go && o.onYes) o.onYes(); else X.next(); }, 300); };
  d.querySelector('[data-yes]').onclick = () => shut(true); const n = d.querySelector('[data-no]'); if (n) n.onclick = () => shut(false);
  d.addEventListener('keydown', k => { if (k.key === 'Escape') shut(false); }); d.querySelector('[data-yes]').focus(); if (navigator.vibrate) try { navigator.vibrate([20, 60, 40]); } catch (x) {}
}
const stamp = () => `<svg class="ms-st" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#262C02"/><g fill="none" stroke="#FF9900"><circle cx="100" cy="100" r="90" stroke-width="6"/><circle cx="100" cy="100" r="79" stroke-width="2"/></g><path d="M74 62l17 17 34-36" fill="none" stroke="#F4FFAE" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g fill="#FF9900" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" letter-spacing="1"><text x="100" y="119" font-size="31">MISSION</text><text x="100" y="145" font-size="26">COMPLETE</text></g></svg>`;
/* one thing at a time: location cards first, then the answer on a mission photo. True if something is on screen. */
function news() {
  const wait = shown().filter(k => k.got && !k.seen), c = wait[0], more = wait.length > 1 || P.sent.some(k => !k.seen && k.status === 'approved');   // the last one is the one that takes them somewhere
  if (c) { c.seen = true; X.sb.rpc('place_card_seen', { p_id: c.id }).then(() => {}, () => {});
    shine({ label: 'Location card', tall: true, stage: card(c, { big: true }), title: c.name, text: c.date ? `You were there on ${day(c.date)}.` : 'You were there.', foot: 'Only Roamers who were checked in have this one. It\'s never in a pack.', yes: more ? 'Next' : 'See it in my album', no: more ? '' : 'Nice', onYes: more ? null : () => X.album() }); return true; }
  const f = P.sent.find(k => !k.seen && k.status !== 'waiting'); if (!f) return false;
  P.sent.forEach(k => { if (k.status !== 'waiting') k.seen = true; }); X.sb.rpc('proof_seen').then(() => {}, () => {});
  if (f.status !== 'approved') { X.toast(`${short(f.title)}: one more photo needed. ${f.reason || ''}`.trim()); return false; }
  shine({ label: 'Mission complete', stage: stamp(), title: short(f.title), text: 'The team checked your photo. Nice work.', foot: f.pack ? 'A Wild Card pack is waiting. It\'s on top of the packs you win at the hike.' : '', yes: f.pack ? 'Open my pack' : 'Nice', no: f.pack ? 'Later' : '', onYes: f.pack ? () => X.packs() : null }); return true;
}

/* ---- Roam › Cards ---- */
const SEASON = 7;   // hikes in Season 1, the finale included. Every hike has its place in the album from the start
function album() { const S = shown(); if (!S.length) return ''; const got = S.filter(c => c.got).length, by = Object.fromEntries(S.filter(c => c.part).map(c => [+c.part, c])), n = Math.max(SEASON, ...Object.keys(by).map(Number)), all = [...Array(n)].map((_, i) => by[i + 1] || { part: i + 1, soon: true }).concat(S.filter(c => !c.part));
  return `<div class="realm" id="plAlb"><h3>Location Cards</h3><span>${got} / ${all.length}</span></div><p class="muted" style="margin:0 0 12px">One for each hike, only for the Roamers who were there.</p><div class="tiles">${all.map(c => c.soon ? `<div class="plc-b" role="img" aria-label="Hike ${c.part}, still to come">${card({ name: 'Hike ' + c.part, area: 'Still to come', part: c.part }, { soon: true })}</div>` : `<button class="plc-b" data-pl="${e(c.id)}" aria-label="${e(c.name)}, ${c.got ? 'yours' : 'locked'}">${card(c)}</button>`).join('')}</div>`; }
function open(id) { const c = L.find(k => k.id === id); if (!c) return;
  X.sheet(`<div class="detail"><div class="big plc-big">${card(c, { big: true })}</div><h2>${e(c.name)}</h2><p class="muted">${e([c.area, c.date && day(c.date, { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · '))}</p><p>${c.got ? 'You were there, so this one is yours. It\'s never in a pack and it can\'t be traded.' : 'Only the Roamers who were checked in on the day have this one. The next hike has its own.'}</p></div>`); }

/* ---- Roam › Trail Card: the mission waiting on them ---- */
const again = id => P.sent.find(k => k.event === id && k.status === 'again');
function panel() { if (!P.on) return ''; const w = P.sent.filter(k => k.status === 'waiting');
  return P.due.map(m => { const a = again(m.event); return `<div class="panel ms-p"><small>Mission · ${e(short(m.title))}</small><h3>${e(m.mission)}</h3>${a ? `<p class="ms-a"><b>One more photo needed.</b> ${e(a.reason || '')}</p>` : ''}<p class="muted">Did it? Send your photo by ${day(m.until)}.${P.team ? '' : ' Once the team approves it, a Wild Card pack is yours.'}</p><button class="btn go wide" data-mp="${e(m.event)}">${a ? 'Send another photo' : 'Mission complete'}</button></div>`; }).join('')
    + (w.length ? `<div class="panel ms-w"><b>Mission photo sent</b><span class="muted">${w.map(k => e(short(k.title))).join(', ')}. We'll tell you when it's checked.</span></div>` : ''); }

/* ---- the photo ---- */
function send(id) {
  const m = P.due.find(k => k.event === id); if (!m) return; let blob = null, tag = '', url = '';
  const o = X.openFull(`<div class="full-hd"><small>${e(short(m.title))}</small><h2>Mission complete</h2></div><p class="ms-m">${e(m.mission)}</p>
    <div class="pf-box" id="pfBox"><p>Your photo shows here.<br>A picture or a screenshot of your post both work.</p></div>
    <div class="pf-btn"><label>Take a photo<input type="file" accept="image/*" capture="environment" id="pfCam"></label><label>Choose a photo<input type="file" accept="image/*" id="pfPick"></label></div>
    <label class="f" for="pfNote">Anything to add? (optional)</label><input id="pfNote" maxlength="200" placeholder="e.g. We made it to the third pool">
    ${P.adult ? '<label class="chk"><input type="checkbox" id="pfShare"><span>Escapaid can share this photo on its pages. Leave it off to keep it private.</span></label>' : ''}
    <p class="hint">Only the Escapaid team sees it, to check your mission. We delete it once it's checked${P.adult ? ', unless you let us share it' : ''}. Please don't send photos of other people's children.</p><div class="err" role="alert"></div><button class="btn go wide" id="pfGo" disabled>Send it</button>`);
  const q = s => o.querySelector(s), err = q('.err');
  const take = async f => { if (!f) return; err.textContent = ''; try { blob = await X.shrink(f, 1600); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); q('#pfBox').innerHTML = `<img src="${url}" alt="Your mission photo">`; q('#pfGo').disabled = false;
      try { const h = await crypto.subtle.digest('SHA-256', await f.arrayBuffer()); tag = [...new Uint8Array(h)].map(n => n.toString(16).padStart(2, '0')).join(''); } catch (x) { tag = ''; } } catch (x) { err.textContent = 'We couldn\'t read that photo. Try another one.'; } };
  ['#pfCam', '#pfPick'].forEach(s => q(s).onchange = k => take(k.target.files[0]));
  q('#pfGo').onclick = async () => { const b = q('#pfGo'); b.disabled = true; b.textContent = 'Sending…'; const path = `${X.uid()}/${Date.now()}.jpg`, fail = t => { b.disabled = false; b.textContent = 'Send it'; err.textContent = t; };
    try { const u = await X.sb.storage.from('proofs').upload(path, blob, { contentType: 'image/jpeg' }); if (u.error) return fail('The photo didn\'t upload. Check your signal and try again.');
      const { error } = await X.sb.rpc('proof_send', { p_event: id, p_path: path, p_note: q('#pfNote').value.trim() || null, p_share: !!(q('#pfShare') && q('#pfShare').checked), p_mark: tag || null });
      if (error) { X.sb.storage.from('proofs').remove([path]).then(() => {}, () => {}); return fail(why(error)); } } catch (x) { return fail('That didn\'t go through. Check your signal and try again.'); }
    if (url) URL.revokeObjectURL(url); q('.full-x').click(); X.toast('Sent. We\'ll tell you when it\'s checked.'); await load(); X.draw(); };
}
async function load() {
  const [a, b] = await Promise.all([X.sb.rpc('my_place_cards'), X.hiked() ? X.sb.rpc('my_proofs') : { data: OFF }]);
  if (!a.error && Array.isArray(a.data)) L = a.data; if (!b.error && b.data) P = b.data.on ? b.data : OFF; up = true;
}
document.addEventListener('click', k => { const m = k.target.closest('[data-mp]'); if (m && X) return send(m.dataset.mp); const p = k.target.closest('[data-pl]'); if (p && X) open(p.dataset.pl); });
return { init: x => { X = x; }, load, news, got: () => shown().filter(c => c.got), card: c => c ? card(c) : card({ name: 'Your first hike', area: 'Trinidad and Tobago', part: 1 }), cardOf: n => { const c = shown().find(k => k.got && String(k.name).toLowerCase() === String(n).toLowerCase()); return c ? card(c) : ''; }, album: () => up ? album() : '', panel: () => up ? panel() : '', due: id => P.due.find(k => k.event === id), sent: id => P.sent.find(k => k.event === id), send, mine: () => ({ location_cards: L.filter(c => c.got), mission_photos: P.sent }) };
})();
