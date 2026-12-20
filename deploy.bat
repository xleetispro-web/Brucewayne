@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ==================================================
echo   Rentmojo - One-Click Pull, Build & Restart
echo ==================================================

if not exist "logs" mkdir "logs"

if exist ".git" (
  echo [1/5] Pulling latest updates from Git...
  git pull --ff-only
  if errorlevel 1 (
    echo [WARN] git pull returned non-zero status. Continuing with local files...
  )
) else (
  echo [1/5] No .git directory found. Building local files directly...
)

echo [2/5] Installing/updating dependencies...
call npm install
if errorlevel 1 goto :fail

echo [3/5] Building fresh Vite production bundle (dist/)...
call npm run build
if errorlevel 1 goto :fail

echo [4/5] Reloading PM2 production server...
where pm2 >nul 2>nul
if %errorlevel%==0 (
  call pm2 reload ecosystem.config.cjs --env production --update-env 2>nul
  if errorlevel 1 (
    call pm2 start ecosystem.config.cjs --env production
    if errorlevel 1 goto :fail
  )
  call pm2 save
) else (
  echo [ERROR] PM2 is not installed globally. Run: npm install -g pm2
  goto :fail
)

echo [5/5] Verifying server health endpoint...
timeout /t 2 /nobreak >nul
powershell -NoProfile -Command "try { $r = Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -TimeoutSec 5; Write-Host ('Health OK: ' + ($r | ConvertTo-Json -Compress)) -ForegroundColor Green } catch { Write-Host 'Health check failed!' -ForegroundColor Red; exit 1 }"
if errorlevel 1 goto :fail

echo.
echo Deployment complete! Site is live behind Caddy/Nginx on ports 80/443.
goto :eof

:fail
echo.
echo [ERROR] Deployment failed! Review logs with: pm2 logs rentmojo-web
pause
exit /b 1
