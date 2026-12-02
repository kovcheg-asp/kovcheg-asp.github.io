@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo Открой на телефоне (тот же Wi-Fi), адрес с 192.168...:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do echo    %%a:8000
echo.
python -m http.server 8000
pause