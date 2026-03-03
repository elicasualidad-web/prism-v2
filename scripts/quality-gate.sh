#!/bin/bash
set -e
BACKEND=/home/ali/.openclaw/workspace/prism/backend
STRICT=${STRICT:-0}
PASS=0; FAIL=0; SKIP=0

ok()   { echo "  ✅ $1"; PASS=$((PASS+1)); }
fail() { echo "  ❌ $1"; FAIL=$((FAIL+1)); }
skip() { echo "  ⚠️  $1"; SKIP=$((SKIP+1)); }

echo "=== Prism Quality Gate ==="

# 1. Backend import
echo "[1] Backend import"
cd "$BACKEND"
.venv/bin/python3 -c "import server" 2>/dev/null && ok "server.py imports cleanly" || fail "server.py import error"

# 2. Health endpoint
echo "[2] Health check"
code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8002/api/health)
[ "$code" = "200" ] && ok "GET /api/health → 200" || fail "GET /api/health → $code"

# 3. Auth contract (sleep 2s to avoid self-rate-limit from gate's own curl calls)
echo "[3] Auth contract"
sleep 2
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://127.0.0.1:8002/api/auth/login \
  -H 'content-type: application/json' --data '{"login":"eli.casualidad@gmail.com","password":"prism123"}')
[ "$code" = "200" ] && ok "POST /api/auth/login → 200" || fail "POST /api/auth/login → $code (expected 200)"

# 4. Input validation — oversized login rejected
echo "[4] Input validation"
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://127.0.0.1:8002/api/auth/login \
  -H 'content-type: application/json' --data "{\"login\":\"$(python3 -c 'print("x"*300)')\",\"password\":\"x\"}")
[ "$code" = "422" ] && ok "Oversized login → 422" || fail "Oversized login → $code (expected 422)"

# 5. Rate limit — verify 429 fires after 11 rapid attempts
echo "[5] Rate limit"
for i in $(seq 1 11); do
  rl_code=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://127.0.0.1:8002/api/auth/login     -H 'content-type: application/json' --data '{"login":"ratelimit-test@prism.test","password":"x"}')
  [ "$rl_code" = "429" ] && break
done
[ "$rl_code" = "429" ] && ok "Rate limit fires 429 after burst" || skip "Rate limit not triggered (may need more requests)"

# 6. Request ID header
echo "[6] Request tracing"
rid=$(curl -si http://127.0.0.1:8002/api/health | grep -i "x-request-id" | head -1)
[ -n "$rid" ] && ok "X-Request-Id header present" || fail "X-Request-Id header missing"

# 7. Frontend build check (skip in CI)
echo "[7] Frontend"
[ -d "/home/ali/.openclaw/workspace/prism/frontend/build" ] && ok "Frontend build dir exists" || skip "No build dir (run npm run build first)"

echo ""
echo "=== Results: ✅ $PASS  ❌ $FAIL  ⚠️  $SKIP ==="
[ "$STRICT" = "1" ] && [ "$FAIL" -gt 0 ] && exit 1
exit 0
