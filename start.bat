@echo off
title ARES-X IDPS - Master Platform Controller
cd /d "%~dp0"

echo ======================================================================
echo           ARES-X IDPS AND DEVSECOPS FULL PLATFORM LAUNCHER
echo ======================================================================
echo [*] Initializing platform in: %CD%

REM 1. Detect Python Executable (Specific paths first, then PATH / py launcher)
set "PYTHON_EXE="

if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" (
    set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
) else if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
    set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
) else (
    where python >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        set "PYTHON_EXE=python"
    ) else (
        where py >nul 2>&1
        if %ERRORLEVEL% EQU 0 (
            set "PYTHON_EXE=py"
        )
    )
)

if "%PYTHON_EXE%"=="" (
    echo [!!] ERROR: Python was not found on your system.
    echo Please install Python 3.11+ or add it to PATH.
    echo.
    pause
    exit /b 1
)

echo [*] Using Python: %PYTHON_EXE%
echo [*] Launching Master Controller (start.py)...
echo.

"%PYTHON_EXE%" start.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [!!] Launcher exited with code %ERRORLEVEL%.
    pause
)

