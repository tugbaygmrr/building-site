#!/usr/bin/env bash
# Encodes the scroll-scrubbed hero video.
#
#   bash scripts/make-video.sh
#
# The hero is BOTH source renders joined: the interior one-shot (corridor →
# kitchen → hearth → stair → skyline) followed by the terrace/pool sequence.
# Scrolling the hero walks the whole apartment and ends at the water. Using
# only the interior clip drops the pool entirely, which is the single most
# recognisable shot in the set.
#
# The two clips are joined with a short `xfade` rather than a hard cut — in a
# scrubbed video a hard cut reads as a glitch, because the viewer controls the
# playhead and can sit right on the splice.
#
# Sources are the original 1280x720 renders, NOT the 832x464 copy that came
# back through WhatsApp; resolution lost upstream cannot be recovered by any
# encoder setting.
#
# Encoder settings here are the result of measuring frame pacing, not taste.
# The scrub decodes on every seek, so DECODE COST — which tracks bitrate — is
# what makes the hero stutter, and file size is the proxy for it:
#
#   12 MB  →  ~17ms/frame  (smooth)
#   17 MB  →  ~34ms/frame  (visibly janky)
#   27 MB  →  ~30ms/frame  (janky, and slow to buffer)
#
# So the budget is ~12 MB, and the job is to buy the most quality inside it:
#
#  * NO frame interpolation. A 48fps `minterpolate` pass doubles the frames
#    and spends the bitrate budget on synthesised pictures. Dropping it frees
#    enough bits to run a materially lower CRF on real ones.
#  * `-preset veryslow` and a slightly looser GOP (`-g 8`, a keyframe every
#    0.33s) buy ~2 CRF steps at the same file size. Measured: CRF 16 at 12.3MB
#    paces identically to CRF 18 at 12.0MB.
#  * Keyframes still have to be dense. Seeking decodes forward from the
#    nearest one, so a default ~250-frame GOP means chewing a quarter-second
#    of frames per seek and the scrub stalls.
#
# Resolution stays native — upscaling only bakes interpolation blur into the
# file; the GPU scales the decoded frame to the viewport from cleaner pixels.
#
# The generator's sparkle watermark sits at a fixed spot in the lower right
# (roughly x 1135-1200, y 568-625). It is cropped away rather than patched
# with `delogo`: delogo has to invent the pixels underneath and leaves a soft
# smear, whereas cutting 160px off the right removes it outright — and
# `object-cover` was going to crop the sides at most viewport ratios anyway.
set -euo pipefail

A="${1:-source/interior.mp4}"
B="${2:-source/terrace.mp4}"
OUT="public/videos"
mkdir -p "$OUT"

CROP="crop=1120:720:0:0"

# The renders are soft: 1280x720 at ~2 Mbps, shown by the hero at well over
# 1600px wide. Nothing recovers detail that was never captured, but a
# tight-radius unsharp meaningfully lifts *perceived* sharpness — stone
# veining, shelf edges, timber grain. Radius is deliberately small (3) so it
# sculpts fine texture instead of ringing wide halos around every edge.
# Applied before encoding, on the joined timeline.
SHARPEN="unsharp=3:3:1.0:3:3:0.0"
XFADE=0.6
# Offset = first clip's duration minus the fade length.
DUR_A=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$A")
OFFSET=$(awk -v d="$DUR_A" -v f="$XFADE" 'BEGIN{printf "%.3f", d - f}')

common=(-an -c:v libx264 -profile:v high -pix_fmt yuv420p
        -sc_threshold 0 -movflags +faststart)

join_filter="[0:v]${CROP},setpts=PTS-STARTPTS[a];\
[1:v]${CROP},setpts=PTS-STARTPTS[b];\
[a][b]xfade=transition=fade:duration=${XFADE}:offset=${OFFSET}[j]"

echo "→ hero.mp4 (desktop, 24fps native, xfade @ ${OFFSET}s)"
ffmpeg -y -v error -i "$A" -i "$B" \
  -filter_complex "${join_filter};[j]${SHARPEN}[v]" \
  -map "[v]" "${common[@]}" \
  -crf 16 -preset veryslow -g 8 -keyint_min 8 \
  "$OUT/hero.mp4"

# Phones have a much tighter decode and bandwidth budget, so the same shape at
# a far leaner bitrate. Resolution is kept — dropping to 854px saved little and
# phones are high-DPI, so softening was the worse trade.
echo "→ hero-mobile.mp4 (24fps native)"
ffmpeg -y -v error -i "$A" -i "$B" \
  -filter_complex "${join_filter};[j]${SHARPEN}[m]" \
  -map "[m]" "${common[@]}" \
  -crf 27 -preset veryslow -g 8 -keyint_min 8 \
  "$OUT/hero-mobile.mp4"

echo "→ hero-poster.jpg"
ffmpeg -y -v error -ss 0.3 -i "$A" -frames:v 1 \
  -vf "${CROP},${SHARPEN},scale=1920:-2:flags=lanczos" -q:v 2 \
  "public/images/hero-poster.jpg"

echo
for f in "$OUT"/hero.mp4 "$OUT"/hero-mobile.mp4; do
  printf '%-30s %5.1f MB  ' "$f" "$(du -b "$f" | cut -f1 | awk '{print $1/1048576}')"
  ffprobe -v error -select_streams v \
    -show_entries stream=width,height,avg_frame_rate,nb_frames \
    -show_entries format=duration -of csv=p=0 "$f" | tr '\n' ' '
  echo
done
