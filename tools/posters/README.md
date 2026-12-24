# The moving posters

Every picture on The Active Weekend: people, animals, plants, houses and weather, all drawn as outlines, so they are sharp at any size.

- `node tools/posters/make.js [run-ria ...]` draws people. Poses (`figures.js`, `motion/`) go onto real bodies (`human/`), get dressed, and come out as flat shapes (`trace.py`). Names ending in `-head` are heads that turn by themselves, so people can look at each other and talk.
- `node tools/posters/animals.js [dog ...]` draws the animals, each on its own skeleton.
- `node tools/posters/build.js [run ...]` draws the scenery (one file per scene: `run.js`, `road.js`, `hike.js` ...) and writes `/posters.js` and `/posters.css`.
- `tests/posters.html?k=run,pack&l=day,gold` shows them. `DRAFT=6 OUT=/tmp/x` gives a quick look without touching the real files.
- Who looks at whom, and when they talk, is in each scene's `cast` (`gz`). Things that cross the picture use `go`, things that swim up it use `up`.
- If a picture that is already live changes, move to a new folder (`art/p2`), because phones keep `art/` for good.

## Thanks to
- Bodies: [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh and targets, CC0.
- Movement: strides learnt from the Carnegie Mellon Graphics Lab motion capture database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217 ([BVH files](https://github.com/una-dinosauria/cmu-mocap)), free for commercial use.
- Everything else (clothes, hair, casting, animals, plants, houses, light, code) is Escapaid's own.
