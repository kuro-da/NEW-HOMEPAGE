@echo off
rem ============================================================
rem  NEW-HOMEPAGE mirror - first install on the .212 PC
rem  Double-click (NOT "Run as administrator").
rem   1) git clone homepage-menu5 into C:\NEW-HOMEPAGE (sign in to GitHub if asked)
rem   2) run server\setup.mjs: stop the old server on 4403, auto start, start
rem  After this, the PC pulls the latest from GitHub every minute.
rem  ASCII only on purpose (cmd.exe reads .bat as CP932).
rem ============================================================
chcp 65001 >nul
set "DIR=C:\NEW-HOMEPAGE"
set "BR=homepage-menu5"
set "URL=https://github.com/kuro-da/NEW-HOMEPAGE.git"

where node >/dev/null 2>nul
if errorlevel 1 (echo [STOP] Node.js not found. Install LTS from https://nodejs.org/ja & pause & exit /b 1)
set "GIT=git"
where git >/dev/null 2>nul
if errorlevel 1 if exist "%ProgramFiles%\Git\cmd\git.exe" set "GIT=%ProgramFiles%\Git\cmd\git.exe"
"%GIT%" --version >/dev/null 2>nul
if errorlevel 1 (echo [STOP] Git not found. Install Git for Windows from https://git-scm.com/download/win , then run this again. & pause & exit /b 1)

if exist "%DIR%\.git" goto update
if exist "%DIR%" (echo [STOP] %DIR% exists but is not a git folder. Rename it, then run this again. & pause & exit /b 1)
echo Downloading the homepage from GitHub into %DIR% ... (sign in to GitHub if a window opens)
"%GIT%" clone --branch %BR% "%URL%" "%DIR%"
if errorlevel 1 (echo [STOP] git clone failed. Check the GitHub sign-in, then run this again. & pause & exit /b 1)
goto setup

:update
echo %DIR% already exists. Updating to the latest %BR% ...
"%GIT%" -C "%DIR%" fetch origin %BR%
"%GIT%" -C "%DIR%" checkout %BR%
"%GIT%" -C "%DIR%" merge --ff-only origin/%BR%

:setup
node "%DIR%\server\setup.mjs"
echo.
pause
