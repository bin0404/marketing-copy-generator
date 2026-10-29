#!/bin/sh
set -u
cd /repo/prototypes/05f
for n in 1 2 3; do
  mkdir -p "/evidence/run-$n"
  EVIDENCE_DIR="/evidence/run-$n" node --import ./tests/ci-network-guard.mjs --experimental-strip-types tests/stage-b-e2e.mjs > "/evidence/run-$n/private.log" 2>&1
  rc=$?
  printf 'run=%s exit=%s\n' "$n" "$rc" | tee "/evidence/run-$n/exit.txt"
  if [ -f "/evidence/run-$n/safe-diagnostics.json" ]; then node -e 'const d=require(process.argv[1]); console.log(JSON.stringify({checks:d.checks.length,failed:d.checks.filter(x=>x.status!=="PASS")}))' "/evidence/run-$n/safe-diagnostics.json"; else echo 'safe-diagnostics unavailable'; fi
  if [ "$rc" -ne 0 ]; then exit "$rc"; fi
done
