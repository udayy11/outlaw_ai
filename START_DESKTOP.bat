@echo off
title Outlaw AI - Desktop Application Launcher
color 0B
cls

echo ======================================================================
echo             🖥️ Outlaw AI — NATIVE DESKTOP APP LAUNCHER
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Python Environment...
if not exist "revive-agent-venv\Scripts\python.exe" (
    echo [i] Setting up Python virtual environment...
    python -m venv revive-agent-venv
    call revive-agent-venv\Scripts\activate.bat
    pip install -r revive-agent\requirements.txt
)

echo [2/3] Starting Python Telemetry Agent on port 8000...
start /B "" "revive-agent-venv\Scripts\python.exe" "revive-agent\api.py"

timeout /t 2 /nobreak >nul

echo [3/3] Launching Outlaw AI Desktop Window...
cd revive-frontend
if not exist "dist\index.html" (
    echo [i] Building frontend assets...
    call npm run build
)
call npm run desktop

pause
