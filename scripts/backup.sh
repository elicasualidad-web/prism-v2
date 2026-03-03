#!/bin/bash
STAMP=$(date '+%Y-%m-%d_%H%M')
SRC="/home/ali/.openclaw/workspace/prism"
DEST="/home/ali/.openclaw/workspace/prism_backup_manual_${STAMP}"
echo "[backup] Creating $DEST ..."
rsync -a --exclude='.git' --exclude='frontend/node_modules' --exclude='backend/.venv' \
    --exclude='.ops/*.log' "$SRC/" "$DEST/"
echo "[backup] Done: $(du -sh "$DEST" | cut -f1)"
