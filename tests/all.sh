#!/bin/bash
# Every check in one go. Usage, from the repo folder: tests/all.sh [names…]   One line each: ok, or what went wrong. The details are in tests/out/all/
cd "$(dirname "$0")/.."; mkdir -p tests/out/all; export PORT=${PORT:-8765}; (python3 -m http.server $PORT >/dev/null 2>&1 & echo $! > tests/out/all/srv); sleep 1; bad=0
L=("$@"); [ ${#L[@]} -eq 0 ] && L=(names store boot offline daily sign flow feed check plan send links flag tba weekend join board plan12 idle home meet book book-feel book-cover shelf boxes unpin host featured pick pin diary map gift extra season sound smooth tiles day walk "orphan 390" "orphan 320" orphan-map holidays activity)
for t in "${L[@]}"; do set -- $t; [ -f tests/$1.js ] || continue; f=tests/out/all/${t// /-}.log; timeout 480 node tests/$1.js "${@:2}" > "$f" 2>&1; c=$?
  w=$(grep -v "agent-proxy\|status of 404\|example.com\|offline-expired" "$f" | grep -m1 -E "FAIL|STOP|Uncaught|triggerUncaught|TimeoutError|TypeError|ReferenceError| BAD|^[1-9][0-9]* found")
  if [ $c -ne 0 ] || [ -n "$w" ]; then bad=$((bad+1)); echo "LOOK  $t  (exit $c)  ${w:0:200}"; else echo "ok    $t  $(grep -E '[0-9]+/[0-9]+' "$f" | tail -1 | cut -c1-60)"; fi; done
kill $(cat tests/out/all/srv); echo; [ $bad -eq 0 ] && echo "All good." || echo "$bad to look at."; exit $bad
