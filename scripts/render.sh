#!/bin/bash
# Usage: scripts/render.sh <video-id> [--draft]
#   full:    out/<id>-vertical.mp4, out/<id>-square.mp4, out/<id>-thumbnail.png
#   --draft: out/<id>-draft.mp4 only (9:16 at half resolution, fast) for test runs and reviews
set -e
cd "$(dirname "$0")/.."
ID="$1"
PROPS="{\"editId\":\"$ID\"}"
export NODE_USE_ENV_PROXY=1
EXTRA=()
[ -n "$REMOTION_BROWSER" ] && EXTRA+=("--browser-executable=$REMOTION_BROWSER")
if [ "$2" = "--draft" ]; then
  npx remotion render Vertical "out/$ID-draft.mp4" --props="$PROPS" --scale=0.5 --crf=28 --audio-bitrate=128k "${EXTRA[@]}"
  exit 0
fi
npx remotion still Thumbnail "out/$ID-thumbnail.png" --props="$PROPS" "${EXTRA[@]}"
npx remotion render Vertical "out/$ID-vertical.mp4" --props="$PROPS" --crf=18 --audio-bitrate=192k "${EXTRA[@]}"
npx remotion render Square "out/$ID-square.mp4" --props="$PROPS" --crf=18 --audio-bitrate=192k "${EXTRA[@]}"
