@echo off
rem ============================================================
rem  NEW-HOMEPAGE mirror - run serve.mjs on the server PC
rem
rem  ASCII only on purpose: Japanese cmd.exe reads .bat as CP932,
rem  so Japanese inside a .bat breaks it. serve.mjs prints Japanese.
rem
rem  serve.mjs pulls the latest from GitHub every minute.
rem  When serve.mjs itself changes it exits, and this loop starts it again.
rem ============================================================
chcp 65001 >nul
cd /d "%~dp0.."
title NEW-HOMEPAGE mirror (port 4403)
set HP_LOOP=1

where node >nul 2>nul
if errorlevel 1 goto nonode

:loop
node serve.mjs 4403
echo.
echo   serve.mjs stopped. Starting again in 5 seconds... (close this window to stop)
timeout /t 5 /nobreak >nul
goto loop

:nonode
echo.
echo   [STOP] Node.js is not installed, or not on PATH.
echo   Open https://nodejs.org/ja and install the LTS version.
echo.
pause
exit /b 1
