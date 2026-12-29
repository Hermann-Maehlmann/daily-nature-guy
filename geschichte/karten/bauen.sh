#!/usr/bin/env bash
# Endrender Kartenformat: Bild (render.js) + Ton (ton.py) + Musik (geschichte/mischen.sh, Stimme >= 9 dB lauter).
#   bash geschichte/karten/bauen.sh <ordner> <musik.mp3> <ziel.mp4> [musik-lautstaerke]
set -euo pipefail
D="$1"; MUS="$2"; OUT="$3"; MV="${4:-0.16}"; H="$(cd "$(dirname "$0")" && pwd)"
export NODE_PATH=$(npm root -g)
# Ton + Musik zuerst prüfen: Fehler dort sollen nicht erst nach dem Rendern auffallen
python3 "$H/ton.py" "$D"; python3 "$H/../schlagzeug_check.py" "$MUS"
# 4 Teile gleichzeitig rendern, dann ohne Neukodierung zusammensetzen
PIDS=(); for i in 0 1 2 3; do node "$H/render.js" "$D" video "$D/teil$i.mp4" "$(python3 -c "print(f'{$i/4},{($i+1)/4}')")" & PIDS+=($!); done
for p in "${PIDS[@]}"; do wait "$p"; done
printf "file 'teil%s.mp4'\n" 0 1 2 3 > "$D/teile.txt"; ffmpeg -y -loglevel error -f concat -safe 0 -i "$D/teile.txt" -c copy "$D/stumm-v.mp4"
ffmpeg -y -loglevel error -i "$D/stumm-v.mp4" -i "$D/audio.wav" -c:v copy -c:a aac -b:a 192k -shortest "$D/stumm.mp4"
STILLE="$D/stille.txt" bash "$H/../mischen.sh" "$D/stumm.mp4" "$MUS" "$OUT" "$MV"
# Lange Videos (Sagen bis 175 s) werden sonst > 50 MB: auf ~42 MB verkleinern (abnahme.sh verlangt < 50 MB).
SZ=$(stat -c %s "$OUT")
if [ "$SZ" -ge 45000000 ]; then
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
  VB=$(python3 -c "print(int((42e6*8/float('$DUR') - 192e3)/1000))")
  ffmpeg -y -loglevel error -i "$OUT" -c:v libx264 -preset medium -b:v ${VB}k -maxrate ${VB}k -bufsize $((VB*2))k -pix_fmt yuv420p -c:a copy -movflags +faststart "${OUT%.mp4}-klein.mp4" && mv "${OUT%.mp4}-klein.mp4" "$OUT"
  echo "Verkleinert auf $(( $(stat -c %s "$OUT")/1000000 )) MB (${VB}k)"
fi
# Versteht man die Stimme trotz Soundeffekten und Musik?
python3 "$H/../verstehen_check.py" "$OUT" "$D"
