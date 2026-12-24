#!/bin/sh
# Turns the frames of hero_emblem.py into the videos the homepage plays.
# Usage: scripts/blender/encode.sh FRAMES_DIR   (holds intro-0000.png ... and loop-0000.png ...)
set -e
frames=$1
out=$(cd "$(dirname "$0")/../../public" && pwd)

# the loop was rendered one way only: there, and then the same frames back
back=$(mktemp -d)
trap 'rm -rf "$back"' EXIT
last=$(ls "$frames"/loop-*.png | wc -l)
i=0
while [ $i -lt $((2 * (last - 1))) ]; do
  if [ $i -lt "$last" ]; then src=$i; else src=$((2 * (last - 1) - i)); fi
  ln -s "$(realpath "$frames")/$(printf 'loop-%04d.png' $src)" "$back/$(printf 'loop-%04d.png' $i)"
  i=$((i + 1))
done

encode() { # part, directory, width, crf, suffix
  ffmpeg -v error -y -framerate 30 -i "$2/$1-%04d.png" -vf "scale=$3:-2:flags=lanczos,format=yuv420p" \
    -c:v libx264 -preset veryslow -profile:v high -crf "$4" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
    -an -movflags +faststart "$out/videos/hero-chrome-$1$5.mp4"
}
encode intro "$frames" 1600 27 "" &
encode loop "$back" 1600 28 "" &
encode intro "$frames" 960 27 -mobile &
encode loop "$back" 960 27 -mobile &
wait
# the still for reduced motion and data savers: the finished emblem
ffmpeg -v error -y -i "$frames/loop-0000.png" -frames:v 1 -c:v libaom-av1 -still-picture 1 -crf 30 -pix_fmt yuv420p "$out/images/hero-chrome.avif"
ls -l "$out"/videos/hero-chrome-*
