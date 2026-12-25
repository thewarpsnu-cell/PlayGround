#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "$0")" && pwd)}"
PROJECT_DIR="$(cd "$PROJECT_DIR" && pwd)"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR is required for worker metadata}"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"

[[ "$PORT" =~ ^[0-9]+$ ]] || { echo "PORT must be numeric: $PORT" >&2; exit 1; }
[[ -f "$PROJECT_DIR/app/index.html" ]] || { echo "Missing static game source: $PROJECT_DIR/app/index.html" >&2; exit 1; }

# This is a dependency-free static project; copying the source is its build step.
/usr/bin/time -p mkdir -p "$DIST_DIR" "$OPENCODE_WEB_DIR"
/usr/bin/time -p cp "$PROJECT_DIR/app/index.html" "$DIST_DIR/index.html"
/usr/bin/time -p test -s "$DIST_DIR/index.html"
/usr/bin/time -p /usr/bin/printf '{"project":"%s","directory":"%s"}\n' "$PROJECT_DIR" "$DIST_DIR" > "$OPENCODE_WEB_DIR/deployment-output.json"

cd "$DIST_DIR"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0
