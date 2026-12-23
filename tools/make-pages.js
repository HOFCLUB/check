/* Builds the public pages from one place. Run it after changing docs.js or this file:  node tools/make-pages.js
   Makes: weekend/ privacy/ rules/ support/ delete-account/   (the words for privacy and rules come from docs.js, the same words the app shows) */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.window = {}; eval(fs.readFileSync(path.join(root, 'docs.js'), 'utf8')); const D = window.ESC_DOCS;
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8'), KEY = /sb_publishable_[\w-]+/.exec(app)[0], SB = 'https://spzynrujiehnarhvolzf.supabase.co';
const mark = /<symbol id="escMark"[^>]*>([\s\S]*?)<\/symbol>/.exec(fs.readFileSync(path.join(root, 'index.html'), 'utf8'))[1];
const WAVE = eval(/const WAVE = (\[[^\]]*\])/.exec(fs.readFileSync(path.join(root, 'calendar.js'), 'utf8'))[1]);
const logo = `<svg viewBox="23 17 1957 707" role="img" aria-label="Escapaid">${mark}</svg>`;
const waves = `<svg class="w" viewBox="0 0 380 380" aria-hidden="true"><g fill="none" stroke="#F4FFAE" stroke-width="5">${WAVE.map(p => `<polyline points="${p}"/>`).join('')}</g></svg>`;
const csp = net => `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; ${net ? `connect-src ${SB}; ` : ''}base-uri 'none'; form-action 'none'`;
const head = (t, d, slug, extra = '', net) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp(net)}"><meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${t}</title><meta name="description" content="${d}"><link rel="canonical" href="https://escapaid.app/${slug}/">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="https://escapaid.app/${slug}/"><meta property="og:type" content="website"><meta property="og:site_name" content="Escapaid"><meta property="og:image" content="https://escapaid.app/weekend/share.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#262C02"><link rel="icon" type="image/png" sizes="32x32" href="../icons/favicon-32.png?v=2"><link rel="apple-touch-icon" href="../icons/icon-180.png">${extra}
<link rel="stylesheet" href="../fonts.css?v=1"><link rel="stylesheet" href="../page.css?v=2"></head>`;
const foot = `<footer class="foot"><a href="../weekend/">This weekend</a><a href="../support/">Support</a><a href="../privacy/">Privacy</a><a href="../rules/">Community rules</a><a href="../delete-account/">Delete account</a><span>Escapaid Health and Wellness Ltd, Trinidad and Tobago</span></footer>`;
const out = (slug, html) => { fs.mkdirSync(path.join(root, slug), { recursive: true }); fs.writeFileSync(path.join(root, slug, 'index.html'), html + '\n'); console.log('made', slug + '/'); };
const info = (slug, title, desc, body) => out(slug, `${head(title + ' · Escapaid', desc, slug)}<body><main class="in doc"><div class="bar"><a href="../">${logo}</a></div>${body}${foot}</main></body></html>`);
const lift = h => h.replace(/<h3>/g, '<h2>').replace(/<\/h3>/g, '</h2>').replace(/<h2>([^<]*)<\/h2>/, '<h1>$1</h1>');   // the page's first heading is the title

out('weekend', `${head('This weekend in T&amp;T · Escapaid', 'Hikes, runs, rides and more happening this weekend across Trinidad and Tobago.', 'weekend', `<meta name="escapaid-key" content="${KEY}">`, true)}<body>
<header class="hero">${waves}<div class="in"><div class="bar"><a href="../">${logo}</a><a class="open" href="../?go=cal&from=w">Open the app</a></div><h1>The active weekend</h1><p id="intro">What's on around T&amp;T, <span id="when" style="white-space:nowrap">this weekend</span>. Hikes, runs, rides and more. Pick one and bring somebody.</p></div></header>
<main class="in"><div class="fl" id="fl" role="group" aria-label="Show" hidden></div><div id="list" aria-live="polite"><p>Loading the list…</p></div>
<section class="box"><h2>Don't just see it. Plan it.</h2><ul class="why"><li><b>Save what you like</b><span>Add a private note: who's coming, what to bring, where to meet.</span></li><li><b>Know who's going</b><span>Let your Crew see your plans, and see theirs. Only people you both follow.</span></li><li><b>Find what suits you</b><span>By area, first-timers, kids welcome, free, or anything after midday.</span></li><li><b>Keep it all together</b><span>Into your phone's calendar in one tap, with directions to the door.</span></li></ul><a class="btn go wide" href="../?go=cal&from=w">Join Escapaid, it's free</a></section>
<div class="act"><button class="btn" id="share" hidden>Send this to a friend</button></div>
<section class="box"><h2>Hosting something?</h2><p>If you run a hike, a 5K, a ride or a class, we'll list it here for free. Send it in the app and you'll see how many people save it and tap through to you.</p><a class="btn" href="../?go=tip&mine=1&from=w">List your event free</a> <a class="more" href="https://ig.me/m/official.escapaid" target="_blank" rel="noopener">Or message us on Instagram</a></section>
<p class="fine"><span id="ck"></span>Unless it says Escapaid, these events are run by other people. Times and prices can change, so check the organiser's page before you go.</p>${foot}</main>
<noscript><p class="in">Turn on JavaScript to see this weekend's list, or follow @official.escapaid on Instagram.</p></noscript>
<script src="../weekend.js?v=3"></script><script src="page.js?v=4"></script></body></html>`);
info('privacy', 'Privacy notice', 'What the Escapaid app collects, why, who can see it and how to delete it.', lift(D.privacy));
info('rules', 'Community rules', 'How we treat each other on Escapaid.', lift(D.rules) + '<h2>If someone breaks them</h2><p>Open their profile, scroll to the bottom and tap <b>Report or block</b>. The Escapaid team reads every report. We can remove photos, names and bios, and close accounts.</p>');
info('support', 'Support', 'Get help with the Escapaid app.', `<h1>Support</h1><p>Message <a href="https://ig.me/m/official.escapaid">@official.escapaid</a> on Instagram, or email <a href="mailto:escapaid.tt@gmail.com">escapaid.tt@gmail.com</a>.</p>
<h2>I can't sign in</h2><p>On the sign-in screen, tap <b>Forgot password</b> and open the link on the same phone. If you've just signed up, tap the link in your confirmation email first. Check your spam folder too.</p>
<h2>Where's my booking?</h2><p>Me, then <b>Bookings</b>. A booking says it's being checked until we've matched your payment. You can cancel from the same screen.</p>
<h2>Someone is bothering me</h2><p>Open their profile, scroll to the bottom and tap <b>Report or block</b>. If you're in danger, call the police on 999.</p>
<h2>I want to leave</h2><p>You can <a href="../delete-account/">delete your account</a> yourself, any time.</p>`);
info('delete-account', 'Delete your account', 'How to delete your Escapaid account and what happens to your data.', `<h1>Delete your account</h1><p>This is for the Escapaid app, run by Escapaid Health and Wellness Ltd.</p>
<h2>In the app</h2><ol><li>Open Escapaid and go to <b>Me</b>.</li><li>Tap <b>Account</b>, then <b>Delete my account</b>.</li><li>Type your username to confirm.</li></ol><p>It happens straight away and can't be undone. If you have a hike coming up, cancel that booking first.</p>
<h2>Can't get into the app?</h2><p>Email <a href="mailto:escapaid.tt@gmail.com?subject=Delete%20my%20Escapaid%20account">escapaid.tt@gmail.com</a> from the address you signed up with and ask us to delete your account.</p>
<h2>What goes</h2><ul><li>Your name, username, photo, banner, bio, interests, social handles and date of birth</li><li>Your crew, badges, birthday tile and wishes, and saved events</li><li>Contact, emergency, health and food details on past bookings</li><li>Your login</li></ul>
<h2>What we keep, and for how long</h2><p>A short record of payments, check-ins and credits, without your contact or health details, for up to 2 years. We need it for the accounts and to stop fraud. Then it's deleted too.</p>
<h2>HOF members</h2><p>HOF membership is separate from this app. To end it, message <a href="https://ig.me/m/hofclub.official">@hofclub.official</a> on Instagram.</p>`);

/* a page that isn't there */
fs.writeFileSync(path.join(root, '404.html'), `${head('Not here · Escapaid', 'That page isn\'t here.', '').replace(/\.\.\//g, '/').replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">')}<body><main class="in doc"><div class="bar"><a href="/">${logo}</a></div><h1>Wrong trail</h1><p>That page isn't here.</p><p><a class="btn go" href="/">Open Escapaid</a></p>${foot.replace(/\.\.\//g, '/')}</main></body></html>\n`); console.log('made 404.html');
