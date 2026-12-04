#!/usr/bin/env bash
# Extract the hero background video and gallery shots from the RIVOSHIELD YouTube clip.
# Needs: yt-dlp (pip install yt-dlp) and ffmpeg. Run from the repository root:
#
#   1) List candidate frames (one per scene change) to choose the off-road shots:
#        tools/extract-shots.sh candidates
#      -> look at tools/shots-candidates/*.jpg (file names carry the timestamp in seconds)
#
#   2) Build the hero loop from the clips you like (start-end in seconds) and the gallery shots
#      from single timestamps:
#        tools/extract-shots.sh build "12-18 41-47 63-70" "14 44 66 92 120"
#
#   3) In js/config.js set  heroVideo: '/assets/video/hero.mp4'  then run  node tools/build.mjs
set -euo pipefail
URL="https://youtu.be/VuXT27Czr2M"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$ROOT/tools/.work"
mkdir -p "$WORK"
SRC="$WORK/source.mp4"

if [ ! -f "$SRC" ]; then
  yt-dlp -f "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080]" --merge-output-format mp4 -o "$SRC" "$URL"
fi

case "${1:-}" in
  candidates)
    OUT="$ROOT/tools/shots-candidates"; rm -rf "$OUT"; mkdir -p "$OUT"
    ffmpeg -loglevel error -i "$SRC" -vf "select='gt(scene,0.35)',scale=640:-2,showinfo" -vsync vfr "$OUT/frame_%04d.jpg" 2> "$WORK/scenes.log" || true
    # rename with timestamps
    i=1
    grep -o 'pts_time:[0-9.]*' "$WORK/scenes.log" | cut -d: -f2 | while read -r ts; do
      f=$(printf "$OUT/frame_%04d.jpg" "$i"); [ -f "$f" ] && mv "$f" "$OUT/t$(printf '%06.1f' "$ts").jpg"; i=$((i+1))
    done
    echo "Candidates in $OUT"
    ;;
  build)
    CLIPS="${2:?give clips like \"12-18 41-47\"}"
    SHOTS="${3:-}"
    mkdir -p "$ROOT/assets/video" "$ROOT/assets/img/shots"
    LIST="$WORK/list.txt"; : > "$LIST"; n=0
    for c in $CLIPS; do
      s=${c%-*}; e=${c#*-}; n=$((n+1))
      ffmpeg -loglevel error -y -ss "$s" -to "$e" -i "$SRC" -an -vf "scale=1920:-2,fps=30" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p "$WORK/clip$n.mp4"
      echo "file '$WORK/clip$n.mp4'" >> "$LIST"
    done
    ffmpeg -loglevel error -y -f concat -safe 0 -i "$LIST" -c copy -movflags +faststart "$ROOT/assets/video/hero.mp4"
    ffmpeg -loglevel error -y -i "$ROOT/assets/video/hero.mp4" -frames:v 1 -q:v 4 "$ROOT/assets/img/shots/hero-poster.jpg"
    echo "Hero video: assets/video/hero.mp4 ($(du -h "$ROOT/assets/video/hero.mp4" | cut -f1))"
    JS="export const SHOTS = ["
    k=0
    for ts in $SHOTS; do
      k=$((k+1))
      ffmpeg -loglevel error -y -ss "$ts" -i "$SRC" -frames:v 1 -vf "scale=1600:-2" -q:v 4 "$ROOT/assets/img/shots/shot-$k.jpg"
      ffmpeg -loglevel error -y -ss "$ts" -i "$SRC" -frames:v 1 -vf "scale=640:-2" -q:v 5 "$ROOT/assets/img/shots/shot-$k-sm.jpg"
      JS="$JS\n  { src: '/assets/img/shots/shot-$k.jpg', thumb: '/assets/img/shots/shot-$k-sm.jpg', alt: 'RIVOSHIELD pickup off-road' },"
    done
    printf "%b\n];\n" "$JS" > "$ROOT/js/data/shots.js"
    echo "Gallery shots: $k (js/data/shots.js updated)"
    echo "Now set heroVideo: '/assets/video/hero.mp4' and heroPoster: '/assets/img/shots/hero-poster.jpg' in js/config.js, then run: node tools/build.mjs"
    ;;
  *) sed -n '2,15p' "$0" ;;
esac
