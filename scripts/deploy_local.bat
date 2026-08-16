@echo off
REM ═════════════════════════════════════════════════════════════
REM ARES-X IDPS — Windows Local Automated Deployment Runbook
REM ═════════════════════════════════════════════════════════════

echo ======================================================================
echo          ARES-X IDPS — LOCAL DEPLOYMENT LAUNCHER
echo ======================================================================

echo [*] Checking Python environment...
python --version
if %ERRORLEVEL% NEQ 0 (
    echo [!!] Python is not installed or not on PATH.
    exit /b 1
)

echo [*] Checking Node.js environment...
node --version
if %ERRORLEVEL% NEQ 0 (
    echo [!!] Node.js is not installed or not on PATH.
    exit /b 1
)

echo [*] Launching Backend Server on port 8000...
start "ARES-X Backend" cmd /k "cd backend && python run.py"

echo [*] Launching Frontend Dashboard on port 5173...
start "ARES-X Frontend" cmd /k "cd frontend && npx vite --port 5173 --host 127.0.0.1"

echo.
echo ======================================================================
echo   ARES-X IDPS Successfully Started!
echo   - Frontend: http://127.0.0.1:5173
echo   - Backend:  http://127.0.0.1:8000
echo   - API Docs: http://127.0.0.1:8000/docs
echo ======================================================================
