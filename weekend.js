/* The Active Weekend: works out which weekend we're on and builds the list. Used by the app (Calendar) and by the public page /weekend/ */
window.EscWeekend = (() => {
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const noon = s => new Date(s + 'T12:00:00'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const add = (s, n) => { const d = noon(s); d.setDate(d.getDate() + n); return iso(d); };
const ttDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Port_of_Spain' });
/* Friday to Sunday. Once the weekend has started, from today to Sunday. */
function range(today) { const w = (noon(today).getDay() + 6) % 7; return w >= 4 ? [today, add(today, 6 - w)] : [add(today, 4 - w), add(today, 6 - w)]; }
const mins = t => { const m = /(\d{1,2})(?::(\d\d))?\s*([ap])\.?m/i.exec(t || ''); return m ? (+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + +(m[2] || 0) : 9999; };
const order = (a, b) => a.date.localeCompare(b.date) || mins(a.starts) - mins(b.starts) || (a.k === 'esc' ? 0 : 1) - (b.k === 'esc' ? 0 : 1);   // by the clock, ours and everybody else's alike
const title = i => i.k === 'esc' ? String(i.title || '').split('·').pop().trim() : i.title;
const place = i => [i.place, i.area && !String(i.place || '').includes(i.area) ? i.area : ''].filter(Boolean).join(', ');
/* What isn't announced shows as TBA everywhere. The database keeps it blank, so nothing has to be cleaned up when the real detail comes out, and TBA times go last in the day. */
const known = v => { const s = String(v || '').trim(); return /^(tb[acd]|unknown|unsure|n\/?a|none|not (yet )?(sure|known|announced|confirmed)( yet)?|to be (announced|confirmed)|[?.\s-]*)$/i.test(s) ? '' : s; };
/* A cost we couldn't find isn't the same as one that hasn't been set. TBA only when the organiser says TBA. Otherwise it says where to look. [on a card with a Cost label, on its own] */
const tba = v => /^\s*(tb[acd]|to be (announced|confirmed))\s*$/i.test(v || '');
const cost = (i, own) => known(i.price) || (tba(i.price) ? own ? 'Cost TBA' : 'TBA' : i.link && !i.dead ? own ? 'Cost on their page' : 'On the organiser\'s page' : own ? 'Ask about the cost' : 'Ask the organiser'), told = x => !/^(Cost TBA|Cost on their page|Ask about the cost)$/.test(x);
const time = i => known(i.starts) || 'Time TBA', spot = i => known(i.place) ? place(i) : known(i.area) ? i.area + ', place TBA' : 'Place TBA';
const line = i => !known(i.starts) && !known(i.place) && !known(i.area) ? 'Time and place TBA' : time(i) + '\u00a0· ' + spot(i);
const free = i => /\bfree\b/i.test(i.price || '') && !/\$\s*[1-9]/.test(i.price);   // "TT$100, free under 12" isn't free
/* items: { k:'esc'|'out', id, title, date, end, starts, place, area, cat, price, by, link, off, checked } */
function split(items, today, r) { const [a, b] = r || range(today), live = items.filter(i => (i.end || i.date) >= today).sort(order);
  return { from: a, to: b, now: live.filter(i => i.date <= b && (i.end || i.date) >= a), next: live.filter(i => i.date > b && !i.off) }; }
const day = (s, o) => noon(s).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' });
const span = (a, b) => a === b ? day(a) : noon(a).getMonth() === noon(b).getMonth() ? `${noon(a).getDate()} to ${day(b, { day: 'numeric', month: 'long' })}` : `${day(a, { day: 'numeric', month: 'short' })} to ${day(b, { day: 'numeric', month: 'short' })}`;
/* the message people send to a friend or a group */
function share(s, name) { const L = (s.now.length ? s.now : s.next.slice(0, 5)).filter(i => !i.off).slice(0, 8);
  return `${s.now.length ? (name || 'This weekend') + ' in T&T' : 'Coming up in T&T'}\n\n${L.map(i => `${day(i.date)}, ${time(i)}\n${title(i)}, ${spot(i)}${[...facts(i, ttDay()).filter(told), { full: 'Booked out', closed: 'Sign-up closed' }[sign(i, ttDay())]].filter(Boolean).map((x, n) => (n ? ', ' : '\n') + x).join('')}`).join('\n\n')}\n\nWhich one are we doing?`; }
/* who it suits: the labels staff tick, and the short words on the filter buttons */
const TAGS = { first: ['First-timers welcome', 'First-timers'], walk: ['Walkers welcome', 'Walkers'], kids: ['Kids welcome', 'Kids'], dogs: ['Dogs welcome', 'Dogs'], wheels: ['Wheelchair friendly', 'Wheelchair friendly'] };
const AREAS = ['Port of Spain and west', 'East-West Corridor', 'East', 'Central', 'South', 'Tobago'];
const late = i => { const m = mins(i.starts); return m >= 720 && m < 9999; };
const FILTERS = { free: ['Free', free], late: ['After midday', late], ...Object.fromEntries(Object.entries(TAGS).map(([k, v]) => [k, [v[1], i => (i.tags || []).includes(k)]])) };
/* which of the eight interests from sign-up an event belongs to; one event can be more than one ("Mud Volcano and Beach Hike") */
const INT = { run: ['Runs & 5Ks'], hike: ['Hikes', 'Exploring T&T'], ride: ['Cycling'], swim: ['Swimming'], fitness: ['Fitness classes'], sport: ['Sports & games'], wellness: [] };
const ints = i => { const c = i.cat === 'race' ? 'run' : i.cat === 'challenge' ? 'fitness' : i.cat, t = title(i) || '', b = /\bbeach/i.test(t), r = INT[c] || (b && !/\btour\b|\bcaves?\b|heritage|treasure/i.test(t) ? [] : ['Exploring T&T']);
  return [...new Set([...r, ...(b && c !== 'run' && c !== 'swim' ? ['Beach days'] : []), ...(c === 'wellness' && /yoga|pilates|dance|stretch|aerobic|class/i.test(t) ? ['Fitness classes'] : []), ...(c === 'ride' && /\b(trail )?run\b/i.test(t + ' ' + (i.note || '')) ? ['Runs & 5Ks'] : [])])]; };
const suits = i => (i.tags || []).filter(t => TAGS[t]).map(t => TAGS[t][0]);
const closes = (i, today) => i.closes && i.closes >= today ? (i.closes === today ? 'Sign-up closes today' : 'Sign-up closes ' + day(i.closes)) : '';
/* one tap into the phone's own calendar, and directions to the door */
const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
function times(i) { const m = mins(i.starts), end = i.end && i.end > i.date ? i.end : null; if (m >= 9999 || end) return { all: 1, a: i.date.replace(/-/g, ''), b: add(end || i.date, 1).replace(/-/g, '') }; const s = new Date(i.date + 'T00:00:00-04:00').getTime() + m * 6e4; return { a: z(new Date(s)), b: z(new Date(s + 72e5)) }; }
const where = i => [i.place, i.area && !String(i.place || '').includes(i.area) ? i.area : '', 'Trinidad and Tobago'].filter(Boolean).join(', ');
const about = (i, link) => (known(i.starts) && known(i.place) ? '' : `${!known(i.starts) ? 'Time' : 'Place'}${!known(i.starts) && !known(i.place) ? ' and place' : ''} TBA when this was saved. Check before you go.\n`) + (link || url);
const gcal = (i, link) => { const t = times(i); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(i)) + '&dates=' + t.a + '/' + t.b + '&location=' + encodeURIComponent(where(i)) + '&details=' + encodeURIComponent(about(i, link)); };
const ics = (i, link) => { const t = times(i), e = v => String(v).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'), d = t.all ? ';VALUE=DATE:' : ':'; return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escapaid//Active Weekend//EN', 'BEGIN:VEVENT', 'UID:' + i.id + '@escapaid.app', 'DTSTAMP:' + z(new Date()), 'DTSTART' + d + t.a, 'DTEND' + d + t.b, 'SUMMARY:' + e(title(i)), 'LOCATION:' + e(where(i)), 'DESCRIPTION:' + e(about(i, link)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); };
const maps = i => i.place ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(where(i)) : '';
const url = 'https://escapaid.app/weekend/';
/* is sign-up open? It turns itself off the day after it closes. Staff can also say so when they check the organiser's page (Staff, Calendar): that's kept as the first words of the note, so an old copy of the app still reads properly.
   Nobody has told us? Then it says nothing, it never guesses. */
const SIGNS = { open: 'Sign-up open', closed: 'Sign-up closed', full: 'Booked out' }, SIGNRE = /^\s*(booked out|sold out|sign-?up (?:is )?closed|sign-?up (?:is )?open)\s*(?:[.!]\s*|$)/i;
const sign = (i, today) => { if (i.auto) return i.auto; const m = SIGNRE.exec(i.note || ''), w = m ? m[1].toLowerCase() : '', c = i.closes || i.closes_on || ''; return /out$/.test(w) ? 'full' : /closed$/.test(w) || i.shut || (c && c < today) ? 'closed' : /open$/.test(w) || c ? 'open' : ''; };
/* what somebody decides on, after what, when and where: what it costs, and how long they have to sign up. Closed and booked out are said by the label instead */
const facts = (i, today) => { const c = i.closes || i.closes_on || '', s = sign(i, today); return [i.k === 'esc' ? known(i.price) : cost(i, 1), s !== 'open' ? '' : c >= today ? (c === today ? 'Sign up today' : 'Sign up by\u00a0' + day(c).replace(/ /g, '\u00a0')) : 'Sign-up open'].filter(Boolean); };
const noteOf = n => String(n || '').replace(SIGNRE, '').trim(), signed = (n, k) => [SIGNS[k] && SIGNS[k] + '.', noteOf(n)].filter(Boolean).join(' ').slice(0, 280);
/* ---- the daily check, by itself ----
   Once a day (not Saturdays) every organiser's page due a look is read, and what it said goes in one file. The app reads that file, so sign-up closing, filling up or opening again, a new closing day and the "last checked" date all change here without anybody pressing anything.
   Whoever looked last wins: if staff checked an event on the same day or later, what staff said stands. A missing or broken file changes nothing. Everything else on an event (day, time, place, price, cancelled) still waits for a person. */
const FEED = 'https://raw.githubusercontent.com/HOFCLUB/check/calendar-feed/events.json', DAY = /^20\d\d-\d\d-\d\d$/, low = s => String(s || '').trim().toLowerCase();
/* The organiser moved their page: the old link comes with the new one. It's swapped by itself only when both are on the same website, and never on a site where anybody can make a page, so a wrong or bad address can't slip in. Everything else about a link waits for staff.
   dead: their page is gone and nobody has found the new one. The button comes off, so nobody lands on "page not found" */
const HTTPS = /^https:\/\/[^\s"'<>]{4,290}$/, ANY = /(^|\.)(google\.com|forms\.gle|goo\.gl|bit\.ly|linktr\.ee|instagram\.com|facebook\.com|fb\.me|wa\.me|whatsapp\.com|canva\.site|wixsite\.com|jotform\.com|github\.io)$/;
const site = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }, moved = (a, b) => HTTPS.test(a) && HTTPS.test(b) && a !== b && !!site(a) && site(a) === site(b) && !ANY.test(site(a));
const linkNews = e => { const w = e.was && typeof e.was === 'object' && typeof e.was.link === 'string' ? e.was.link : ''; return { ...(w && moved(w, e.link) ? { w, n: e.link } : {}), ...(typeof e.dead === 'string' && HTTPS.test(e.dead) ? { d: e.dead } : {}) }; };
function readDaily(d) { const M = {}, t = ttDay(); if (d && Array.isArray(d.events)) d.events.slice(0, 500).forEach(e => { if (!e || typeof e.title !== 'string' || !DAY.test(e.date)) return; const lk = linkNews(e), has = lk.n || lk.d; if (!DAY.test(e.checked) || e.checked > t || e.ask) { if (has) M[low(e.title) + '|' + e.date] = { c: '', ...lk }; return; } M[low(e.title) + '|' + e.date] = { c: e.checked, s: SIGNS[e.signup] ? e.signup : '', o: DAY.test(e.closes_on) && e.closes_on <= e.date ? e.closes_on : '', h: e.status === 'cancelled' || !!e.was && typeof e.was === 'object' && Object.keys(e.was).length > 0, ...lk }; }); return M; }
const kept = () => { try { const k = JSON.parse(localStorage.getItem('wk_daily') || '0'); return k && Date.now() - k.ok < 5 * 864e5 ? k : null; } catch (e) { return null; } };
async function daily(force) { const k = kept(); if (k && !force && Date.now() - k.at < 18e5) return k.m; try { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000), r = await fetch(FEED + '?t=' + Math.floor(Date.now() / 6e5), { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw 0; const m = readDaily(await r.json()); clearTimeout(t); try { localStorage.setItem('wk_daily', JSON.stringify({ at: Date.now(), ok: Date.now(), m })); } catch (e) {} return m; } catch (e) { const m = k ? k.m : {}; try { localStorage.setItem('wk_daily', JSON.stringify({ at: Date.now(), ok: k ? k.ok : Date.now(), m })); } catch (e2) {} return m; } }
/* h: the page also said something moved, which waits for staff. So the sign-up news shows, but "last checked" doesn't, because what we show isn't right yet */
/* puts it on a list of events, ours (closes_on, checked_at) or the open page's (closes, checked). Says how many changed */
function fresh(list, m) { let n = 0; (list || []).forEach(l => { const e = m && m[low(l.title) + '|' + l.date], mine = String(l.checked_at || l.checked || '').slice(0, 10); if (!e) return; if (e.n && l.link === e.w) { l.link = e.n; n++; } if (e.d && l.link === e.d) { l.link = ''; l.dead = true; n++; } if (e.c <= mine) return; const was = [l.auto, l.closes_on || l.closes, mine].join(); if (e.h) {} else if ('checked_at' in l) l.checked_at = e.c + 'T16:00:00Z'; else l.checked = e.c; if (e.s) l.auto = e.s; if (e.o) { if ('closes_on' in l) l.closes_on = e.o; else l.closes = e.o; if (!e.s) l.auto = ''; } else if (e.s === 'open' && (l.closes_on || l.closes || '9') < ttDay()) { if ('closes_on' in l) l.closes_on = null; else l.closes = ''; } if ([l.auto, l.closes_on || l.closes, e.c].join() !== was) n++; }); return n; }
/* a date inside a sentence, the way people say it: the 5th of December */
const said = s => { const n = +String(s).slice(8), e = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; return `the\u00a0${n}${e}\u00a0of\u00a0${day(s, { month: 'long' })}`; };
const lastChecked = items => items.map(i => i.checked).filter(Boolean).sort()[0] || null;   // the oldest date on the list, so it never sounds fresher than it is
return { moved, cost, tba, esc, range, split, share, title, place, known, time, spot, line, free, day, span, add, ttDay, said, daily, fresh, kept, readDaily, sign, facts, SIGNS, noteOf, signed, lastChecked, mins, url, TAGS, AREAS, FILTERS, ints, suits, closes, gcal, ics, maps };
})();
