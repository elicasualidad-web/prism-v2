#!/bin/bash
# PRISM Monitoring & Alert Script
# Checks: disk, memory, CPU, service health
# Run via cron: */5 * * * * /home/ali/.openclaw/workspace/prism/.ops/monitor.sh

LOG_FILE="/home/ali/.openclaw/workspace/prism/.ops/monitor.log"
ALERT_LOG="/home/ali/.openclaw/workspace/prism/.ops/alerts.log"

# Thresholds
DISK_THRESHOLD=90  # %
MEM_THRESHOLD=90   # %
CPU_THRESHOLD=90   # %
API_TIMEOUT=10     # seconds

alert() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] ALERT: $1" | tee -a "$ALERT_LOG"
}

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
}

log "--- Monitor check started ---"

# 1. Disk usage
DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | tr -d '%')
if [ "$DISK_USAGE" -gt "$DISK_THRESHOLD" ]; then
    alert "Disk usage high: ${DISK_USAGE}% (threshold: ${DISK_THRESHOLD}%)"
else
    log "Disk: ${DISK_USAGE}% OK"
fi

# 2. Memory usage
MEM_TOTAL=$(free | grep Mem | awk '{print $2}')
MEM_USED=$(free | grep Mem | awk '{print $3}')
MEM_USAGE=$((MEM_USED * 100 / MEM_TOTAL))
if [ "$MEM_USAGE" -gt "$MEM_THRESHOLD" ]; then
    alert "Memory usage high: ${MEM_USAGE}% (threshold: ${MEM_THRESHOLD}%)"
else
    log "Memory: ${MEM_USAGE}% OK"
fi

# 3. CPU load (1-min average)
CPU_LOAD=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | tr -d ',')
CPU_CORES=$(nproc)
CPU_USAGE=$(echo "$CPU_LOAD * 100 / $CPU_CORES" | bc 2>/dev/null || echo 0)
if [ "${CPU_USAGE%.*}" -gt "$CPU_THRESHOLD" ]; then
    alert "CPU load high: ${CPU_USAGE}% (load: $CPU_LOAD, cores: $CPU_CORES)"
else
    log "CPU: ${CPU_USAGE}% OK (load: $CPU_LOAD)"
fi

# 4. Service health checks
for service in prism-backend prism-frontend prism-tunnel-backend prism-tunnel-frontend; do
    # Check multiple times to avoid race conditions during startup
    if systemctl --user is-active --quiet "$service"; then
        log "$service: running"
    elif systemctl --user is-failed --quiet "$service"; then
        alert "$service: FAILED state - attempting restart"
        systemctl --user reset-failed "$service" 2>/dev/null || true
        systemctl --user restart "$service" 2>/dev/null
        sleep 3
        if systemctl --user is-active --quiet "$service"; then
            alert "$service: restart successful"
        else
            alert "$service: restart FAILED"
        fi
    else
        # Service might be activating/stopping, check again
        sleep 1
        if systemctl --user is-active --quiet "$service"; then
            log "$service: running (after delay)"
        else
            log "$service: not active (may be starting/stopping)"
        fi
    fi
done

# 5. API endpoint health
API_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time $API_TIMEOUT "https://api.prism.garden/api/auth/me" 2>/dev/null)
if [ "$API_STATUS" = "401" ] || [ "$API_STATUS" = "200" ]; then
    log "API: OK (status $API_STATUS)"
else
    alert "API health check failed: status $API_STATUS"
fi

# 6. Frontend health
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time $API_TIMEOUT "https://app.prism.garden" 2>/dev/null)
if [ "$FRONTEND_STATUS" = "200" ]; then
    log "Frontend: OK (status $FRONTEND_STATUS)"
else
    alert "Frontend health check failed: status $FRONTEND_STATUS"
fi

# 7. MongoDB health
if pgrep -x mongod > /dev/null; then
    log "MongoDB: running"
else
    alert "MongoDB: NOT RUNNING"
fi

log "--- Monitor check complete ---"
