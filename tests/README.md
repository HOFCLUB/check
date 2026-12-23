# App checks
From the repo folder:  `python3 -m http.server 8765 &`  then  `mkdir -p tests/out && for t in boot safe weekend day tiles plan plan12 feed flag send brk deep offline; do echo "== $t"; node tests/$t.js; done`

- boot: first open, saved view, slow network, no network, signed out elsewhere
- safe: report, block, unblock, delete account, my data, staff safety inbox, backup
- weekend: the This weekend panel, sharing, staff "last checked"
- plan: filters, saved plans, private note, Crew going, did you go, add to calendar, directions, and the whole Staff calendar (edit, batch, undo, controls), under-18 rule
- send: sending an event in (organiser or spotted), the flyer, "we already have it", Staff › Sent in and Numbers, and that nothing shows before patch 33
- brk: every tab on six screen sizes, big text, rotation, very long names, code typed into names
- deep: a shared link still opens the right day after signing in
- offline: the real service worker with the server off, slow, and on Cloudflare-style addresses
All data is made up. Nothing here talks to the live database.
