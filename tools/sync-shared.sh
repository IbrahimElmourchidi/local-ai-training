#!/usr/bin/env bash
# Copies the shared design system (shared/core.css, shared/core.js) into every
# site that has been scaffolded (has an index.html). Never edit the copies in
# sites/*/assets/core/ by hand. See AGENTS.md rule 5 and docs/DECISIONS.md D-003.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
shared="$root/shared"

for f in core.css core.js; do
  if [[ ! -f "$shared/$f" ]]; then
    echo "missing $shared/$f; build the shared design system first" >&2
    exit 1
  fi
done

count=0
for site in "$root"/sites/phase-*/; do
  [[ -f "$site/index.html" ]] || continue   # not scaffolded yet
  mkdir -p "$site/assets/core"
  cp "$shared/core.css" "$shared/core.js" "$site/assets/core/"
  echo "synced -> ${site#"$root"/}assets/core/"
  count=$((count + 1))
done

echo "done: $count site(s) synced"
