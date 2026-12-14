#!/usr/bin/env bash
# Builds the offline reader APK: sync the sites, build a release APK, and put
# a copy in dist/ (not committed). Usage: tool/build_apk.sh [flutter binary]
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
flutter="${1:-flutter}"
"$here/tool/sync_sites.sh"
cd "$here"
"$flutter" build apk --release
mkdir -p dist
cp build/app/outputs/flutter-apk/app-release.apk dist/localai-tutorials.apk
echo "APK: $here/dist/localai-tutorials.apk ($(du -h dist/localai-tutorials.apk | cut -f1))"
