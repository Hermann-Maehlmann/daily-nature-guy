#!/usr/bin/env bash
# Fertige Endbilder -> Untertitel, Ton, Musik, Verständlichkeits-Check (~3 min).
#   bash geschichte/3d/bauen.sh <ordner> <musik.mp3> <ziel.mp4> [musik-lautstaerke, Standard 0.2]
set -euo pipefail
D="$1"; MUS="$2"; OUT="$3"; MV="${4:-0.2}"; H="$(cd "$(dirname "$0")" && pwd)"
python3 "$H/../karten/ton.py" "$D"
/tmp/bl/bin/python "$H/cap.py" "$D"
ffmpeg -y -loglevel error -i "$D/stumm-v.mp4" -i "$D/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$D/stumm.mp4"
STILLE="$D/stille.txt" bash "$H/../mischen.sh" "$D/stumm.mp4" "$MUS" "$OUT" "$MV"
python3 "$H/../verstehen_check.py" "$OUT" "$D"
