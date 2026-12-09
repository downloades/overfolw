@echo off
title [CODE-ON] Buffer Overflow Security Simulator
cd /d "%~dp0"

echo ==============================================================================
echo   [CODE-ON] Interactive Memory Security Simulator (Windows 11)
echo ==============================================================================
echo.

REM 1. Check node_modules
if exist "node_modules\" goto :modules_ok
echo [*] Installing dependencies (npm install)...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed. Please check Node.js installation.
    pause
    exit /b 1
)

:modules_ok
echo [*] Dependencies verified.

REM 2. Start Vite dev server in background with explicit working directory
echo [*] Starting local Vite server at http://localhost:5173...
start "Vite Server" /min cmd /c "cd /d %~dp0 && npm run dev"

REM Wait 3 seconds safely
ping 127.0.0.1 -n 4 >nul

REM 3. Launch browser in App Mode (--app)
echo [*] Launching booth display browser...

set "EDGE1=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
set "EDGE2=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "CHROME1=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME2=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if exist "%EDGE1%" (
    start "" "%EDGE1%" --app=http://localhost:5173
    goto :done
)
if exist "%EDGE2%" (
    start "" "%EDGE2%" --app=http://localhost:5173
    goto :done
)
if exist "%CHROME1%" (
    start "" "%CHROME1%" --app=http://localhost:5173
    goto :done
)
if exist "%CHROME2%" (
    start "" "%CHROME2%" --app=http://localhost:5173
    goto :done
)

REM Fallback: default browser
start http://localhost:5173

:done
echo.
echo ==============================================================================
echo   Simulator successfully started! (http://localhost:5173)
echo   Close this window when your booth demo ends.
echo ==============================================================================
pause