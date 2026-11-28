@echo off
title OutLaw AI - One-Click Launcher
color 0A
cls

echo ======================================================================
echo             ⚡ OutLaw AI — ONE-CLICK LAUNCHER
echo    Autonomous Self-Healing ^& Performance Command Center
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Python Environment...
if not exist "revive-agent-venv\Scripts\python.exe" (
    echo [i] Setting up Python virtual environment...
    python -m venv revive-agent-venv
    call revive-agent-venv\Scripts\activate.bat
    pip install -r revive-agent\requirements.txt
) else (
    echo [OK] Python environment ready.
)

echo.
echo [2/3] Checking Node.js Dependencies...
if not exist "revive-frontend\node_modules" (
    echo [i] Installing frontend packages (this takes a moment on first run)...
    cd revive-frontend
    call npm install
    cd ..
) else (
    echo [OK] Frontend packages ready.
)

echo.
echo [3/3] Starting OutLaw AI Services...
echo  - Starting Python Telemetry Agent on http://127.0.0.1:8000
start /B "" "revive-agent-venv\Scripts\python.exe" "revive-agent\api.py"

timeout /t 2 /nobreak >nul

echo  - Starting Frontend Command Center on http://localhost:3000
cd revive-frontend
start "" http://localhost:3000
call npm run dev -- --port 3000

pause
