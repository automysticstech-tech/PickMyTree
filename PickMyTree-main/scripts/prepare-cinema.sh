#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 5 ]; then
  echo "Usage: $0 FAMILY_SELECTION CUSTOMER_SELECTION GROWTH_CARE FAMILY_HARVEST DELIVERY" >&2
  exit 2
fi

selection=$1
customer=$2
growth=$3
harvest=$4
delivery=$5
app="$(cd "$(dirname "$0")/.." && pwd)/artifacts/pick-a-tree"
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
out="$scratch/web"
mkdir -p "$out" "$app/public/cinema"

# Lift only the lower luma values. Retaining source chroma and highlight
# levels avoids clipping and colour contours in the sunrise sky.
grade="lutyuv=y='val+3*exp(-pow((val-58)/38,2))*clip((val-16)/24,0,1)'"
format="scale=1280:720:flags=lanczos,setsar=1,fps=24,format=yuv420p"
encode=(-an -c:v libx264 -threads 4 -preset ultrafast -qp 0 -color_primaries bt709 -color_trc iec61966-2-1 -colorspace smpte170m -color_range tv)

shot() {
  local name=$1 source=$2 start=$3 end=$4
  ffmpeg -nostdin -v error -y -i "$source" \
    -vf "trim=start_frame=$start:end_frame=$end,setpts=PTS-STARTPTS,$grade,$format" \
    "${encode[@]}" "$scratch/$name.mp4"
}

shot opening "$selection" 0 84
shot story "$selection" 84 263
shot choose "$customer" 0 144
shot identity "$selection" 263 359
shot growth "$growth" 28 118
shot care "$growth" 118 178
ffmpeg -nostdin -v error -y -i "$growth" -filter_complex_threads 2 -filter_complex \
  "[0:v]trim=start_frame=178:end_frame=239,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=239:end_frame=252,setpts=3*(PTS-STARTPTS),fps=24[b];[a][b]concat=n=2:v=1:a=0,$grade,$format[v]" \
  -map '[v]' "${encode[@]}" "$scratch/bloom.mp4"
shot tracking "$growth" 252 287
shot visit "$harvest" 71 163
shot harvest "$harvest" 163 288
shot delivery "$delivery" 0 119
shot doorstep "$delivery" 119 154
shot family "$delivery" 154 300
shot closing "$delivery" 300 359

names=(opening story choose identity growth bloom care tracking visit harvest delivery doorstep family closing)
poster_times=(0.0 1.2 2.5 2.0 2.8 0.70 0.55 0.65 1.75 2.8 2.15 0.60 2.70 1.20)
for index in "${!names[@]}"; do
  name=${names[$index]}
  printf "file '%s.mp4'\n" "$name" >> "$scratch/timeline.txt"
  ffmpeg -nostdin -v error -y -ss "${poster_times[$index]}" -i "$scratch/$name.mp4" -frames:v 1 \
    -c:v libwebp -quality 88 "$out/$name.webp"
  ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$scratch/$name.mp4" | sed "s/^/$name /"
done

for cue in roots:0.74 shoot:1.6; do
  ffmpeg -nostdin -v error -y -ss "${cue#*:}" -i "$scratch/growth.mp4" -frames:v 1 \
    -c:v libwebp -quality 88 "$out/growth-${cue%:*}.webp"
done
ffmpeg -nostdin -v error -y -ss 3.65 -i "$scratch/bloom.mp4" -frames:v 1 -c:v libwebp -quality 88 "$out/growth-fruit.webp"
ffmpeg -nostdin -v error -y -i "$scratch/opening.mp4" -ss 0.0 -frames:v 1 \
  -vf scale=720:-2 -c:v libwebp -quality 88 "$out/opening-mobile.webp"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$scratch/timeline.txt" -c copy -movflags +faststart "$scratch/master.mp4"
if [ -n "${CINEMA_MASTER_PATH:-}" ]; then
  cp -- "$scratch/master.mp4" "$CINEMA_MASTER_PATH"
fi

# A single native-size web rendition keeps the same decoder and decoded frame
# when the viewport changes. The lossless edit above leaves just one lossy encode.
ffmpeg -nostdin -v error -y -i "$scratch/master.mp4" \
  -an -c:v libx264 -threads 4 -preset slow -crf 16 -maxrate 7000k -bufsize 14000k \
  -g 8 -keyint_min 8 -pix_fmt yuv420p -color_primaries bt709 -color_trc iec61966-2-1 -colorspace smpte170m -color_range tv \
  -movflags +faststart "$out/journey.mp4"

# Version the entire release so both web encodes and every fallback share one cache key.
revision=$(cd "$out" && sha256sum -- *.mp4 *.webp | sha256sum | cut -c1-16)
release="$app/public/cinema/$revision"
if [ ! -d "$release" ]; then
  mv -- "$out" "$release"
fi
printf '{ "revision": "%s" }\n' "$revision" > "$app/src/lib/cinema-release.json"
printf 'Cinema release %s\n' "$revision"
