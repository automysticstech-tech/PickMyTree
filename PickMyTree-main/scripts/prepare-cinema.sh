#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 4 ]; then
  echo "Usage: $0 FAMILY_SELECTION CUSTOMER_SELECTION GROWTH_CARE FAMILY_HARVEST" >&2
  exit 2
fi

selection=$1
customer=$2
growth=$3
harvest=$4
out="$(cd "$(dirname "$0")/.." && pwd)/artifacts/pick-a-tree/public/cinema"
mkdir -p "$out"

poster() {
  ffmpeg -nostdin -loglevel error -y -ss "$3" -i "$2" -frames:v 1 \
    -vf 'scale=min(1280\,iw):-2' -c:v libwebp -quality 82 "$out/$1.webp"
}

clip() {
  local name=$1 source=$2 start=$3 duration=$4 frame=$5 width variant bitrate
  poster "$name" "$source" "$frame"
  for width in 960 640; do
    variant=
    bitrate=1800k
    if [ "$width" = 640 ]; then
      if [ "$name" = selection ]; then continue; fi
      variant=-mobile
      bitrate=850k
    fi
    ffmpeg -nostdin -loglevel error -y -ss "$start" -i "$source" -t "$duration" \
      -vf "scale=min($width\\,iw):-2" -c:v libx264 -preset medium -crf 23 \
      -maxrate "$bitrate" -bufsize "$bitrate" -g 12 -keyint_min 12 -pix_fmt yuv420p -c:a aac -b:a 64k \
      -movflags +faststart "$out/$name$variant.mp4"
  done
}

clip opening "$selection" 0 3.5 0.75
ffmpeg -nostdin -loglevel error -y -i "$out/opening.webp" -frames:v 1 \
  -vf scale=720:-2 -c:v libwebp -quality 78 "$out/opening-mobile.webp"
clip selection "$customer" 0 6 2.5
clip identity "$selection" 10.958333 4 13
clip care "$growth" 4.9 2.516667 5.4
clip visit "$harvest" 2.95 3.841667 4.7
clip harvest "$harvest" 6.791667 5.166666 9.6

# Keep the growth sequence on the tree, with a slower hold on the short fruit shot.
poster growth "$growth" 3.9
for width in 960 640; do
  variant=
  bitrate=2300k
  if [ "$width" = 640 ]; then
    variant=-mobile
    bitrate=1050k
  fi
  ffmpeg -nostdin -loglevel error -y -i "$growth" -filter_complex \
    "[0:v]trim=start_frame=28:end_frame=118,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=178:end_frame=239,setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=239:end_frame=252,setpts=3*(PTS-STARTPTS),fps=24[c];[a][b][c]concat=n=3:v=1:a=0,scale=$width:-2[v]" \
    -map '[v]' -c:v libx264 -preset medium -crf 22 -maxrate "$bitrate" -bufsize "$bitrate" -g 6 -keyint_min 6 \
    -pix_fmt yuv420p -movflags +faststart "$out/growth$variant.mp4"
done
poster basket "$harvest" 13
poster closing "$growth" 13.4
