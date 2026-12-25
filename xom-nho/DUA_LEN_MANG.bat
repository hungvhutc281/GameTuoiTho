@echo off
chcp 65001 >nul
cd /d "%~dp0"
set WRANGLER_SEND_METRICS=false
if not exist node_modules call npm install
call npm run build || (pause & exit /b 1)
echo.
echo Lan dau se mo trinh duyet de dang nhap Cloudflare. Bam Allow roi quay lai day.
echo.
call npx --yes wrangler@4.160.0 deploy || (pause & exit /b 1)
echo.
echo Xong! Mo dia chi https o tren de xem ban moi.
pause
