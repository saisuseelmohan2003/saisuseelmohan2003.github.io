@echo off
rem Double-click to preview the portfolio on this computer. Close this window (or press Ctrl+C) to stop.
setlocal
cd /d "%~dp0"
where npm >nul 2>&1 || (echo Node.js is not installed. Follow step 1 in UPDATE-GUIDE.md, then try again. & pause & exit /b 1)
if not exist node_modules (
  echo Installing the site's building blocks. This happens once and takes about a minute...
  call npm ci || (echo Install failed. Check your internet connection and try again. & pause & exit /b 1)
)
echo.
echo Starting the preview. Your browser opens at http://localhost:4321/
echo If the page is blank at first, wait a few seconds and press F5.
echo To stop the preview, close this window.
echo.
start "" http://localhost:4321/
call npm run dev
pause
