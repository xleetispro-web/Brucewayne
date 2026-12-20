@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ==================================================
echo   Rentmojo - Windows Server Production Starter
echo ==================================================

if not exist "logs" mkdir "logs"

if not exist "node_modules" (
  echo [1/4] Installing npm dependencies...
  call npm install
  if errorlevel 1 goto :fail
) else (
  echo [1/4] node_modules found. Skipping install.
)

if not exist "dist\index.html" (
  echo [2/4] Building production bundle into dist/...
  call npm run build
  if errorlevel 1 goto :fail
) else (
  echo [2/4] Production bundle dist\index.html is ready.
)

where pm2 >nul 2>nul
if %errorlevel%==0 (
  echo [3/4] Starting Rentmojo via PM2...
  call pm2 reload ecosystem.config.cjs --env production --update-env 2>nul
  if errorlevel 1 (
    call pm2 start ecosystem.config.cjs --env production
    if errorlevel 1 goto :fail
  )
  call pm2 save
  echo [4/4] Done! Current PM2 status:
  call pm2 status
) else (
  echo [3/4] PM2 not found. Starting directly with Node.js (npm start)...
  call npm start
)
goto :eof

:fail
echo.
echo [ERROR] Startup failed! Check the error message above.
pause
exit /b 1
