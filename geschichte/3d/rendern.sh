#!/usr/bin/env bash
# Endbilder, 4 gleichzeitig, ~25-30 Bilder/min (55 s Video = 1.650 Bilder = ~65 min). Im Hintergrund starten; nach Abbruch einfach nochmal: fertige Bilder bleiben.
#   bash geschichte/3d/rendern.sh <ordner> [shots mit Komma|alle]
set -uo pipefail
D="$(realpath "$1")"; W="${2:-alle}"; H="$(cd "$(dirname "$0")" && pwd)"; P=/tmp/bl/bin/python; mkdir -p "$D/log"
$P "$H/render.py" "$D" liste || exit 1
[ "$W" = alle ] && W=$($P "$H/render.py" "$D" liste | grep , | head -1)
echo "$W" | tr , '\n' | xargs -P 4 -I{} sh -c "$P $H/render.py $D all {} > $D/log/end-{}.txt 2>&1 || { echo FEHLER in {}; grep -v WARNING $D/log/end-{}.txt | tail -4; }"
echo "FERTIG: $(ls "$D/fr" | wc -l) Bilder"
