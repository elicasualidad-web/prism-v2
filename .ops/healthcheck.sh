#!/bin/bash
# PRISM Health Check Script
# Checks if all services are running, restarts if needed

BACKEND_URL="https://api.prism.garden/api/auth/me"
FRONTEND_URL="https://app.prism.garden"
LOG_FILE="/home/ali/.openclaw/workspace/prism/.ops/healthcheck.log"

echo "[$(date)] Starting health check..." >> "$LOG_FILE"

# Check backend
BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL" 2>/dev/null)
if [ "$BACKEND_STATUS" != "401" ] && [ "$BACKEND_STATUS" != "200" ]; then
    echo "[$(date)] Backend unhealthy (status: $BACKEND_STATUS), restarting..." >> "$LOG_FILE"
    systemctl --user restart prism-backend.service
    sleep 5
fi

# Check frontend
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" 2>/dev/null)
if [ "$FRONTEND_STATUS" != "200" ]; then
    echo "[$(date)] Frontend unhealthy (status: $FRONTEND_STATUS), restarting..." >> "$LOG_FILE"
    systemctl --user restart prism-frontend.service
    sleep 5
fi

echo "[$(date)] Health check complete. Backend: $BACKEND_STATUS, Frontend: $FRONTEND_STATUS" >> "$LOG_FILE"
