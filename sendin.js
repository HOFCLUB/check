/* Send an event: an organiser lists their own for free, or a member drops a flyer they saw. The team checks it before it goes on the calendar.
   Loaded only when someone opens it. The database checks everything again. */
window.EscSendIn = (() => {
let X; const K = v => EscWeekend.known(v), lab = { waiting: 'We\'re checking it', on: 'On the calendar', have: 'We already had it', no: 'Not this one' };
const why = e => { const m = String((e && e.message) || e || ''); return /schema cache|could not find|does not exist/i.test(m) ? 'This switches on soon. For now, message us on Instagram.' : X.friendly({ message: m.charAt(0).toUpperCase() + m.slice(1) }); };
function form(mine, sh) {
  let blob = null, url = ''; const o = X.openFull(`<div class="full-hd"><small>Free to list</small><h2>Send us an event</h2></div><p class="muted" style="margin:0 0 14px">Saw a race, hike, ride or class? A link or a screenshot is enough. We check every one before it goes on the calendar.</p>
    <div class="si-seg" role="group" aria-label="Whose event is it?"><button data-m="0" aria-pressed="${!mine}">I saw it somewhere</button><button data-m="1" aria-pressed="${!!mine}">I'm running it</button></div>
    <label class="f" for="siL">Paste the link</label><input id="siL" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://…"><p class="si-w" id="siW" aria-live="polite" hidden></p>
    <p class="si-or"><span>or</span></p><div class="si-fl" id="siBox" hidden></div><label class="btn wide si-up"><span id="siU">Add a screenshot or flyer</span><input type="file" accept="image/*" id="siF"></label>
    <label class="f" for="siT">Name of the event</label><input id="siT" maxlength="90" placeholder="e.g. Sunset Ride">
    <div class="row"><div style="flex:1"><label class="f" for="siD">Date</label><input id="siD" type="date" min="${X.today()}"></div><div style="flex:1"><label class="f" for="siS">Start time</label><input id="siS" maxlength="20" placeholder="6:00 AM"></div></div><p class="hint">Time or place not announced yet? Leave it blank and it shows as TBA.</p>
    <details class="si-more"><summary>More details (helps us add it faster)</summary><label class="f" for="siC">Type</label><select id="siC">${Object.entries(X.cats).map(([k, c]) => `<option value="${k}" ${k === 'other' ? 'selected' : ''}>${c[0]}</option>`).join('')}</select>
      <label class="f" for="siV">Venue</label><input id="siV" maxlength="100" placeholder="e.g. Queen's Park Savannah"><label class="f" for="siA">Town</label><input id="siA" maxlength="60" placeholder="e.g. Port of Spain">
      <label class="f" for="siP">Entry</label><input id="siP" maxlength="40" placeholder="e.g. TT$100 or Free"><label class="f" for="siO">Who's running it</label><input id="siO" maxlength="80" placeholder="Club, company or person"><label class="f" for="siN">Anything people should know</label><textarea id="siN" rows="2" maxlength="280"></textarea></details>
    <div class="err" id="siE" role="alert"></div><button class="btn go wide" id="siGo" style="margin-top:14px">Send it</button><p class="hint">Only the Escapaid team sees your picture, and we delete it once we've checked the event.</p>`), q = i => o.querySelector('#' + i);
  o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mine = b.dataset.m === '1'; o.querySelectorAll('[data-m]').forEach(z => z.setAttribute('aria-pressed', z === b)); });
  const pic = async f => { if (!f) return; q('siE').textContent = ''; try { blob = await X.shrink(f, 1800); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); q('siBox').innerHTML = `<img src="${url}" alt="The picture you added">`; q('siBox').hidden = false; q('siU').textContent = 'Change the picture'; } catch (x) { q('siE').textContent = 'We couldn\'t read that picture. Try another one.'; } };
  q('siF').onchange = e => pic(e.target.files[0]);
  /* say where the link goes, or why we can't take it, as soon as it's pasted */
  const L = window.EscLinks; let turn = 0; const tell = (t, bad) => { q('siW').hidden = !t; q('siW').innerHTML = t; q('siW').classList.toggle('no', !!bad); };
  const read = async () => { const me = ++turn, raw = q('siL').value.trim(); if (!raw) { tell(''); return { ok: true, url: '' }; } const c = L.check(raw); if (!c.ok) { tell(X.esc(c.why), 1); return c; }
    tell(`Goes to <b>${X.esc(c.site)}</b>`); const w = await L.lookup(c.site), n = w === 'bad' ? L.BAD : w === 'gone' ? L.GONE : ''; if (n) { if (me === turn) tell(X.esc(n), 1); return { ok: false, why: n, site: c.site }; } return c; };
  let wait = 0; q('siL').oninput = () => { clearTimeout(wait); turn++; tell(''); wait = setTimeout(read, 700); }; q('siL').onchange = () => { clearTimeout(wait); read(); };
  if (sh) { const u = L.find(sh.url) || L.find(sh.text) || L.find(sh.title); if (u) { q('siL').value = u; read(); } if (sh.pic) pic(sh.pic); if (sh.title && !L.find(sh.title) && sh.title.length < 90) q('siT').value = sh.title; }
  q('siGo').onclick = async () => { const b = q('siGo'), er = m => { b.disabled = false; b.textContent = 'Send it'; q('siE').textContent = m; q('siE').scrollIntoView({ block: 'center' }); }, v = i => q(i).value.trim();
    if (v('siT').length < 3) return er('Add the name of the event.'); if (!v('siD')) return er('Add the date.'); if (!v('siL') && !blob) return er('Add a link or a screenshot, so we can check it.');
    b.disabled = true; b.textContent = 'Sending…'; q('siE').textContent = ''; const c = await read(); if (!c.ok) return er(c.why); const link = c.url; let path = null;
    if (blob) { path = `${X.userId()}/${Date.now()}.jpg`; const up = await X.sb.storage.from('flyers').upload(path, blob, { contentType: 'image/jpeg' }); if (up.error) return er('The picture didn\'t upload. Check your signal and try again.'); }
    const { data, error } = await X.sb.rpc('tip_send', { p: { mine, title: v('siT'), date: v('siD'), starts: K(v('siS')), link, category: v('siC'), venue: K(v('siV')), area: K(v('siA')), price: K(v('siP')), organiser: v('siO'), note: v('siN'), flyer: path } });
    if (error || (data && data.have)) { if (path) X.sb.storage.from('flyers').remove([path]); if (error) return er(why(error)); o.querySelector('.full-x').click(); X.toast('We already have that one'); return setTimeout(() => X.openOn(data.date, data.have), 350); }
    o.querySelector('.full-x').click(); X.toast('Got it. We\'ll tell you when it\'s live.'); if (X.sent) X.sent(); };
}
/* what Featured is, for hosts. It isn't sold in the app: they ask, and the team answers. Coming soon until the founder turns it on */
const MAIL = 'escapaid.tt@gmail.com';
function featured() { const o = X.openFull('<div class="full-hd"><small>For hosts</small><h2>Get featured</h2></div><div data-fe></div>'); EscFeat.fill(o.querySelector('[data-fe]'), { esc: X.esc, mail: MAIL, ig: 'https://ig.me/m/official.escapaid', on: X.featOn && X.featOn(), step: X.step, wait: X.wait && X.wait(), add: () => { o.querySelector('.full-x').click(); form(true); } }); }
async function list(box) { const { data, error } = await X.sb.rpc('my_tips'); if (error || !data || !data.sent.length || !box.isConnected) return; const on = data.sent.filter(t => t.status === 'on').length, s = data.sent.filter(t => t.status === 'waiting' || t.date >= X.today()).slice(0, 5); if (!s.length && !on) return;
  box.innerHTML = `<h3>Events you sent</h3>${on ? `<p class="si-ty"><b>${on}</b> ${on === 1 ? 'event is' : 'events are'} on the calendar because of you.</p>` : ''}${s.map(t => `<div class="si-r"><div><b>${X.esc(t.title)}</b><small>${X.day(t.date)} · ${t.status === 'no' ? X.esc(t.reason || lab.no) : lab[t.status]}</small>${t.mine && t.listing ? `<small><b>${t.saves}</b> saved it · <b>${t.taps}</b> tapped Register</small>` : ''}</div>${t.listing ? `<button class="btn sm" data-o="${t.listing}" data-d="${t.date}">Open</button>` : ''}</div>`).join('')}`; box.hidden = false;
  box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => X.openOn(b.dataset.d, b.dataset.o)); }
return { init: x => { X = x; }, form, list, featured };
})();
