@echo off
title PlagioGuard - AI Plagiarism Checker
color 0B

:MENU
cls
echo.
echo  ============================================
echo       PlagioGuard - AI Plagiarism Checker
echo  ============================================
echo.
echo   [1] Start Frontend  (React on port 3000)
echo   [2] Start Backend   (FastAPI on port 8000)
echo   [3] Install All Dependencies
echo   [4] Stop All Servers
echo   [0] Exit
echo.
echo  ============================================
echo.

set /p choice="  Enter your choice: "

if "%choice%"=="1" goto START_FRONTEND
if "%choice%"=="2" goto START_BACKEND
if "%choice%"=="3" goto INSTALL_DEPS
if "%choice%"=="4" goto STOP_ALL
if "%choice%"=="0" goto EXIT

echo.
echo  [!] Invalid choice. Try again.
timeout /t 2 >nul
goto MENU

:: ─────────────────────────────────────────────
:START_FRONTEND
:: ─────────────────────────────────────────────
cls
echo.
echo  [*] Starting Frontend (React + Vite)...
echo  [*] URL: http://localhost:3000
echo.
cd /d "%~dp0frontend"
start "PlagioGuard-Frontend" cmd /k "npx vite --host --port 3000"
echo  [OK] Frontend server launched in new window.
echo.
pause
goto MENU

:: ─────────────────────────────────────────────
:START_BACKEND
:: ─────────────────────────────────────────────
cls
echo.
echo  [*] Starting Backend (Python FastAPI)...
echo  [*] URL: http://localhost:8000
echo  [*] API Docs: http://localhost:8000/docs
echo.
cd /d "%~dp0backend"
start "PlagioGuard-Backend" cmd /k "python main.py"
echo  [OK] Backend server launched in new window.
echo.
pause
goto MENU

:: ─────────────────────────────────────────────
:INSTALL_DEPS
:: ─────────────────────────────────────────────
cls
echo.
echo  ========== Installing Dependencies ==========
echo.
echo  [1/2] Installing frontend packages (npm)...
echo.
cd /d "%~dp0frontend"
call npm install
echo.
echo  [2/2] Installing backend packages (pip)...
echo.
cd /d "%~dp0backend"
pip install -r requirements.txt
echo.
if %ERRORLEVEL%==0 (
    echo  [OK] All dependencies installed!
) else (
    echo  [!] Some packages may have failed. Check above.
)
echo.
pause
goto MENU

:: ─────────────────────────────────────────────
:STOP_ALL
:: ─────────────────────────────────────────────
cls
echo.
echo  [*] Stopping all PlagioGuard servers...
echo.
taskkill /FI "WINDOWTITLE eq PlagioGuard-Frontend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq PlagioGuard-Backend*" /F >nul 2>&1
echo  [OK] All servers stopped.
echo.
pause
goto MENU

:: ─────────────────────────────────────────────
:EXIT
:: ─────────────────────────────────────────────
cls
echo.
echo  [*] Goodbye!
echo.
timeout /t 1 >nul
exit /b 0
