@echo off
title ARES-X IDPS - Free Public Cloud Server Launcher
echo ==============================================================================
echo  ARES-X IDPS — Starting Platform with Free Public HTTPS Cloud Server
echo ==============================================================================
echo.

cd /d "%~dp0\.."

echo [*] Starting Local Backend & Frontend in Background...
start "ARES-X Core Services" python start.py

timeout /t 5 /nobreak >nul

echo [*] Starting Free Cloudflare Edge HTTPS Tunnel...
python scripts\cloud_tunnel.py 5173

pause
