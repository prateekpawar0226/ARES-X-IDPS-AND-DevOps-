#!/usr/bin/env bash
# ═════════════════════════════════════════════════════════════
# ARES-X IDPS — Linux / macOS Local Deployment Runbook
# ═════════════════════════════════════════════════════════════

set -e

echo "======================================================================"
echo "         ARES-X IDPS — LOCAL DEPLOYMENT LAUNCHER"
echo "======================================================================"

echo "[*] Checking Python environment..."
python3 --version || { echo "[!!] Python3 not found"; exit 1; }

echo "[*] Checking Node.js environment..."
node --version || { echo "[!!] Node.js not found"; exit 1; }

echo "[*] Starting Backend Server (Port 8000)..."
(cd backend && python3 run.py) &
BACKEND_PID=$!

echo "[*] Starting Frontend Dashboard (Port 5173)..."
(cd frontend && npx vite --port 5173 --host 127.0.0.1) &
FRONTEND_PID=$!

echo "======================================================================"
echo "  ARES-X IDPS Running:"
echo "  - Frontend: http://127.0.0.1:5173"
echo "  - Backend:  http://127.0.0.1:8000"
echo "======================================================================"

wait $BACKEND_PID $FRONTEND_PID
