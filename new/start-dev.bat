@echo off
echo Starting Breathe-Smart Development Servers...
echo.

REM Start backend in a new window
start "Backend Server" cmd /k "cd /d "%~dp0Breathe-Smart2.0 (1)\backend" && npm start"

REM Start frontend in current window
cd /d "%~dp0"
npm run dev

pause
