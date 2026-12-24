/* The staff routine: what to do each week, when, and how. Everybody on the team can open it; the founder and admins can change it.
   The heads up and the missed alerts are sent by the database (file 8), once an hour, never on a Friday or Saturday. */
window.EscRoutine = (() => {
let X, D = null, box = null; const e = s => X.esc(s), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const why = x => { const m = String((x && x.message) || x || ''); return /could not find|schema cache|does not exist/i.test(m) ? 'Run file 8 in Supabase first.' : X.friendly({ message: m.replace(/^.*?:\s(?=[a-z])/, '') }); };
const clock = t => { const [h, m] = String(t).split(':').map(Number); return h === 12 && !m ? 'noon' : `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
const gap = d => Math.round((Date.parse(d) - Date.parse(D.today)) / 864e5), dayOf = d => gap(d) === 0 ? 'today' : gap(d) === 1 ? 'tomorrow' : DAYS[(new Date(d + 'T12:00:00').getDay() + 6) % 7], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const week = () => D.tasks.filter(t => t.active && t.due), left = t => t.left && t.left[0] > 0 ? t.id === 'weekend' ? `${t.left[0]} of ${t.left[1]} still to check` : `${t.left[0]} still need a time or a place` : '';
const line = t => t.state === 'done' ? t.auto ? 'Done. The app saw it was finished.' : `Done${t.done_by ? ' by ' + t.done_by : ''}, ${dayOf(X.ttDay(t.done_at))}` : t.state === 'missed' ? `It was due ${dayOf(t.due)} by ${clock(t.by)}` : t.state === 'off' ? t.monthly ? `First ${DAYS[t.dow - 1]} of the month` : `Every ${DAYS[t.dow - 1]}` : `${cap(dayOf(t.due))} by ${clock(t.by)}`;
const GO = { calendar: 'Open the calendar', page: 'Open the weekend page', safety: 'Open Safety', numbers: 'Open Numbers' };

/* the button at the top of Staff */
function button(d) { D = d; const w = week(), n = w.filter(t => t.state === 'done').length, my = w.filter(t => t.mine), hot = my.find(t => t.state === 'missed') || my.find(t => t.state === 'now'), nx = my.find(t => t.state === 'later');
  const t = hot ? hot.state === 'missed' ? `Missed: ${hot.title}` : `${hot.title}, ${dayOf(hot.due)} by ${clock(hot.by)}` : nx ? `Next: ${nx.title}, ${dayOf(nx.due)} by ${clock(nx.by)}` : w.length && n === w.length ? 'All done this week. Thank you.' : 'What to do this week, step by step';
  return `<button class="panel rt-b${hot ? ' ' + hot.state : ''}" id="stRt"><span class="rt-r" style="--p:${w.length ? Math.round(100 * n / w.length) : 0}"><em>${n}/${w.length}</em></span><span class="rt-x"><b>Routine</b><small>${e(t)}</small></span><i>›</i></button>`; }

const task = (t, open) => `<details class="panel rt-t ${t.state}" data-t="${e(t.id)}" ${open ? 'open' : ''}><summary><span class="rt-k" aria-hidden="true">${t.state === 'done' ? '✓' : t.state === 'missed' ? '!' : ''}</span><span><b>${e(t.title)}</b><small>${e(line(t))}</small>${left(t) ? `<small class="rt-l">${e(left(t))}</small>` : ''}</span></summary>
  ${t.why ? `<p class="rt-w">${e(t.why)}</p>` : ''}${t.steps.length ? `<ol>${t.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol>` : ''}<p class="hint">${t.owner_name ? `Whose job: ${e(t.owner_name)}.` : 'Whose job: the founder or any admin.'}</p>
  ${t.go && GO[t.go] && (D.lead || t.go === 'page') && (t.go !== 'safety' || X.lead) ? `<button class="btn ${t.state === 'done' ? '' : 'go '}wide" data-go2="${t.go}">${GO[t.go]}</button>` : ''}
  <div class="row rt-a">${t.mine && t.due && t.state !== 'done' ? '<button class="btn" data-done>Mark it done</button>' : ''}${t.mine && t.state === 'done' && !t.auto ? '<button class="btn" data-undo>Not done yet</button>' : ''}${D.lead ? '<button class="btn" data-ed>Change it</button>' : ''}</div></details>`;
async function load() { const { data, error } = await X.sb.rpc('staff_routine'); if (error) throw error; D = data; X.got(D); }
function draw() { const el = box && box.querySelector('#rtB'); if (!el) return; const T = D.tasks, by = s => T.filter(t => t.active && t.state === s), w = week(), n = by('done').length, was = new Set([...el.querySelectorAll('details[open]')].map(k => k.dataset.t)), first = !was.size && (by('missed')[0] || by('now')[0]), past = D.past.filter(p => p.all);
  const sec = (h, L) => L.length ? `<h3 class="td-h">${h}</h3>${L.map(t => task(t, was.has(t.id) || t === first)).join('')}` : '';
  el.innerHTML = `<div class="rt-hd"><div class="su-bar"><i style="width:${w.length ? Math.round(100 * n / w.length) : 0}%"></i></div><p class="muted">${w.length ? `${n} of ${w.length} done this week` : 'Nothing due this week'}</p></div>
    ${sec('Missed, do it now', by('missed'))}${sec('Do it today', by('now'))}${sec('Coming up', by('later'))}${sec('Done', by('done'))}${sec('Not this week', by('off'))}${D.lead ? sec('Switched off', T.filter(t => !t.active)) : ''}
    ${past.length ? `<h3 class="td-h">The last weeks</h3><div class="panel rt-p">${past.map(p => `<div><span>${new Date(p.week + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span><i><u style="width:${Math.round(100 * p.done / p.all)}%"></u></i><b>${p.done} of ${p.all}</b></div>`).join('')}</div>` : ''}
    <h3 class="td-h">Alerts</h3><div class="panel"><p style="margin:0 0 4px">${D.alerts ? 'You get a heads up when a task is due today, and an alert if it\'s missed.' : 'Alerts are switched off. The red marks here still show what\'s missed.'}</p><p class="hint" style="margin-top:0">Nothing goes out on a Friday or Saturday.</p><div id="rtPu"></div>${D.lead ? `<label class="chk"><input type="checkbox" id="rtAl" ${D.alerts ? 'checked' : ''}><span>Send alerts to the team</span></label>` : ''}</div>
    ${D.lead ? '<button class="btn wide" id="rtAdd">Add a task</button>' : ''}`;
  el.querySelectorAll('[data-t]').forEach(k => { const t = T.find(q => q.id === k.dataset.t), $ = s => k.querySelector(s);
    const tick = async (b, on) => { b.disabled = true; const { error } = await X.sb.rpc('staff_routine_tick', { p_id: t.id, p_on: on }); if (error) { b.disabled = false; return X.toast(why(error)); } if (on) k.open = false; X.toast(on ? 'Done. Thank you.' : 'Back on the list'); await again(); };
    if ($('[data-done]')) $('[data-done]').onclick = v => tick(v.target, true); if ($('[data-undo]')) $('[data-undo]').onclick = v => tick(v.target, false); if ($('[data-ed]')) $('[data-ed]').onclick = () => edit(t);
    if ($('[data-go2]')) $('[data-go2]').onclick = () => { if (t.go !== 'page') box.querySelector('.full-x').click(); X.go(t.go); }; });
  if (el.querySelector('#rtAdd')) el.querySelector('#rtAdd').onclick = () => edit(null);
  if (el.querySelector('#rtAl')) el.querySelector('#rtAl').onchange = async k => { const { error } = await X.sb.rpc('staff_routine_save', { p: { alerts: k.target.checked } }); X.toast(error ? why(error) : 'Saved'); again(); };
  X.pushOn().then(on => { const p = el.querySelector('#rtPu'); if (!p || on || !D.alerts) return; p.innerHTML = '<div class="callout">Notifications are off on this phone, so alerts can\'t reach you here.</div><button class="btn wide" style="margin:10px 0">Turn on notifications</button>'; p.querySelector('button').onclick = async k => { k.target.disabled = true; try { await X.enablePush(); X.toast('Notifications are on'); p.innerHTML = ''; } catch (x) { X.toast(x.message); k.target.disabled = false; } }; }, () => {});
}
const again = async () => { try { await load(); draw(); } catch (x) { X.toast(why(x)); } };

/* founder and admins: change a task, hand it to somebody, or add one */
function edit(t) { const n = t || { title: '', why: '', steps: [], dow: 1, heads: '09:00', by: '18:00', active: true }, H = Array.from({ length: 25 }, (_, i) => `${String(8 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), opt = (L, v) => L.map(([k, l]) => `<option value="${e(k)}" ${String(k) === String(v == null ? '' : v) ? 'selected' : ''}>${e(l)}</option>`).join('');
  const team = (D.team || []).filter(p => !n.go || n.go === 'page' || p.role === 'founder' || (p.role === 'admin' && n.go !== 'safety'));
  const o = X.openFull(`<div class="full-hd"><small>Routine</small><h2>${t ? 'Change a task' : 'Add a task'}</h2></div>
    <label class="f" for="rtN">What needs doing</label><input id="rtN" maxlength="60" value="${e(n.title)}"><label class="f" for="rtY">Why it matters (optional)</label><input id="rtY" maxlength="200" value="${e(n.why)}">
    <label class="f" for="rtS">The steps, one on each line</label><textarea id="rtS" rows="7">${e(n.steps.join('\n'))}</textarea>
    <label class="f" for="rtO">Whose job</label><select id="rtO">${opt([['', 'The founder or any admin'], ...team.map(p => [p.id, p.name])], n.owner)}</select>
    <label class="f" for="rtD">Day</label><select id="rtD">${opt(DAYS.map((d, i) => [i + 1, d]), n.dow)}</select><label class="chk"><input type="checkbox" id="rtM" ${n.monthly ? 'checked' : ''}><span>Only the first one of the month</span></label>
    <div class="row"><div style="flex:1"><label class="f" for="rtH">Heads up at</label><select id="rtH">${opt(H.map(h => [h, clock(h)]), n.heads)}</select></div><div style="flex:1"><label class="f" for="rtE">Done by</label><select id="rtE">${opt(H.map(h => [h, clock(h)]), n.by)}</select></div></div>
    <p class="hint" id="rtQ" hidden>No alerts go out on Fridays and Saturdays, so this one only shows in the app.</p>${t ? `<label class="chk"><input type="checkbox" id="rtV" ${n.active ? 'checked' : ''}><span>Switched on</span></label>` : ''}
    <div class="err" role="alert"></div><button class="btn go wide" id="rtSv">Save</button>`), q = s => o.querySelector(s), quiet = () => { q('#rtQ').hidden = !['5', '6'].includes(q('#rtD').value); }; q('#rtD').onchange = quiet; quiet();
  q('#rtSv').onclick = async () => { const b = q('#rtSv'), p = { id: t ? t.id : '', title: q('#rtN').value.trim(), why: q('#rtY').value.trim(), steps: q('#rtS').value.split('\n').map(s => s.trim()).filter(Boolean), dow: +q('#rtD').value, heads: q('#rtH').value, by: q('#rtE').value, monthly: q('#rtM').checked, owner: q('#rtO').value, active: t ? q('#rtV').checked : true };
    b.disabled = true; const { error } = await X.sb.rpc('staff_routine_save', { p }); b.disabled = false; if (error) { q('.err').textContent = why(error); return; } q('.full-x').click(); X.toast('Saved'); again(); }; }
async function open() { box = X.openFull(`<div class="full-hd"><small>Staff</small><h2>Routine</h2></div><p class="muted" style="margin:-4px 0 14px">What keeps the calendar ahead: what to do, when, and how.</p><div id="rtB">${X.escLoad()}</div>`); if (D) draw(); try { await load(); draw(); } catch (x) { box.querySelector('#rtB').innerHTML = `<div class="panel"><p style="margin:0">${e(why(x))}</p></div>`; } }
return { init: x => { X = x; }, button, open };
})();
