@echo off
title Outlaw AI - Stop Services
color 0C
cls

echo ======================================================================
echo             🛑 Outlaw AI — STOP SERVICES
echo ======================================================================
echo.
echo Stopping running Python agent and Node.js servers...

taskkill /F /IM python.exe /FI "WINDOWTITLE eq Outlaw AI*" 2>nul
taskkill /F /IM node.exe /FI "WINDOWTITLE eq Outlaw AI*" 2>nul

echo Done! All services stopped.
pause

