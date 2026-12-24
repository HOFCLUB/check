# Event banners
Nine painted, moving scenes, one for each kind of event, each in three lights (morning, golden hour, night). All drawn by code here; nothing is stock or copied.

- `scenes-src.js` the paintings: what is in each scene and how each part moves
- `paint.js` the tools: skies, hills, palms, water, people that run, walk, ride, swim, jump
- `scenes.css` the movement (copied into app.css)
- `runtime.js` becomes `/scenes.js`, which the app loads
- Look while painting: `node tools/banners/look.js "() => viewAll('swim')" out.png`
- Build: `node tools/banners/build.js` (or `build.js swim` for one). Needs Playwright and Python with Pillow
- New art for a scene that is already live: change DIR to art/b2 in build.js and write.js, so phones fetch it

Rules: one thing happening, a camera that moves, dark shapes close to the lens. No place names, logos, dates or one-off details, so it fits any event of its kind. The main person sits near the middle; the focus point in runtime.js keeps them in frame in narrow boxes.
