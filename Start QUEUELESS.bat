@echo off
setlocal
cd /d "%~dp0"

set "PORT=3000"
set "URL=http://localhost:%PORT%"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js was not found.
  echo Install Node.js 22.5 or newer from https://nodejs.org/
  echo.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "$port = %PORT%; $running = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue; if (-not $running) { Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden; $deadline = (Get-Date).AddSeconds(15); do { Start-Sleep -Milliseconds 300; try { $r = Invoke-WebRequest -Uri ('http://127.0.0.1:' + $port + '/api/public/organizations') -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { break } } catch {} } while ((Get-Date) -lt $deadline) }"

start "" "%URL%"
exit /b 0
