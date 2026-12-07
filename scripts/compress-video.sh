#!/usr/bin/env bash
# Turn any camera/export file into a light, fast-starting, seamlessly looping web background video.
#
#   npm run compress-video -- input.mov            -> out/input.mp4, out/input.webm, out/input.jpg, out/input-mobile.mp4
#   npm run compress-video -- input.mov 1920 8     -> 1920px wide, first 8 seconds only
#
# Needs FFmpeg:  macOS: brew install ffmpeg   Windows: winget install ffmpeg   Linux: sudo apt install ffmpeg
set -euo pipefail
IN="${1:?Usage: compress-video.sh <input> [width=1280] [seconds=12]}"
W="${2:-1280}"
SECS="${3:-12}"
NAME="$(basename "${IN%.*}")"
OUT="out"; mkdir -p "$OUT"

# Common: no audio (-an), 30fps, even dimensions, a short crossfade from the end into the start
# would need a re-edit; instead we keep clips short and cut on matching frames (see guide).
VF="scale=${W}:-2:flags=lanczos,fps=30,format=yuv420p"

echo "▶ MP4 (H.264) — plays everywhere incl. iPhone"
ffmpeg -hide_banner -loglevel warning -y -i "$IN" -t "$SECS" -an -vf "$VF" \
  -c:v libx264 -preset slow -crf 26 -profile:v high -level 4.1 -g 60 -keyint_min 60 -sc_threshold 0 \
  -movflags +faststart "$OUT/$NAME.mp4"

echo "▶ WebM (VP9) — ~30-50% smaller for Chrome/Android/Firefox"
ffmpeg -hide_banner -loglevel warning -y -i "$OUT/$NAME.mp4" -an \
  -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -deadline good -cpu-used 2 -g 60 "$OUT/$NAME.webm"

echo "▶ Phone version (720px wide, lighter)"
ffmpeg -hide_banner -loglevel warning -y -i "$OUT/$NAME.mp4" -an -vf "scale=720:-2" \
  -c:v libx264 -preset slow -crf 28 -profile:v main -g 60 -movflags +faststart "$OUT/$NAME-mobile.mp4"

echo "▶ Poster (first frame) — shown instantly before the video starts"
ffmpeg -hide_banner -loglevel warning -y -i "$OUT/$NAME.mp4" -frames:v 1 -q:v 3 "$OUT/$NAME.jpg"

ls -lh "$OUT/$NAME".* "$OUT/$NAME-mobile.mp4"
echo "✓ Done. Upload $NAME.mp4 in /admin (poster is created automatically), or all four files for best results."
