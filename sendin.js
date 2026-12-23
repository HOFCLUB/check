/* Send an event: an organiser lists their own for free, or a member drops a flyer they saw. The team checks it before it goes on the calendar.
   Loaded only when someone opens it. The database checks everything again. */
window.EscSendIn = (() => {
let X; const K = v => EscWeekend.known(v), lab = { waiting: 'We\'re checking it', on: 'On the calendar', have: 'We already had it', no: 'Not this one' };
const why = e => { const m = String((e && e.message) || e || ''); return /schema cache|could not find|does not exist/i.test(m) ? 'This switches on soon. For now, message us on Instagram.' : X.friendly({ message: m.charAt(0).toUpperCase() + m.slice(1) }); };
function form(mine) {
  let blob = null, url = ''; const o = X.openFull(`<div class="full-hd"><small>Free to list</small><h2>Send us an event</h2></div><p class="muted" style="margin:0 0 14px">A run, hike, ride, class, swim, anything active in T&T. We check every one before it goes on the calendar.</p>
    <div class="si-seg" role="group" aria-label="Whose event is it?"><button data-m="1" aria-pressed="${!!mine}">I'm running it</button><button data-m="0" aria-pressed="${!mine}">I saw it somewhere</button></div>
    <div class="si-fl" id="siBox"><p><b>Got a flyer?</b><br>Add a photo or screenshot and we'll fill in the rest from it.</p></div><label class="btn wide si-up">Add the flyer<input type="file" accept="image/*" id="siF"></label>
    <label class="f" for="siT">Name of the event</label><input id="siT" maxlength="90" placeholder="e.g. Sunset Ride">
    <div class="row"><div style="flex:1"><label class="f" for="siD">Date</label><input id="siD" type="date" min="${X.today()}"></div><div style="flex:1"><label class="f" for="siS">Start time</label><input id="siS" maxlength="20" placeholder="6:00 AM"></div></div><p class="hint">Time or place not announced yet? Leave it blank and it shows as TBA.</p>
    <label class="f" for="siL">Sign-up or info link</label><input id="siL" type="url" inputmode="url" placeholder="https://…"><p class="hint" id="siH">A link or a flyer, one of the two. We need something to check.</p>
    <details class="si-more"><summary>More details (helps us add it faster)</summary><label class="f" for="siC">Type</label><select id="siC">${Object.entries(X.cats).map(([k, c]) => `<option value="${k}" ${k === 'other' ? 'selected' : ''}>${c[0]}</option>`).join('')}</select>
      <label class="f" for="siV">Venue</label><input id="siV" maxlength="100" placeholder="e.g. Queen's Park Savannah"><label class="f" for="siA">Town</label><input id="siA" maxlength="60" placeholder="e.g. Port of Spain">
      <label class="f" for="siP">Entry</label><input id="siP" maxlength="40" placeholder="e.g. TT$100 or Free"><label class="f" for="siO">Who's running it</label><input id="siO" maxlength="80" placeholder="Club, company or person"><label class="f" for="siN">Anything people should know</label><textarea id="siN" rows="2" maxlength="280"></textarea></details>
    <div class="err" id="siE" role="alert"></div><button class="btn go wide" id="siGo" style="margin-top:14px">Send it</button><p class="hint">Only the Escapaid team sees your flyer, and we delete it once we've checked the event.</p>`), q = i => o.querySelector('#' + i);
  o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mine = b.dataset.m === '1'; o.querySelectorAll('[data-m]').forEach(z => z.setAttribute('aria-pressed', z === b)); });
  q('siF').onchange = async e => { const f = e.target.files[0]; if (!f) return; q('siE').textContent = ''; try { blob = await X.shrink(f, 1800); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); q('siBox').innerHTML = `<img src="${url}" alt="The flyer you added">`; q('siH').textContent = 'Flyer added. A link helps too, if you have one.'; } catch (x) { q('siE').textContent = 'We couldn\'t read that picture. Try another one.'; } };
  q('siGo').onclick = async () => { const b = q('siGo'), er = m => { b.disabled = false; b.textContent = 'Send it'; q('siE').textContent = m; q('siE').scrollIntoView({ block: 'center' }); }, v = i => q(i).value.trim();
    let link = v('siL'); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link; link = link.replace(/^http:/i, 'https:');
    if (v('siT').length < 3) return er('Add the name of the event.'); if (!v('siD')) return er('Add the date.'); if (!link && !blob) return er('Add a link or a photo of the flyer, so we can check it.');
    b.disabled = true; b.textContent = 'Sending…'; q('siE').textContent = ''; let path = null;
    if (blob) { path = `${X.userId()}/${Date.now()}.jpg`; const up = await X.sb.storage.from('flyers').upload(path, blob, { contentType: 'image/jpeg' }); if (up.error) return er('The flyer didn\'t upload. Check your signal and try again.'); }
    const { data, error } = await X.sb.rpc('tip_send', { p: { mine, title: v('siT'), date: v('siD'), starts: K(v('siS')), link, category: v('siC'), venue: K(v('siV')), area: K(v('siA')), price: K(v('siP')), organiser: v('siO'), note: v('siN'), flyer: path } });
    if (error || (data && data.have)) { if (path) X.sb.storage.from('flyers').remove([path]); if (error) return er(why(error)); o.querySelector('.full-x').click(); X.toast('We already have that one'); return setTimeout(() => X.openOn(data.date, data.have), 350); }
    o.querySelector('.full-x').click(); X.toast(mine ? 'Got it. We\'ll tell you when it\'s live.' : 'Got it. Thanks for looking out.'); if (X.sent) X.sent(); };
}
async function list(box) { const { data, error } = await X.sb.rpc('my_tips'); if (error || !data || !data.sent.length || !box.isConnected) return; const s = data.sent.filter(t => t.status === 'waiting' || t.date >= X.today()).slice(0, 5); if (!s.length) return;
  box.innerHTML = `<h3>Events you sent</h3>${s.map(t => `<div class="si-r"><div><b>${X.esc(t.title)}</b><small>${X.day(t.date)} · ${t.status === 'no' ? X.esc(t.reason || lab.no) : lab[t.status]}</small>${t.mine && t.listing ? `<small><b>${t.saves}</b> saved it · <b>${t.taps}</b> tapped Register</small>` : ''}</div>${t.listing ? `<button class="btn sm" data-o="${t.listing}" data-d="${t.date}">Open</button>` : ''}</div>`).join('')}`; box.hidden = false;
  box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => X.openOn(b.dataset.d, b.dataset.o)); }
return { init: x => { X = x; }, form, list };
})();
