#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "$0")" && pwd)}"
PROJECT_DIR="$(cd "$PROJECT_DIR" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?CAPTURE_URL is required}"
CAPTURE_DIR="${CAPTURE_DIR:?CAPTURE_DIR is required}"
RUNTIME_DIR="${RUNTIME_DIR:-$PROJECT_DIR/.omgithub}"
CAPTURE_SCRIPT="$RUNTIME_DIR/scripts/default-capture.mjs"

[[ -f "$CAPTURE_SCRIPT" ]] || { echo "Missing capture runner: $CAPTURE_SCRIPT" >&2; exit 1; }
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
# The shared runner owns and closes its Chromium instance, waits for the app
# selector to render, then captures the exact URL at desktop and mobile sizes.
/usr/bin/time -p env CAPTURE_URL="$CAPTURE_URL" CAPTURE_DIR="$CAPTURE_DIR" CAPTURE_READY_SELECTOR="#game" node "$CAPTURE_SCRIPT"
/usr/bin/time -p test -s "$CAPTURE_DIR/final-desktop.png"
/usr/bin/time -p test -s "$CAPTURE_DIR/final-mobile.png"
