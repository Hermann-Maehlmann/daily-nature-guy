#!/usr/bin/env bash
# Schritt 7 in EINEM Aufruf: Logbuch anhängen, Drehbuch + Szene ablegen, Commit, Push (mit Wiederholung).
#   bash autopilot/v2/buch.sh <slug> "<titel>"
# Erwartet out/<slug>-log.json (Felder siehe AUTOPILOT.md Schritt 7), out/<slug>.json, out/<slug>-szenen.js.
set -uo pipefail
cd "$(dirname "$0")/../.."
S="$1"; T="$2"; D=$(TZ=Europe/Berlin date +%F)
python3 autopilot/v2/lauf_start.py --anhaengen "out/$S-log.json" | tail -2 || exit 1
cp "out/$S.json" "state/drehbuecher/$D-$S.json"
cp "out/$S-szenen.js" "state/drehbuecher/$D-$S-szenen.js"
git add state/ && git commit -qm "Autopilot: $T" && echo "OK   Commit"
for i in 1 2 3 4; do
  git pull -q --rebase origin main && git push -q origin HEAD:main && { echo "OK   Push auf main"; exit 0; }
  sleep $((2**i))
done
echo "FEHL Push ging nicht"; exit 1
