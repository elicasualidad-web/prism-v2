#!/bin/bash
echo "[restart-backend] Stopping old uvicorn..."
pkill -f "uvicorn server:app --host 127.0.0.1 --port 8002" || true
sleep 2
echo "[restart-backend] Starting..."
cd /home/ali/.openclaw/workspace/prism/backend
nohup ./.venv/bin/uvicorn server:app --host 127.0.0.1 --port 8002 \
    >> /home/ali/.openclaw/workspace/prism/.ops/backend-8002.log 2>&1 &
sleep 3
curl -s http://127.0.0.1:8002/api/health && echo " — backend OK" || echo " — backend FAILED"
