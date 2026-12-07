@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -Command "$connection = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue; if ($connection) { Stop-Process -Id $connection.OwningProcess -Force; Write-Host 'QUEUELESS has been stopped.' } else { Write-Host 'QUEUELESS is not running.' }"
echo.
pause
