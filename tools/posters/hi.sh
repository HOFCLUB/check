#!/bin/bash
# Finer people and animals for the films, so nobody moves in steps. bash tools/posters/hi.sh   Takes an hour or two; run it again and it carries on where it stopped.
# name:how many drawings for one round of the movement. The best number is the length of the round in the film, in pictures (or two, three, four times that): then every picture gets the next drawing, never none and then two. `BIN=tests/out/hi node tests/steps.js` measures it and must be happy before you film.
# They go to tests/out/hi (too big for the app; only film.js and vector.js read them: BIN=tests/out/hi).
cd "$(dirname "$0")"; R=$(cd ../.. && pwd); export OUT=$R/tests/out/hi; mkdir -p $OUT; for f in $R/art/p1/*.bin; do [ -f $OUT/$(basename $f) ] || cp $f $OUT/; done
V=2 # one more when the way people are drawn changes: then everybody is drawn again
one(){ for x in "$@"; do n=${x%%:*}; [ "$(cat $OUT/$n.done 2>/dev/null)" = "$x $V" ] && continue; T=$(mktemp -d); if [ -n "$(node -p "require('./figures.js').F['$n'] ? 1 : ''")" ]; then FIG_TMP=$T node make.js $x; else FIG_TMP=$T MORE=${x##*:} node animals.js $n; fi >/dev/null 2>$OUT/$n.err && echo "$x $V" > $OUT/$n.done && echo "$x done $(date +%T)"; rm -r "$T"; done; }
one run-anjali:115 run-ria:167 pack-lise:121 pack-tari:129 front-priya:138 front-zuri:167 swim-sofia:370 beach-jai:216 bb-wade2:288 fit-mei:144 coach-1:216 coach-3:216 coach-5:144 fit-arun:252 well-imani:176 ride-marc:151 explore-guide:264 explore-girl:360 sport-left:342 sport-right:342 sport-near:228 bb-ven:384 bb-wade1:288 bb-joan:288 bb-carl:288 bb-back:256 bb-give:144 egret:4 pelican:4 &
one run-kai:46 run-dex:167 pack-omar:185 front-marlon:180 hike-ines:265 hike-ravi:265 swim-akeem:144 beach-tasha:384 fit-henry:468 coach-2:108 coach-4:259 coach-6:108 well-friend:576 ride-nia:151 explore-spotter:180 explore-boy:120 sport-mate:410 sport-face:342 bb-cus:288 bb-ven2:288 bb-carl2:288 bb-go:256 bb-take:144 ibis-sit:2 ibis:4 turtle:4 &
wait; echo ALL DRAWN
