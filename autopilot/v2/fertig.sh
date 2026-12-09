#!/usr/bin/env bash
# Alles nach dem Vollrender in EINEM Aufruf (Hermann 9.12.2026: genug Videos + freie Claude-Kapazität).
# Thumbnail, TikTok-Fassung, (nur YouTube) Abo-Schild, Cover auf jede Fassung, automatische Abnahme.
#   bash autopilot/v2/fertig.sh <slug>            (21:00, nur TikTok)
#   bash autopilot/v2/fertig.sh <slug> --youtube  (16:00, TikTok + YouTube)
# Druckt nur Kurzzeilen + die Bildpfade für Kai. Exit 0 = automatisch bestanden.
set -uo pipefail
cd "$(dirname "$0")/../.."
S="$1"; YT="${2:-}"; OK=0
[ -f "out/$S.mp4" ] || { echo "FEHL out/$S.mp4 fehlt"; exit 1; }
node autopilot/thumb.js "out/$S.mp4" "out/$S.json" "out/$S.jpg" >/dev/null 2>&1 && echo "OK   Thumbnail out/$S.jpg" || { echo "FEHL Thumbnail"; exit 1; }
cp "out/$S.mp4" "out/$S-tt.mp4"
if [ "$YT" = "--youtube" ]; then
  python3 autopilot/abo_schild.py "out/$S.mp4" >/dev/null 2>&1 && echo "OK   Abo-Schild (YouTube)" || { echo "FEHL Abo-Schild"; OK=1; }
fi
for F in "out/$S-tt.mp4" $([ "$YT" = "--youtube" ] && echo "out/$S.mp4"); do
  bash autopilot/cover.sh "$F" "out/$S.jpg" | tail -1 || OK=1
  bash autopilot/v2/abnahme.sh "out/$S-cb.json" "$F" || OK=1
done
if [ "$YT" = "--youtube" ]; then
  ffmpeg -y -loglevel error -sseof -0.4 -i "out/$S.mp4" -frames:v 1 "out/$S-yt-ende.jpg" && echo "OK   YouTube-Endbild out/$S-yt-ende.jpg (für Kai: Schild verdeckt nichts)"
fi
exit $OK
