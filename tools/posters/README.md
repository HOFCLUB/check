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

## Thanks to
- Bodies: [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and targets, CC0.
- Movement: strides learnt from the Carnegie Mellon Graphics Lab motion capture database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217 ([BVH files](https://github.com/una-dinosauria/cmu-mocap)), free for commercial use.
- Everything else (clothes, hair, casting, animals, plants, houses, light, code) is Escapaid's own.
