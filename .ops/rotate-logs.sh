#!/bin/bash
# PRISM Log Rotation Script
# Run via cron: 0 3 * * * /home/ali/.openclaw/workspace/prism/.ops/rotate-logs.sh

LOG_DIR="/home/ali/.openclaw/workspace/prism/.ops"
MAX_SIZE="100M"  # Rotate if larger than this
KEEP_DAYS=7

echo "[$(date)] Starting log rotation..."

for log in "$LOG_DIR"/*.log; do
    [ -f "$log" ] || continue
    
    # Check size (rough check using ls)
    size=$(stat -f%z "$log" 2>/dev/null || stat -c%s "$log" 2>/dev/null || echo 0)
    
    if [ "$size" -gt 104857600 ]; then
        # Rotate: move current to .1, compress old ones
        for i in 6 5 4 3 2 1; do
            j=$((i+1))
            [ -f "$log.$i.gz" ] && mv "$log.$i.gz" "$log.$j.gz" 2>/dev/null
        done
        [ -f "$log" ] && mv "$log" "$log.1" && gzip "$log.1" 2>/dev/null
        touch "$log"
        echo "[$(date)] Rotated: $log ($(numfmt --to=iec $size 2>/dev/null || echo $size bytes))"
    fi
done

# Clean old compressed logs
find "$LOG_DIR" -name "*.log.*.gz" -mtime +$KEEP_DAYS -delete 2>/dev/null

echo "[$(date)] Log rotation complete."
