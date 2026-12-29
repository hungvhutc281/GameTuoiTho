@echo off
chcp 65001 >nul
cd /d "%~dp0"
set WRANGLER_SEND_METRICS=false
echo Go mat khau moi roi bam Enter. Moi may dang mo trang quan ly se phai dang nhap lai.
call npx --yes wrangler@4.160.0 secret put MAT_KHAU
pause
