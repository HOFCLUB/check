# The moving posters

Every moving picture on The Active Weekend and on event cards: people, animals, plants, houses and weather, all drawn as outlines. The phone draws them live, 60 pictures a second, from the same outlines as the still you see first. Only a phone that is too slow for that plays a film of the scene instead, recorded from the same drawings.

## What somebody sees, in order
1. **The still** (`art/f1/<scene>-<light>.txt`, drawn by a worker in `/films.js`). It is there before anything moves, sharp on every screen. If even that isn't ready after half a second, the Escapaid mark shows until it is.
2. **The live drawing** (`/live.js`, a second worker, one canvas a panel) is made ready underneath, starts in exactly the pose of the still, and the still melts away over a quarter of a second while nothing moves. Nothing changes size, sharpness or place while anybody is looking.
3. **The film** (`<scene>-<light>-l.mp4`, `-m`, `-b`), only when live is too slow, on an old browser, or when a file is missing. It also starts in the pose of the still.
4. **Just the still** when somebody asked for less motion, is saving data, has a slow line, or the device says it can't play that film smoothly.

Sharp and moving, or sharp and still (Njanu, 25 Dec 2026). There is never a poorer version in between. If something stutters for two seconds, film or live, the still melts back over it in a second and stays (`settle` in `/films.js`). After a film has stuttered, that device gets stills only for a day (`cp_g`).

## How the live drawing keeps up
- Scenery that doesn't move is painted once at the screen's own dots and then only laid down. Only people and what moves are drawn afresh. Small birds, far trees and small things on the ground are kept as pictures or go down together as one shape. Things nobody can see are not drawn.
- Before a scene starts, the worker draws a few pictures nobody sees and works out what one costs (`trial`): one picture against a few, so what asking costs doesn't count, and never the first ones, which bring everything in. Under 24 thousandths of a second it is drawn live.
- **A busy phone gets fewer pictures a second, never a stop:** 60, then 40, then 30, and back up after a calm while (`step`, `pace`). Same drawing, same moment, so nobody sees it change.
- Getting the next scene ready goes in tiny pieces between the pictures of the one you are watching (`run`, `after`, `settle`).
- A scene that fails on two visits in a row is a film for three days (`cp_d` in the phone's storage), then gets another chance. Each scene answers for itself. A file that didn't arrive is never held against the phone.
- At most two play and three are kept ready.
- Try it on a real phone, with a video playing on top. This computer has no graphics chip and says nothing about speed.

## From a drawing to the app
1. Draw or change something (below), then `node tools/posters/build.js`. Look at it: `python3 -m http.server 8765` in the repo, then `localhost:8765/tests/posters.html?k=hike&l=day`.
2. People go to `art/v1`, finely drawn: `OUT=$PWD/art/v1 node tools/posters/make.js explore-boy:120`. How many drawings each one gets is in `hi.sh`. Copy them to `tests/out/hi` too, for the stills and films.
3. `node tools/posters/live-build.js` puts `/live.js` together from `tools/posters/live.js` and writes the scenery to `art/v1`. Never edit `/live.js` itself.
4. `BIN=tests/out/hi DPR=4 WAIT=2500 node tools/posters/vector.js explore` writes the stills of that scene.
5. Then put `art/p1` back (`git checkout art/p1; git clean -f art/p1`): it belongs to older copies of the app.
6. Films: `BIN=tests/out/hi node tools/posters/film.js hike day /some/folder` (5 to 15 minutes a scene and light), then `bash tools/posters/pack.sh /some/folder/hike-day.mkv hike-day 662`. 662 is how many pictures are in that loop (`TIMES` in `film.js`). All 33 take 17 minutes on GitHub's computers.
7. Checks: `tests/handover.js` (nobody can see the still hand over), `tests/live.js` (live and film are the same picture), `tests/live-use.js` (how it behaves on a page), `tests/films.js`, `tests/dups.py` (no picture twice), `tests/seam.py`, `tests/steps.js`, `tests/pops.js`.
- **A file that has been live never changes under the same name.** Phones keep it for good. Use a new folder and change `DIR` or `art/v1/` in `/films.js`.
- Film sizes (`SZ` in `/films.js`): `l` the whole scene, `m` the middle of it for upright boxes, `b` small, for banners, where it is as sharp as the screen.
- iPhones and iPads: films are laid end to end from iOS 17.1. Before that `whole` in `/films.js` turns the film into an ordinary one on the phone. Try it on Apple's engine (WebKitGTK), not only on Chrome.
- Keep all films together under about 500 MB: GitHub's limit for the whole site is 1 GB.

## The tools
- `node tools/posters/make.js [run-ria ...]` draws people. Poses (`figures.js`, `motion/`) go onto real bodies (`human/`), get dressed, and come out as flat shapes (`trace.py`). Names ending in `-head` are heads that turn by themselves, so people can look at each other and talk.
- `node tools/posters/animals.js [dog ...]` draws the animals, each on its own skeleton.
- `node tools/posters/build.js [run ...]` draws the scenery (one file per scene: `run.js`, `road.js`, `hike.js` ...) and puts it all together in `tools/posters/out`, only for looking and filming.
- `tests/posters.html?k=run,pack&l=day,gold` shows them. `DRAFT=6 OUT=/tmp/x` gives a quick look without touching the real files.
- Who looks at whom, and when they talk, is in each scene's `cast` (`gz`). Things that cross the picture use `go`, things that swim up it use `up`.
- One camera a scene. A person drawn at size `s` stands 70 / s body units away (one person is 100), and the ground passes at the speed their feet really cover. The formula is at the top of `ride.js`, `beach.js`, `hike.js` and `wellness.js`. Keep it and nobody floats, skates or changes size.
- `nature.js` grows the plants: coconut, mangrove, samaan, poui, almond, sea grape, fronds. Use these before drawing a new tree by hand.
- `bike.js` puts hands on handlebars, `motion/crawl.js` is the swim stroke, `motion/clip.js` plays recorded moments (talking, stretching, shifting weight). Hands are placed on the thing they hold, never near it.
- Scenery with a lot of leaves (over about 36 KB) is drawn by the worker onto its own canvas, only the part you can see. `build.js` decides that by itself.
- People files are zipped. Old phones without an unzipper use `vendor/fflate.min.js` (MIT).

## Hands, ground and loops
- `onHip(q, 'R')` lays a hand on the hip; `grab(where, palm, fingers, radius)` holds something round. `human.py` (`pose`, `close`, `oppose`) then moves the wrist and curls each finger until they really touch. `hand: 'point'` points.
- `act: { P, g: [37, 50], k: [[seconds, 'figure', from, to], ...] }` in a cast walks somebody along the ground. `from` and `to` are [across, away] in body sizes, so they shrink as they go off. `cut: 46` stands them in water up to there.
- Beach and Swim repeat every 28.8 seconds: any new speed must divide that. `node tests/loop.js beach swim` says 0.00% when it does.
- Drafts: `DRAFT=4 OUT=/tmp/x node make.js beach-tasha` draws four frames in seconds. The full set takes most of an hour, so run it in the background from a copy of the folder.

## Movement
- Frame rates are 30 or 60 a second, nothing in between: a screen shows 60, and 24 or 40 land unevenly on it and look like a stutter. Anybody who travels over the ground is drawn at 60, so a planted foot never shivers. Something that goes one way and back (a squat, a push-up, a look) is one sweep of drawings, and the player times it (`TM` in `runtime.js`: `rep`, `press`, `point`, `spot`, `spy`, `look`, `breath`, `fidget`).
- `motion/stage.js` is for somebody who walks about with a purpose (the coach). Plan the footsteps, what he looks at, what each hand does and when he bends; weight, hips, balance, arcs and lateness follow. `slice` cuts the performance into standing pieces (30) and walking pieces (60).
- The class shares one 14.4 second clock, so a clap lands on a jump. Anything new in it must divide 14.4.
- Do not copy the recorded squats: every one of them throws the knees out. Knees go where the toes point, hips go back first, heels stay down.
- `poses.js` averages every joint and strand of hair a little over time (`calmDown`): a shake that lasts one drawing goes, a movement stays.
- Wheels turn a quarter of a spoke gap a drawing. Near half a gap they seem to flicker backwards.
- Hair that swings on somebody whose head turns by itself belongs to the body's drawing (`tail: 'side'` or `'back'`), never to the head's, or it turns like a wig.
- Nothing is switched on or off in sight. Things come out of the mist or from behind something, and leave past the edge. `node tests/pops.js` plays every scene for 24 seconds and names anything that pops.
- Everybody in a boat rides the same swell as the boat (`pos` in the scene's `fx`), and sits on a seat that is really drawn under them: thighs across the plank, knees bent over its far edge, shins hidden by the wood (`plank` in `figures.js` says how far away that edge is, `draw.py` hides what the plank covers), and a shadow where they touch it (`SIT` in `explore.js`).
- Every branch grows out of a tree. No bunch of leaves hangs in the air, no trunk shows where it was cut.

## Drawing style: cut, not melted
- Two flat tones a colour with one clean edge between them, a hard bright rim on the side of the sun, and thin lines of the same colour, darker, only where one part passes in front of another or cloth folds. Light falls on simple planes (`planes` in `human.py`), never on every muscle.
- Real corners stay corners. `trace.py` keeps only the points where a line bends, and the player rounds the gentle ones (`crisp` in `runtime.js`).
- Faces (`face_` in `draw.py`) have very few marks: a small dark eye tucked under one confident lid line with only a breath of white, a bold soft brow that does most of the talking, a nose that is one little curve, a mouth that is one line with a tick at the corner or, laughing, one block of teeth, and warm cheeks. The face is one flat tone; shade keeps to the far side and under the jaw. `face: { c: smile, m: open, b: brows down (+) or up (-), shut, joy, gx, gy }`.
- Heads are drawn 1.2 times life size and hands 1.13, so they read at the size of a card. Both numbers live in `human.py` (`HEAD`, `hk`) and the head's also in `body.js`.
- Scenery colours are made a step richer by `build.js` (`rich`). The five brand colours are never touched.

## Hair, heads, clothes, joints
- Hair grows from the scalp in strands, never as one shape: `rows`, `braids`, `locs`, `twists`, `braid` (cornrows into a tail), puffs and afros as clumps (`curls`). Styles are in `../banners/people/hair.js`.
- `helmet(s)` and `wrap(s)` in `human.py` are measured to that person's own skull. A helmet's rim sits just above the brow, straps lie on the skin. A wrap is one cloth: close along the hairline, ear free, crown leaning back, one fold crossing at the front.
- A knee never turns backwards: on a straight leg the hips decide where it looks (`kneeWay` in `body.js`, and `poses.js` takes out single slips). The hip stays full in every stride (`fill`).
- Somebody who turns round really turns (`turned` in `clip.js`), at one steady swing.
- The life vests are drawn on the figure itself (`vest` in the boat scene in `figures.js`).
- `node tests/clip.js` finds anybody cut off by the edge of their own sheet. Give the figure more `h` or `w`.

## Light and shade
- Three lights: `day`, `gold`, `night`. At night the edge of light on people is the moon's, cool, never orange (`cool: 1`).
- A shadow is the person's own outline, and a deeper shade of what it lies on. For a mat or a towel, list it in the scene's `on`.
- A tree's head is clumps on clumps with broken edges (`mass` in `hike.js`, `shelf` in `nature.js`). Few single leaves: they weigh more than they show.

## Thanks to
- Bodies: [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and targets, CC0.
- Movement: strides learnt from the Carnegie Mellon Graphics Lab motion capture database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217 ([BVH files](https://github.com/una-dinosauria/cmu-mocap)), free for commercial use.
- Everything else (clothes, hair, casting, animals, plants, houses, light, code) is Escapaid's own.
- [animation-principles](https://github.com/dylantarre/animation-principles) for weight, lateness, arcs and signs of life; [anatomy-guard](https://github.com/abdouldotdev/anatomy-guard) (MIT) and [figure-drawing](https://github.com/2MeterScale/figure-drawing) for how hands grip, wrists bend and hair falls. Rules read, no code used.

## Heads that turn and talk
A head is 101 drawings: 33 from one side to the other, then 17 each with the mouth half open, open, the eyes half shut, shut. A mouth or an eye always goes through the half. A gaze always rests on a drawing that exists in all five sets, so nothing shifts when somebody starts to talk.

## Before you show anybody
`node tests/pops.js` plays all eleven scenes on an exact clock for 24 seconds and names anything that appears, vanishes or jumps. It must say "nothing pops" for all of them. What it has caught: a rock passing through a walker, road lines vanishing underfoot, one wave cutting to the next, a laugh that lasted four pictures.

## Shadows on the ground
One clean shape. A round pen goes over the outline (`shadow.pen`) so the creases of a shirt don't show. The shadow colour belongs to the ground it falls on.

## Films made elsewhere
`clip.js` and `clips.json` were for AI video clips. The app no longer reads them: on 25 Dec 2026 Njanu chose films recorded from our own drawings.

## Hands, feet and loose hair (25 Dec)
- Which side a thumb is on follows from which way the palm looks. Never set it by hand: with `palm` given, `body.js` works it out. `hand: 'flat'` is a hand flat on the ground.
- Hands that rest on somebody's own knees or hips use `hand: 'hip'` with `touch: 1` (body) or `touch: 2` (legs too), and are lowered until they lie on them. Look at them close up; a hand that is only near a knee goes through it.
- Palms and soles are a lighter tone of that person's own skin, on everybody (`pale` in `human.py`).
- Loose hair is played for nine rounds; the last melts into the one before, so the join can't be seen (`move` in `hair.js`). Smoothing in `poses.js` is in thousandths of a second, not in drawings, so finer drawings are never rougher.
- Braids and tails lie on the real shirt and chest of that person, never inside (`shapes/`, made by `human/shape.py`; `skin` and the lay-on-top step in `hair.js`). Curls, afros and puffs keep the same clumps in every drawing, also when the head turns: a new throw of the dice in every drawing looks like jitter.
