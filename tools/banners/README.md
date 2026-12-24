# Event banners
Nine painted, moving scenes, one for each kind of event, each in three lights (morning, golden hour, night). All drawn by code here; nothing is stock or copied.

- `scenes-src.js` the paintings: what is in each scene and how each part moves
- `paint.js` the tools: skies, hills, palms, water
- `people/` the people (see below). `figs.js` hands them to the paintings
- `scenes.css` the movement (copied into app.css)
- `runtime.js` becomes `/scenes.js`, which the app loads. People play on small canvases, one drawing at a time; everything else moves with transform and opacity
- Look while painting: `node tools/banners/look.js "() => viewAll('swim')" out.png`
- Build: `sh tools/banners/people/all.sh`, then `node tools/banners/build.js` (or `build.js swim` for one). Needs Playwright, gcc and Python with Pillow
- New art for a scene that is already live: change DIR to art/b3 in build.js and write.js, so phones fetch it

## The people
Flat colour, one crisp shadow shape with a dry-brush edge, a thin line where one limb crosses another, a rim of light from the sun side. Small heads, broad shoulders, strong legs. Never shiny, never 3D looking.
- `cast.js` who they are. Every scene has its own people: no face is used twice
- `moves.js` running, walking and front crawl, joint by joint. The running stride was measured frame by frame from real runners; the landing foot is pinned to the ground. `figures.js` everything else and which scene uses what
- `body.js` how a body is built and dressed. `hair.js` how loose hair hangs: each lock has weight, rests on the head, neck and back, and trails only when the person is moving. `ink.js` how it is lit and inked. `solid.c` works out which limb is in front
- One person: `node tools/banners/people/make.js run-a`. Check them: `python3 tools/banners/people/sheet.py out.png gold 0,.25,.5,.75 run-a`
- Each runner's stride is sized to the speed of the road (`ROAD` in figures.js, 250 a second = the road's `loop:2.4`). Change one and change the other, or they skate
- Loops last a whole number of screen beats a drawing (2 or 3 sixtieths of a second), so movement never stutters
- Sport is two sides squared up, low and bouncing, with no ball, so it is any sport. Fitness is a coached session: the coach is two drawings taking turns (`d-paceA` walks, `d-paceB` stands and directs) and the walk covers exactly the ground his steps do (120 units in 1.68 s)
- Faces: a brow, a small eye, a line for the mouth. Expressions fit what they are doing (`face` in figures.js). No grins

Rules: one thing happening, a camera that moves, dark shapes close to the lens. No place names, logos, dates or one-off details, so it fits any event of its kind. The main person sits near the middle; the focus point in runtime.js keeps them in frame in narrow boxes.
