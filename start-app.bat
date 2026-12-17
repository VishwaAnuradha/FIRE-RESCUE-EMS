@echo off
title Airport Fire & Rescue Service - System Launcher
color 0b
echo ========================================================
echo   Starting Airport Fire & Rescue Management System
echo ========================================================
echo.
echo [1/2] Launching Backend API server on port 5000...
start "Fire & Rescue - Backend API (Port 5000)" cmd /k "cd /d %~dp0backend && npm run dev"
echo [2/2] Launching Frontend Web UI on port 5173...
start "Fire & Rescue - Frontend UI (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"
echo.
echo ========================================================
echo   System is now online!
echo   Open your browser to: http://localhost:5173
echo ========================================================
timeout /t 5
