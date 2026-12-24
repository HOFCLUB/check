# The moving posters

Every picture on The Active Weekend: people, animals, plants, houses and weather, all drawn as outlines, so they are sharp at any size.

- `node tools/posters/make.js [run-ria ...]` draws people. Poses (`figures.js`, `motion/`) go onto real bodies (`human/`), get dressed, and come out as flat shapes (`trace.py`). Names ending in `-head` are heads that turn by themselves, so people can look at each other and talk.
- `node tools/posters/animals.js [dog ...]` draws the animals, each on its own skeleton.
- `node tools/posters/build.js [run ...]` draws the scenery (one file per scene: `run.js`, `road.js`, `hike.js` ...) and writes `/posters.js` and `/posters.css`.
- `tests/posters.html?k=run,pack&l=day,gold` shows them. `DRAFT=6 OUT=/tmp/x` gives a quick look without touching the real files.
- Who looks at whom, and when they talk, is in each scene's `cast` (`gz`). Things that cross the picture use `go`, things that swim up it use `up`.
- One camera a scene. A person drawn at size `s` stands 70 / s body units away (one person is 100), and the ground passes at the speed their feet really cover. The formula is at the top of `ride.js`, `beach.js`, `hike.js` and `wellness.js`. Keep it and nobody floats, skates or changes size.
- `nature.js` grows the plants: coconut, mangrove, samaan, poui, almond, sea grape, fronds. Use these before drawing a new tree by hand.
- `bike.js` puts hands on handlebars, `motion/crawl.js` is the swim stroke, `motion/clip.js` plays recorded moments (talking, stretching, shifting weight). Hands are placed on the thing they hold, never near it.
- Scenery with a lot of leaves (over about 36 KB) is drawn by the worker onto its own canvas, only the part you can see. `build.js` decides that by itself.
- People files are zipped. Old phones without an unzipper use `vendor/fflate.min.js` (MIT).
- If a picture that is already live changes, move to a new folder (`art/p2`), because phones keep `art/` for good.

## Hands, ground and loops
- `onHip(q, 'R')` lays a hand on the hip; `grab(where, palm, fingers, radius)` holds something round. `human.py` (`pose`, `close`, `oppose`) then moves the wrist and curls each finger until they really touch. `hand: 'point'` points.
- `act: { P, g: [37, 50], k: [[seconds, 'figure', from, to], ...] }` in a cast walks somebody along the ground. `from` and `to` are [across, away] in body sizes, so they shrink as they go off. `cut: 46` stands them in water up to there.
- Beach and Swim repeat every 28.8 seconds: any new speed must divide that. `node tests/loop.js beach swim` says 0.00% when it does.
- Drafts: `DRAFT=4 OUT=/tmp/x node make.js beach-tasha` draws four frames in seconds. The full set takes most of an hour, so run it in the background from a copy of the folder.

## Hair, heads, clothes, joints
- Hair grows from the scalp in strands, never as one shape: `rows`, `braids`, `locs`, `twists`, `braid` (cornrows into a tail), puffs and afros as clumps (`curls`). Styles are in `../banners/people/hair.js`.
- `helmet(s)` and `wrap(s)` in `human.py` are measured to that person's own skull. A helmet's rim sits just above the brow, straps lie on the skin. A wrap is one cloth: close along the hairline, ear free, crown leaning back, one fold crossing at the front.
- A knee never turns backwards: on a straight leg the hips decide where it looks (`kneeWay` in `body.js`, and `poses.js` takes out single slips). The hip stays full in every stride (`fill`).
- Somebody who turns round really turns (`turned` in `clip.js`), at one steady swing.
- `node tests/clip.js` finds anybody cut off by the edge of their own sheet. Give the figure more `h` or `w`.

## Light and shade
- Three lights: `day`, `gold`, `night`. At night the edge of light on people is the moon's, cool, never orange (`cool: 1`).
- A shadow is the person's own outline, and a deeper shade of what it lies on. For a mat or a towel, list it in the scene's `on`.
- A tree's head is clumps on clumps with broken edges (`mass` in `hike.js`, `shelf` in `nature.js`). Few single leaves: they weigh more than they show.

## Thanks to
- Bodies: [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and targets, CC0.
- Movement: strides learnt from the Carnegie Mellon Graphics Lab motion capture database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217 ([BVH files](https://github.com/una-dinosauria/cmu-mocap)), free for commercial use.
- Everything else (clothes, hair, casting, animals, plants, houses, light, code) is Escapaid's own.
- [anatomy-guard](https://github.com/abdouldotdev/anatomy-guard) (MIT) and [figure-drawing](https://github.com/2MeterScale/figure-drawing) for how hands grip, wrists bend and hair falls. Rules read, no code used.
