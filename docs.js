/* Escapaid app texts: privacy notice, age rule, community rules (draft v1, 3 Dec 2026; birthdays added 16 Dec; safety, delete and data download 23 Dec 2026) */
window.ESC_DOCS = (() => {
  const CONTACT = 'escapaid.tt@gmail.com or @official.escapaid on Instagram';
  const contact = CONTACT ? `Contact: ${CONTACT}.` : 'Contact details will be added here before public launch.';
  const privacy = `
<h2>Privacy notice</h2>
<p><b>Who we are.</b> The Escapaid app is run by Escapaid Health and Wellness Ltd, Trinidad and Tobago. ${contact}</p>
<h3>What we collect, and why</h3>
<table><tr><th>What</th><th>Why</th></tr>
<tr><td>Name, display name, email, date of birth</td><td>To create and protect your account and apply the age rule</td></tr>
<tr><td>Profile photo, banner, bio, social handles, interests</td><td>To show your Roamer profile, if you choose to add them. Interests on public profiles also help suggest Roamers who are into the same things</td></tr>
<tr><td>How often you like to get out (from the welcome)</td><td>To help us plan events and future suggestions. Never shown on your profile</td></tr>
<tr><td>Your birthday (the day and month from your date of birth), your birthday tile choices, the birthday mood you write and birthday wishes</td><td>To show your birthday on the Escapaid calendar and let Roamers celebrate you. On unless you turn it off in Me, under Your birthday tile. Your birth year and age are never shown</td></tr>
<tr><td>Events you send us, and any flyer you add</td><td>To check the event and put it on the calendar. Only you and the team can open the flyer, and we delete it once it's checked</td></tr>
<tr><td>Mission photos</td><td>So the Escapaid team can check a mission you say you finished. Only you and the team can open them. We delete each one once it's checked, unless you ticked that Escapaid can share it (18 and over)</td></tr>
<tr><td>Days you open the calendar</td><td>To count how many people use it and come back. We store the day, not what you looked at. The open weekend page only keeps totals and stores nothing about visitors</td></tr>
<tr><td>Featured events, and the Get featured page</td><td>To tell hosts how many people saw their event, and to see how many hosts are interested. Totals only, never who. If you ask us to tell you when Featured opens, we keep that until you take it back or delete your account</td></tr>
<tr><td>Postcards: your photos, your line, the place, the day and what you did</td><td>To show them to the people you picked: your followers, or everybody 18 and over on Escapaid if your profile is public. We take out where and when a photo was taken before it leaves your phone. Take one down and its photos, high fives and answers go too</td></tr>
<tr><td>High Fives, ready-made answers, follows, and when you last opened Activity</td><td>To run the community features you use, and to show you who followed, high-fived or wished you</td></tr>
<tr><td>Event bookings, check-ins, stamps, Wild Cards, trades, credits</td><td>To run your Trail Card, collection and rewards, and to stop fraud</td></tr>
<tr><td>Booking details: WhatsApp, emergency contact, swimming ability, food allergies, health notes, payment receipt</td><td>To keep you safe on the day, make your trail box and confirm your payment. Only the Escapaid team running the event can see them</td></tr>
<tr><td>Events you save, your note on them, whether you went, and whether your Crew can see you're going</td><td>To keep your plans and remind you. Your note isn't shown to anyone in the app. Going is private unless you turn it on for that event, and then only people you follow who follow you back can see it (18 and over)</td></tr>
<tr><td>Your map, diary and Roambook: places, dates, photos, videos, stickers, notes, who was there and links you add</td><td>To keep your own record of where you've been and where you want to go. Only you can see it in the app, not even the team can open it. A copy stays on your phone so it works without a signal</td></tr>
<tr><td>Where you are, only if you say yes when your phone asks</td><td>To show you on your own map and how far a place is. It stays on your phone and isn't sent to us</td></tr>
<tr><td>Your home, only if you save it on the map</td><td>To show how far things are and to start directions from there. It stays on that phone, we never get it, and signing out removes it. If you tap directions from home, that point opens in Google Maps</td></tr>
<tr><td>Islands you vote for and mistakes you report on the map</td><td>To decide what we map next and to fix it</td></tr>
<tr><td>Basic app activity (screens opened, features used)</td><td>To build your Roamer Signature and Season Wrapped, and to fix problems</td></tr></table>
<h3>What we don't do</h3>
<ul><li>We don't sell your data.</li><li>We don't track your live location. Your map only holds places you add yourself, hikes you were checked in at and events you said you went to.</li>
<li>We never show your phone number, check-in QR code or exact private locations publicly, including on share cards.</li><li>We don't use your data for outside advertising.</li></ul>
<h3>Who can see what</h3>
<ul><li>You choose whether your profile and posts are public or private. You can change this any time in Me. Your map, diary and Roambook are always private.</li>
<li>Your birthday shows on the Escapaid calendar as the day and month only, unless you turn it off. If your profile is private (18 and over), only followers you approve see it. Wishes are preset taps between Roamers 18 and over.</li>
<li>Followers 18 and over can see your moments: hikes you finish, badges, and Legendary or Holo cards from the last three weeks. If your profile is private, only the followers you approved can. A plan only shows if you turned your Crew on for it and you follow each other. You can hide your moments in Me, under Notifications.</li>
<li>Escapaid staff can see your account and activity only to run events, verify check-ins, handle reports and keep the app safe.</li>
<li>Our app is hosted with a cloud provider (Supabase) that stores the data for us under contract.</li></ul>
<h3>Photos and posts</h3>
<ul><li>Only post photos you have the right to share.</li><li>Ask before posting photos of other people, and never post photos of children who aren't yours.</li>
<li>We may remove content that breaks our community rules.</li><li>You can report a postcard from the three dots on it. If two people report one, or one report is about a child, it comes down until our team has looked.</li><li>You can report or block any Roamer from the bottom of their profile. Reports go to the Escapaid team, and we don't say who sent them.</li></ul>
<h3>Your choices</h3>
<ul><li>You can edit your profile, download your data and delete your account in the app: Me, then Account. If you can't get in, contact us and we'll do it for you.</li>
<li>Deleting your account removes your profile, posts, photos, map, diary and Roambook, and closes your login. We keep a minimal record of payments, check-ins and credit transactions for up to 2 years for audit and fraud prevention, without your contact or health details, then delete it.</li></ul>
<p><b>Security.</b> Data is encrypted in transit. Valuable actions like check-ins, packs, trades and credits are verified on our server and logged. The app keeps a copy of your own latest screens on your phone so it opens without a signal, and clears it when you sign out.</p>
<p><b>Changes.</b> If we change this notice, we'll tell you in the app before the change takes effect.</p>
<h3>Age rule</h3>
<ul><li><b>Under 13:</b> no account. Children can still join Escapaid activities with a parent or guardian under that adult's booking.</li>
<li><b>13 to 17:</b> an account with a parent or guardian's consent. The profile is private, posts never appear in the public feed, map pins are always private and trading is off. Their birthday shows on the Escapaid calendar with first name, last initial and photo only, unless turned off. They can't be followed, their moments aren't shown to anyone, and they can't send or receive birthday wishes or high fives. Activities still need a signed guardian consent form.</li>
<li><b>18 and over:</b> full account.</li><li>Date of birth is asked once at sign-up and used to apply these rules and to show your birthday on the calendar. Your birth year and age are never shown, and you can turn the birthday off.</li></ul>`;
  const rules = `
<h2>Community rules</h2>
<ol><li>Be kind. No harassment, hate or bullying.</li><li>Keep it outdoors and real: hikes, nature, fitness, travel.</li>
<li>No selling Wild Cards or credits, and no spam.</li><li>Respect nature: never post the location of nests, rare animals or protected plants.</li>
<li>Respect privacy: no other people's phone numbers or addresses, and ask before posting people.</li></ol>`;
  return { privacy, rules };
})();
