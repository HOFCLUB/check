/* Is this link safe to put in front of members? Used by the Send an event form and by the team's To do.
   check(link)  reads the address itself, no internet needed: {ok, url, site} or {ok: false, why}. It never opens the page.
   lookup(site) asks Cloudflare's free malware-blocking lookup about the site's name only: 'bad', 'gone', or '' when there's nothing to say. '' is not a promise that it's safe, so a person still looks. */
window.EscLinks = (() => {
const SHORT = new Set('bit.ly tinyurl.com t.co goo.gl is.gd v.gd ow.ly buff.ly rebrand.ly cutt.ly shorturl.at shorturl.asia rb.gy tiny.cc t.ly bl.ink s.id qr.ae adf.ly lnkd.in soo.gd clck.ru x.gd u.to shorte.st urlz.fr'.split(' '));
const FILE = /\.(apk|xapk|aab|exe|msi|dmg|pkg|ipa|bat|cmd|scr|ps1|vbs|js|jar|iso|img|zip|rar|7z|tar|gz|docm|xlsm|pptm|hta|lnk|mobileconfig)$/i;
/* a name people trust, inside an address that isn't theirs */
const BRAND = { instagram: /(^|\.)instagram\.com$/, facebook: /(^|\.)(facebook|fb)\.com$/, whatsapp: /(^|\.)whatsapp\.com$/, eventbrite: /(^|\.)eventbrite\.(com|co|ca|ie|sg|hk)(\.[a-z]{2})?$/, raceroster: /(^|\.)raceroster\.com$/, islandetickets: /(^|\.)islandetickets\.com$/, escapaid: /(^|\.)escapaid\.app$/, google: /(^|\.)(google|googleapis|withgoogle)\.(com|tt|co\.uk)$/, strava: /(^|\.)strava\.com$/, paypal: /(^|\.)paypal\.com$/ };
const plain = s => s.replace(/0/g, 'o').replace(/[1!|]/g, 'l').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-z]/g, '').replace(/l/g, 'i');
const TRACK = /^(utm_\w+|fbclid|gclid|igsh|igshid|mc_cid|mc_eid|si|ref_src)$/i;
const no = (why, site) => ({ ok: false, why, site: site || '' });
function check(raw) {
  let s = String(raw || '').trim(); if (!s) return no('Add a link.');
  if (/\s/.test(s)) return no('That has a space in it. Paste just the link.');
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:/i.test(s) && !/^[a-z0-9.-]+\.[a-z]{2,}:\d/i.test(s)) return no('That isn\'t a web link. It should start with https://');
  if (!/^https?:/i.test(s)) s = 'https://' + s;
  let u; try { u = new URL(s.replace(/^http:/i, 'https:')); } catch (e) { return no('That link doesn\'t look right. Copy it again from the page.'); }
  const h = u.hostname.toLowerCase().replace(/\.$/, ''), site = h.replace(/^(www|m)\./, '');
  if (u.username || u.password) return no('That link hides where it really goes. Send the event\'s own page.', site);
  if (/^\[|^\d+(\.\d+){3}$/.test(h) || !/\.[a-z][a-z0-9-]+$/.test(h) || /\.(local|localhost|internal|onion)$/.test(h)) return no('That isn\'t a public website. Send the event\'s own page.', site);
  if (u.port) return no('That isn\'t a normal website link. Send the event\'s own page.', site);
  if (/(^|\.)xn--/.test(h)) return no('That address uses look-alike letters. Send the event\'s own page.', site);
  if (SHORT.has(site)) return no('That\'s a shortened link, so nobody can see where it goes. Open it, then copy the full address.', site);
  if (/^chat\.whatsapp\.com$/.test(h)) return no('That\'s a WhatsApp group. Send the event\'s page, or a flyer.', site);
  let end = u.pathname; try { end = decodeURIComponent(end); } catch (e) {} if (FILE.test(end)) return no('That link downloads a file. Send the page it\'s on.', site);
  const words = h.split(/[.-]/).map(plain); for (const k in BRAND) { const b = plain(k); if (!BRAND[k].test(h) && words.some(w => w.includes(b))) return no(`That looks like ${k.charAt(0).toUpperCase() + k.slice(1)}, but it isn't. Check the address.`, site); }
  [...u.searchParams.keys()].forEach(k => { if (TRACK.test(k)) u.searchParams.delete(k); });
  return { ok: true, url: u.href.replace(/\?$/, ''), site };
}
const seen = {};
function lookup(site) {
  if (!site) return Promise.resolve(''); if (seen[site]) return seen[site];
  const c = new AbortController(), t = setTimeout(() => c.abort(), 3500);
  return seen[site] = fetch(`https://security.cloudflare-dns.com/dns-query?name=${encodeURIComponent(site)}&type=A`, { headers: { accept: 'application/dns-json' }, signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then(r => r.ok ? r.json() : null).then(d => !d ? '' : (d.Answer || []).some(a => a.type === 1 && a.data === '0.0.0.0') ? 'bad' : d.Status === 3 ? 'gone' : '').catch(() => { delete seen[site]; return ''; }).finally(() => clearTimeout(t));
}
/* the first web address in some shared text, and what's left as a name */
function find(text) { const m = /https?:\/\/[^\s<>"']+/i.exec(String(text || '')); return m ? m[0].replace(/[).,!]+$/, '') : ''; }
const LOOK = site => `https://transparencyreport.google.com/safe-browsing/search?url=${encodeURIComponent(site)}`;
return { check, lookup, find, LOOK, BAD: 'That site is on a list of harmful sites, so we can\'t take it.', GONE: 'We couldn\'t find that website. Check the address.' };
})();
