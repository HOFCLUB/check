/* escapaid.app/weekend/: this weekend's list for anyone, no account needed. Reads one public function that returns published events only. */
(() => {
const W = window.EscWeekend, $ = i => document.getElementById(i), esc = W.esc;
const API = 'https://spzynrujiehnarhvolzf.supabase.co/rest/v1/rpc/public_weekend', KEY = document.querySelector('meta[name=escapaid-key]').content;
const CATS = { run: 'Runs', race: 'Runs', hike: 'Hikes', ride: 'Rides', swim: 'Swims', fitness: 'Fitness', challenge: 'Fitness', sport: 'Sports', wellness: 'Wellness', other: 'Exploring', event: 'Exploring' };
let items = [], today = W.ttDay(), fl = '', pick = (/^[0-9a-f-]{36}$/i.exec(new URLSearchParams(location.search).get('e') || '') || [null])[0], d = {};   // the database sends this weekend in full and the next few (how many is set in Staff, Events, Calendar, Controls). The rest, and saving, are in the app
const cached = () => { try { const c = JSON.parse(localStorage.getItem('wk1')); return c && c.items ? c : null; } catch (e) { return null; } };
async function load() {
  const c = cached(); if (c) { d = c.d || {}; items = c.items; draw(); if (Date.now() - c.at < 5 * 6e4 && !pick) return; }
  try { const r = await fetch(API + (pick ? '?p_event=' + pick : ''), { headers: { apikey: KEY } }); if (!r.ok) throw 0; d = await r.json(); items = d.items || []; today = d.today || today; try { localStorage.setItem('wk1', JSON.stringify({ at: Date.now(), items, d: { more: d.more, headline: d.headline, intro: d.intro, closed: d.closed } })); } catch (e) {} draw(); ld(); }
  catch (e) { if (!c) $('list').innerHTML = '<p style="margin:28px 0 0">The list didn\'t load. Check your connection and <button class="btn" id="again" style="margin:12px 0 0;display:flex">Try again</button></p>', $('again').onclick = load; }
}
/* adds one to a total, nothing about the visitor: visits (once a day per phone), shares, and taps through to organisers */
const hit = w => { try { fetch(API.replace('public_weekend', 'weekend_hit'), { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_what: w }) }).catch(() => {}); } catch (e) {} };
try { if (localStorage.getItem('wkv') !== today) { localStorage.setItem('wkv', today); hit('visit'); } } catch (e) { hit('visit'); }
document.addEventListener('click', e => { if (e.target.closest('[data-out]')) hit('out'); });
const row = i => { const app = `../?go=cal&from=w&on=${i.date}${i.k === 'out' ? '&ls=' + encodeURIComponent(i.id) : ''}`, link = /^https:\/\//i.test(i.link || '') ? i.link : '';
  return `<article class="ev${i.off ? ' off' : ''}"><div class="d"><small>${W.day(i.date, { weekday: 'short' })}</small><b>${+i.date.slice(8)}</b></div><div class="t">${i.k === 'esc' ? '<span class="own">Escapaid</span>' : ''}<h3>${esc(W.title(i))}</h3>
    <p>${esc(W.line(i))}</p>${i.off ? '<p><b>Cancelled by the organiser</b></p>' : `${i.k === 'out' || (i.tags || []).length ? `<p>${esc([i.k === 'out' ? W.known(i.price) || 'Entry TBA' : i.price, ...W.suits(i)].filter(Boolean).join(' · '))}</p>` : ''}${W.closes(i, today) ? `<p><b>${W.closes(i, today)}</b></p>` : ''}<div class="do">${i.k === 'esc' ? `<a class="btn go sm" href="../?go=book&ev=${encodeURIComponent(i.id)}">Book it</a>` : `<a class="btn go sm" href="${app}&save=1">Save it</a>${link ? `<a class="more" href="${esc(link)}" data-out target="_blank" rel="noopener">Organiser's page</a>` : ''}`}</div>`}</div></article>`; };
function draw() {
  const h = document.querySelector('h1'); if (d.headline) h.textContent = d.headline; if (d.intro) $('intro').textContent = d.intro;
  if (d.closed) { $('fl').hidden = $('share').hidden = true; $('list').innerHTML = '<p style="margin:28px 0 0">The weekend list is having a short break. It\'s still in the app.</p>'; return; }
  const sent = pick && items.find(i => String(i.id) === pick), rest = items.filter(i => !i.sent), s = W.split(rest, today), all = [...s.now, ...s.next];
  const kinds = [...new Set(all.map(i => CATS[i.cat] || 'Exploring'))], F = { ...(kinds.length > 1 ? Object.fromEntries(kinds.map(k => [k, [k, i => (CATS[i.cat] || 'Exploring') === k]])) : {}), ...Object.fromEntries(Object.entries(W.FILTERS).filter(([, f]) => { const n = all.filter(f[1]).length; return n && n < all.length; })) };
  if (!F[fl]) fl = ''; const ok = i => !fl || F[fl][1](i), now = s.now.filter(ok), next = s.next.filter(ok);
  if ($('when')) $('when').textContent = W.span(s.from, s.to);
  $('fl').hidden = !Object.keys(F).length; $('fl').innerHTML = [['', ['All']], ...Object.entries(F)].map(([k, f]) => `<button aria-pressed="${k === fl}" data-c="${esc(k)}">${esc(f[0])}</button>`).join(''); $('fl').querySelectorAll('button').forEach(b => b.onclick = () => { fl = b.dataset.c; draw(); });
  $('list').innerHTML = (sent ? `<h2 class="sec">Sent to you</h2>${row(sent)}` : '') + (now.length ? `<h2 class="sec">This weekend</h2>${now.map(row).join('')}` : `<p style="margin:28px 0 0">${fl ? 'Nothing like that this weekend.' : 'Nothing listed for this weekend yet.'}</p>`) + (next.length ? `<h2 class="sec">Coming up</h2>${next.map(row).join('')}` : '') + (d.more > 0 ? `<a class="btn wide" href="../?go=cal&from=w">See ${d.more} more in the app</a>` : '');
  const ck = W.lastChecked(all); $('ck').textContent = ck ? `Outside events were last checked on ${W.day(ck, { day: 'numeric', month: 'long' })}. ` : ''; $('share').hidden = !all.length;
}
$('share').onclick = async () => { hit('share'); const t = W.share(W.split(items.filter(i => !i.sent), today)) + '\n' + W.url; try { if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } location.href = 'https://wa.me/?text=' + encodeURIComponent(t); };
/* tells Google these are events, so they can show in search */
function ld() { const t = i => { const m = W.mins(i.starts); return i.date + (m < 9999 ? `T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00-04:00` : ''); };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(items.filter(i => !i.sent && (i.place || i.area)).map(i => ({ '@context': 'https://schema.org', '@type': 'SportsEvent', name: W.title(i), startDate: t(i), ...(i.end ? { endDate: i.end } : {}), eventStatus: 'https://schema.org/' + (i.off ? 'EventCancelled' : 'EventScheduled'), location: { '@type': 'Place', name: i.place || i.area, address: { '@type': 'PostalAddress', addressLocality: i.area || i.place, addressCountry: 'TT' } }, ...(i.k === 'esc' ? { organizer: { '@type': 'Organization', name: 'Escapaid', url: 'https://escapaid.app' } } : i.by ? { organizer: { '@type': 'Organization', name: i.by } } : {}), ...(/^https:/i.test(i.link || '') ? { url: i.link } : {}) }))); document.head.appendChild(s); }
load();
})();
