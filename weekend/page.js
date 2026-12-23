/* escapaid.app/weekend/: this weekend's list for anyone, no account needed. Reads one public function that returns published events only. */
(() => {
const W = window.EscWeekend, $ = i => document.getElementById(i), esc = W.esc;
const API = 'https://spzynrujiehnarhvolzf.supabase.co/rest/v1/rpc/public_weekend', KEY = document.querySelector('meta[name=escapaid-key]').content;
const CATS = { run: 'Runs', race: 'Runs', hike: 'Hikes', ride: 'Rides', swim: 'Swims', fitness: 'Fitness', challenge: 'Fitness', sport: 'Sports', wellness: 'Wellness', other: 'Other', event: 'Other' };
let items = [], today = W.ttDay(), fl = 'All', pick = new URLSearchParams(location.search).get('e'), PEEK = 3;   // this weekend in full, then a look at the next few. The rest, and saving, are in the app (free account)
const cached = () => { try { const c = JSON.parse(localStorage.getItem('wk1')); return c && c.items ? c : null; } catch (e) { return null; } };
async function load() {
  const c = cached(); if (c) { items = c.items; draw(); if (Date.now() - c.at < 5 * 6e4) return; }
  try { const r = await fetch(API, { headers: { apikey: KEY } }); if (!r.ok) throw 0; const d = await r.json(); items = d.items || []; today = d.today || today; try { localStorage.setItem('wk1', JSON.stringify({ at: Date.now(), items })); } catch (e) {} draw(); ld(); }
  catch (e) { if (!c) $('list').innerHTML = '<p style="margin:28px 0 0">The list didn\'t load. Check your connection and <button class="btn" id="again" style="margin:12px 0 0;display:flex">Try again</button></p>', $('again').onclick = load; }
}
const row = i => { const p = W.place(i), app = `../?go=cal&on=${i.date}${i.k === 'out' ? '&ls=' + encodeURIComponent(i.id) : ''}`, link = /^https:\/\//i.test(i.link || '') ? i.link : '';
  return `<article class="ev${i.off ? ' off' : ''}"><div class="d"><small>${W.day(i.date, { weekday: 'short' })}</small><b>${+i.date.slice(8)}</b></div><div class="t">${i.k === 'esc' ? '<span class="own">Escapaid</span>' : ''}<h3>${esc(W.title(i))}</h3>
    <p>${esc([i.starts, p].filter(Boolean).join(' · '))}</p>${i.off ? '<p><b>Cancelled by the organiser</b></p>' : `${i.price ? `<p>${esc(i.price)}</p>` : ''}<div class="do">${i.k === 'esc' ? `<a class="btn go sm" href="../?go=book&ev=${encodeURIComponent(i.id)}">Book it</a>` : `<a class="btn go sm" href="${app}&save=1">Save it</a>${link ? `<a class="more" href="${esc(link)}" target="_blank" rel="noopener">Organiser's page</a>` : ''}`}</div>`}</div></article>`; };
const live = s => [...s.now, ...s.next];
function draw() {
  const s = W.split(items, today), all = [...s.now, ...s.next], kinds = [...new Set(all.map(i => CATS[i.cat] || 'Other'))], chips = ['All', ...(all.some(W.free) ? ['Free'] : []), ...(kinds.length > 1 ? kinds : [])];
  if (!chips.includes(fl)) fl = 'All'; const sent = pick && live(s).find(i => String(i.id) === pick), ok = i => fl === 'All' || (fl === 'Free' ? W.free(i) : (CATS[i.cat] || 'Other') === fl), now = s.now.filter(ok), next = s.next.filter(ok);
  $('when').textContent = W.span(s.from, s.to);
  $('fl').hidden = chips.length < 2; $('fl').innerHTML = chips.map(c => `<button aria-pressed="${c === fl}" data-c="${c}">${c}</button>`).join(''); $('fl').querySelectorAll('button').forEach(b => b.onclick = () => { fl = b.dataset.c; draw(); });
  const more = next.length - PEEK;
  $('list').innerHTML = (sent ? `<h2 class="sec">Sent to you</h2>${row(sent)}` : '') + (now.length ? `<h2 class="sec">This weekend</h2>${now.map(row).join('')}` : `<p style="margin:28px 0 0">${fl === 'All' ? 'Nothing listed for this weekend yet.' : 'None of these this weekend.'}</p>`) + (next.length ? `<h2 class="sec">Coming up</h2>${next.slice(0, more === 1 ? PEEK + 1 : PEEK).map(row).join('')}${more > 1 ? `<a class="btn wide" href="../?go=cal">See ${more} more in the app</a>` : ''}` : '');
  const ck = W.lastChecked(all); $('ck').textContent = ck ? `Outside events were last checked on ${W.day(ck, { day: 'numeric', month: 'long' })}. ` : ''; $('share').hidden = !all.length;
}
$('share').onclick = async () => { const t = W.share(W.split(items, today)) + '\n' + W.url; try { if (navigator.share) return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } location.href = 'https://wa.me/?text=' + encodeURIComponent(t); };
/* tells Google these are events, so they can show in search */
function ld() { const t = i => { const m = W.mins(i.starts); return i.date + (m < 9999 ? `T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00-04:00` : ''); };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify((x => [...x.now, ...x.next.slice(0, PEEK)])(W.split(items, today)).filter(i => i.place || i.area).map(i => ({ '@context': 'https://schema.org', '@type': 'SportsEvent', name: W.title(i), startDate: t(i), ...(i.end ? { endDate: i.end } : {}), eventStatus: 'https://schema.org/' + (i.off ? 'EventCancelled' : 'EventScheduled'), location: { '@type': 'Place', name: i.place || i.area, address: { '@type': 'PostalAddress', addressLocality: i.area || i.place, addressCountry: 'TT' } }, ...(i.k === 'esc' ? { organizer: { '@type': 'Organization', name: 'Escapaid', url: 'https://escapaid.app' } } : i.by ? { organizer: { '@type': 'Organization', name: i.by } } : {}), ...(/^https:/i.test(i.link || '') ? { url: i.link } : {}) }))); document.head.appendChild(s); }
load();
})();
