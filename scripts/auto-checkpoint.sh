#!/usr/bin/env bash
set -euo pipefail

REPO="/home/ali/.openclaw/workspace/prism"
LOG="$REPO/.ops/checkpoints.log"
TS="$(date -Is)"

cd "$REPO"

# Only checkpoint when there is real work (tracked/untracked changes)
if git diff --quiet && git diff --cached --quiet && [ -z "$(git ls-files --others --exclude-standard)" ]; then
  echo "$TS\tSKIP\tclean" >> "$LOG"
  exit 0
fi

git add -A
if git diff --cached --quiet; then
  echo "$TS\tSKIP\tnothing-staged" >> "$LOG"
  exit 0
fi

msg="checkpoint: $(date '+%Y-%m-%d %H:%M %Z')"
git commit -m "$msg" >/dev/null
hash="$(git rev-parse --short HEAD)"
subject="$(git log -1 --pretty=%s)"
echo "$TS\tCOMMIT\t$hash\t$subject" >> "$LOG"
