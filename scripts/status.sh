#!/bin/bash
echo "=== Prism Status ==="
echo -n "Backend (8002): "; curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8002/api/health; echo
echo -n "Frontend (3000): "; curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/; echo
echo -n "app.prism.garden: "; curl -s -o /dev/null -w "%{http_code}" https://app.prism.garden/; echo
echo -n "api.prism.garden/health: "; curl -s -o /dev/null -w "%{http_code}" https://api.prism.garden/api/health; echo
echo "--- Processes ---"
pgrep -af "uvicorn server:app" | grep -v grep || echo "Backend: NOT running"
pgrep -af "craco.*start" | grep workspace/prism | grep -v grep || echo "Frontend: NOT running"
pgrep -af "cloudflared.*prism-frontend\|cloudflared.*prism-backend" | grep -v grep || echo "Tunnels: NOT running"
echo "--- systemd ---"
systemctl is-active prism-backend.service 2>/dev/null && echo "prism-backend.service: active" || echo "prism-backend.service: inactive"
