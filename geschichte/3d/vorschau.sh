#!/usr/bin/env bash
# Vorschau aller (oder einiger) Einstellungen, 4 gleichzeitig, ~1 s je Bild. Je Runde neue Nummer, alte Bilder bleiben.
#   bash geschichte/3d/vorschau.sh <ordner> <runde> [shots mit Komma|alle] [Anteile, Standard .1,.5,.95]   -> <ordner>/bogen-<runde>.jpg
set -uo pipefail
D="$(realpath "$1")"; export PV="$2"; W="${3:-alle}"; Q="${4:-.1,.5,.95}"; H="$(cd "$(dirname "$0")" && pwd)"; P=/tmp/bl/bin/python; mkdir -p "$D/log"
[ "$W" = alle ] && W=$($P "$H/render.py" "$D" liste | grep , | head -1)
echo "$W" | tr , '\n' | xargs -P 4 -I{} sh -c "$P $H/render.py $D pv {} $Q > $D/log/pv-{}.txt 2>&1 || { echo FEHLER in {}; grep -v WARNING $D/log/pv-{}.txt | tail -4; }"
$P "$H/bogen.py" "$D/pv-$PV" "$D/bogen-$PV.jpg" 9 && echo "Kontaktbogen $D/bogen-$PV.jpg"
