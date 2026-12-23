@echo off
rem ============================================================
rem  NEW-HOMEPAGE mirror - setup on the server PC
rem  Right-click > Run as administrator (to open port 4403).
rem
rem  ASCII only on purpose (see start.bat). setup.mjs prints Japanese.
rem ============================================================
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

node "%~dp0setup.mjs" %*
echo.
pause
exit /b 0

:nonode
echo.
echo   [STOP] Node.js is not installed.
echo   Open https://nodejs.org/ja and install the LTS version,
echo   then run this file again as Administrator.
echo.
pause
exit /b 1
