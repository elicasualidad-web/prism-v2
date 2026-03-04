#!/bin/bash
# PRISM Automated Backup Script
# Backs up: code, config, database, uploads
# Run via cron: 0 2 * * * /home/ali/.openclaw/workspace/prism/.ops/backup.sh

set -e

DATE=$(date +%Y%m%d_%H%M)
BACKUP_DIR="/home/ali/.openclaw/workspace/prism/.ops/backups"
PRISM_DIR="/home/ali/.openclaw/workspace/prism"
RETENTION_DAYS=7

mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting PRISM backup..."

# 1. Git bundle (code + history)
echo "[$(date)] Creating git bundle..."
cd "$PRISM_DIR"
git bundle create "$BACKUP_DIR/prism_code_$DATE.bundle" --all 2>/dev/null || \
    tar czf "$BACKUP_DIR/prism_code_$DATE.tar.gz" --exclude='node_modules' --exclude='__pycache__' --exclude='.venv' -C "$PRISM_DIR" .

# 2. Config files
echo "[$(date)] Backing up configs..."
tar czf "$BACKUP_DIR/prism_config_$DATE.tar.gz" \
    -C "$PRISM_DIR" .env frontend/.env backend/.env 2>/dev/null || true
tar czf "$BACKUP_DIR/cloudflared_config_$DATE.tar.gz" -C "$HOME" .cloudflared/*.yml .cloudflared/*.json 2>/dev/null || true

# 3. Database dump (if mongodump available)
if command -v mongodump &> /dev/null; then
    echo "[$(date)] Dumping MongoDB..."
    mongodump --db=prism --out="$BACKUP_DIR/prism_db_$DATE" 2>/dev/null && \
        tar czf "$BACKUP_DIR/prism_db_$DATE.tar.gz" -C "$BACKUP_DIR" "prism_db_$DATE" && \
        rm -rf "$BACKUP_DIR/prism_db_$DATE" || echo "[$(date)] MongoDB dump failed"
else
    echo "[$(date)] mongodump not available, skipping DB backup"
fi

# 4. Systemd services
echo "[$(date)] Backing up systemd services..."
tar czf "$BACKUP_DIR/prism_services_$DATE.tar.gz" -C "$HOME" .config/systemd/user/prism-*.service 2>/dev/null || true

# 5. Create manifest
echo "[$(date)] Creating manifest..."
cat > "$BACKUP_DIR/backup_$DATE.manifest" << EOF
PRISM Backup $DATE
==================
Files:
$(ls -lh "$BACKUP_DIR"/*_$DATE* 2>/dev/null | awk '{print $9, $5}')

Git commit: $(cd "$PRISM_DIR" && git rev-parse --short HEAD 2>/dev/null || echo "N/A")
EOF

# Cleanup old backups
echo "[$(date)] Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "prism_*_*.tar.gz" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
find "$BACKUP_DIR" -name "prism_*_*.bundle" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true
find "$BACKUP_DIR" -name "backup_*.manifest" -mtime +$RETENTION_DAYS -delete 2>/dev/null || true

echo "[$(date)] Backup complete: $BACKUP_DIR/backup_$DATE.manifest"
