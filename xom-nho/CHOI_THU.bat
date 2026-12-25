@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules call npm install
call npm run build || (pause & exit /b 1)
echo.
echo Dien thoai cung Wi-Fi: mo dia chi "Network" 192.168.x.x hien ben duoi.
echo Dong cua so nay de tat game.
echo.
call npm run preview -- --open
pause
