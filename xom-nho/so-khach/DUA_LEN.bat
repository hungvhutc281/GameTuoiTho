@echo off
chcp 65001 >nul
cd /d "%~dp0"
set WRANGLER_SEND_METRICS=false
call npx --yes wrangler@4.160.0 d1 execute xom-nho-so-khach --remote --file bang.sql || (pause & exit /b 1)
call npx --yes wrangler@4.160.0 deploy || (pause & exit /b 1)
echo.
echo Xong! Trang quan ly: https://xom-nho-so-khach.road-mailman-3e5.workers.dev
pause
