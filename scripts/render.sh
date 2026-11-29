#!/bin/bash
# Usage: scripts/render.sh <video-id>   → out/<id>-vertical.mp4, out/<id>-square.mp4, out/<id>-thumbnail.png
set -e
cd "$(dirname "$0")/.."
ID="$1"
PROPS="{\"editId\":\"$ID\"}"
export NODE_USE_ENV_PROXY=1
npx remotion still Thumbnail "out/$ID-thumbnail.png" --props="$PROPS"
npx remotion render Vertical "out/$ID-vertical.mp4" --props="$PROPS" --crf=18 --audio-bitrate=192k
npx remotion render Square "out/$ID-square.mp4" --props="$PROPS" --crf=18 --audio-bitrate=192k
