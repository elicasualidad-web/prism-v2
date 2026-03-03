#!/bin/bash
# Rotate Prism backups — keep last 7 days, delete older ones.
BACKUP_DIR="/home/ali/.openclaw/workspace"
KEEP_DAYS=7
echo "[rotate-backups] $(date '+%Y-%m-%d %H:%M:%S') — scanning $BACKUP_DIR"
find "$BACKUP_DIR" -maxdepth 1 -type d -name "prism_*backup*" -mtime +$KEEP_DAYS | while read -r dir; do
    echo "[rotate-backups] Removing old backup: $dir"
    rm -rf "$dir"
done
echo "[rotate-backups] Done."
