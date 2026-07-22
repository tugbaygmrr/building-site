#!/usr/bin/env bash
# Generates the site's local imagery from the two original 1280x720 renders
# in `source/`. Re-run to refresh every plate in one pass.
#
#   bash scripts/make-images.sh
#
# Frame map — source/interior.mp4 (10s, one continuous interior move):
#   0.3 koridor + ahşap duvar · 1.6 koridor derinlik · 2.9 salon/mutfak geniş
#   4.2 mutfak adası · 5.5 yemek + şömine · 6.8 şömine yakın
#   8.1 spiral merdiven · 9.4 cam cepheden silüet
#
# Frame map — source/terrace.mp4 (10s, terrace/pool move):
#   0.3 içeriden terasa · 2.7 salon + havuz · 3.9 havuz kenarı
#   5.1 havuz + silüet · 7.5 havuz geniş · 8.7 gün batımı silüet
#
# Landscape 16:9, portrait 3:4, process plates 4:5. Output sizes stay close to
# the 720p source so upscaling stays mild — enlarging further costs bytes
# without adding detail.
set -euo pipefail

OUT="public/images"
mkdir -p "$OUT"

# Same fixed-position generator watermark as the video, cropped away first so
# every downstream aspect crop works against clean 1120x720 pixels. Note this
# is why the landscape plate is driven from width (in_w:in_w*9/16) — 1120px
# can no longer yield a 1280-wide 16:9 frame.
CROP="crop=1120:720:0:0"

# land <src> <time> <name>  — 1600x900
land() {
  ffmpeg -y -v error -ss "$2" -i "source/$1.mp4" -frames:v 1 \
    -vf "$CROP,crop=in_w:in_w*9/16,scale=1600:900:flags=lanczos,unsharp=3:3:0.4:3:3:0.0" \
    -q:v 2 "$OUT/$3.jpg"
}

# port <src> <time> <x-offset-ratio> <name>  — 720x960
port() {
  ffmpeg -y -v error -ss "$2" -i "source/$1.mp4" -frames:v 1 \
    -vf "$CROP,crop=in_h*3/4:in_h:(in_w-in_h*3/4)*$3:0,scale=720:960:flags=lanczos,unsharp=3:3:0.4:3:3:0.0" \
    -q:v 2 "$OUT/$4.jpg"
}

# plate <src-basename> <name>  — 1440x960, the delivered still at its native
# 3:2, UNCROPPED. The frame in ManifestoSection is 3:2 to match, so nothing is
# lost; cropping these to portrait threw away the Bosphorus and the Aegean
# horizon, which is exactly what identifies each location.
plate() {
  ffmpeg -y -v error -i "source/$1.png"     -vf "scale=1440:960:flags=lanczos,unsharp=3:3:0.4:3:3:0.0"     -q:v 2 "$OUT/$2.jpg"
}

# cover <src-basename> <name>  — 1920x1280, delivered still at native 3:2.
# Used for the full-bleed project layers, which are sized by the viewport, so
# `object-cover` trims a little top/bottom on wide screens — unavoidable for a
# full-screen backdrop, and the compositions tolerate it.
cover() {
  ffmpeg -y -v error -i "source/$1.png"     -vf "scale=1920:1280:flags=lanczos,unsharp=3:3:0.4:3:3:0.0"     -q:v 2 "$OUT/$2.jpg"
}

# tall <src> <time> <x-offset-ratio> <name>  — 900x1125 (4:5)
tall() {
  ffmpeg -y -v error -ss "$2" -i "source/$1.mp4" -frames:v 1 \
    -vf "$CROP,crop=in_h*4/5:in_h:(in_w-in_h*4/5)*$3:0,scale=900:1125:flags=lanczos,unsharp=3:3:0.4:3:3:0.0" \
    -q:v 2 "$OUT/$4.jpg"
}

# --- project covers -------------------------------------------------------
cover cover-eleva-one project-eleva-one  # Boğaz'a bakan salon, gece
cover cover-vela      project-vela       # otantik villa salonu, gün batımı
cover cover-armon     project-armon      # kıyıya inen teraslı villa kümesi
cover cover-noma      project-noma       # körfeze bakan ekili teraslar

# --- manifesto plates -----------------------------------------------------
# Delivered renders, not video frames: the İstanbul tower over the Bosphorus
# and the Bodrum villa above the Aegean.
plate plate-eleva-one manifesto-01
plate plate-vela      manifesto-02

# --- philosophy -----------------------------------------------------------
# Delivered render: deep eave, olive shadow on plaster, the sea beyond — it
# illustrates the four principles far better than any frame of the walkthrough.
plate plate-philosophy philosophy-main

# --- selected works gallery ----------------------------------------------
port interior 0.3  0.15 gallery-01      # koridor
land interior 2.9       gallery-02      # salon/mutfak
port interior 6.8  0.55 gallery-03      # şömine
land interior 5.5       gallery-04      # yemek + şömine
port interior 8.1  0.35 gallery-05      # spiral merdiven
land terrace  2.7       gallery-06      # salon + havuz
port terrace  7.5  0.55 gallery-07      # havuz kenarı

# --- process --------------------------------------------------------------
tall interior 0.3  0.20 process-vision
tall interior 4.2  0.50 process-design
tall interior 8.1  0.35 process-construction
tall terrace  8.7  0.55 process-life

# --- statement background -------------------------------------------------
land interior 9.4 statement-bg          # cam cepheden gün batımı

echo "generated:"
ls -1 "$OUT"
