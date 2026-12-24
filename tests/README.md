# App checks
From the repo folder:  `python3 -m http.server 8765 &`  then  `mkdir -p tests/out && for t in boot safe weekend day tiles plan plan12 feed flag send brk deep extra offline; do echo "== $t"; node tests/$t.js; done`

- boot: first open, saved view, slow network, no network, signed out elsewhere
- safe: report, block, unblock, delete account, my data, staff safety inbox, backup
- weekend: the This weekend panel, sharing, staff "last checked"
- plan: filters, saved plans, private note, Crew going, did you go, add to calendar, directions, and the whole Staff calendar (edit, batch, undo, controls), under-18 rule
- send: sending an event in (organiser or spotted), the flyer, "we already have it", Staff › Sent in and Numbers, and that nothing shows before patch 33
- pick: Help me pick for every interest and time window, kids, cost, areas, any-day ideas, and one banner for each kind of event
- extra: location cards (full screen, album, locked), mission photos (send, approve, ask again), the staff routine, the event editor's card box, and that nothing shows before file 8
- orphan: no word left alone on a line, every screen, five phone widths (`node tests/orphan.js 361` for one)
- brk: every tab on six screen sizes, big text, rotation, very long names, code typed into names
- deep: a shared link still opens the right day after signing in
- offline: the real service worker with the server off, slow, and on Cloudflare-style addresses
`tests/all-events.json` is the real public event list (`python3 tests/tools-events.py <events file>` rebuilds it). `tests/extra-data.json` is what the practice database answers for the new features. Everything else is made up. Nothing here talks to the live database.
