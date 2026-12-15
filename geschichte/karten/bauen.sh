#!/usr/bin/env bash
# Endrender Kartenformat: Bild (render.js) + Ton (ton.py) + Musik (geschichte/mischen.sh, Stimme >= 9 dB lauter).
#   bash geschichte/karten/bauen.sh <ordner> <musik.mp3> <ziel.mp4> [musik-lautstaerke]
set -euo pipefail
D="$1"; MUS="$2"; OUT="$3"; MV="${4:-0.16}"; H="$(cd "$(dirname "$0")" && pwd)"
export NODE_PATH=$(npm root -g)
node "$H/render.js" "$D" video "$D/stumm-v.mp4"
python3 "$H/ton.py" "$D"
ffmpeg -y -loglevel error -i "$D/stumm-v.mp4" -i "$D/audio.wav" -c:v copy -c:a aac -b:a 192k -shortest "$D/stumm.mp4"
bash "$H/../mischen.sh" "$D/stumm.mp4" "$MUS" "$OUT" "$MV"
