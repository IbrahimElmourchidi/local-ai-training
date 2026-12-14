#!/usr/bin/env bash
# Copies the static sites (../sites) into the Android app's assets, so the
# APK serves them from file:///android_asset/sites/. Run before every build
# (tool/build_apk.sh does). The copy is not committed (.gitignore).
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
src="$here/../sites/"
dst="$here/android/app/src/main/assets/sites/"
mkdir -p "$dst"
rsync -a --delete --exclude '*.md' "$src" "$dst"
echo "synced $(find "$dst" -type f | wc -l) files -> android/app/src/main/assets/sites/"
