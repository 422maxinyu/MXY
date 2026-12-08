@echo off
chcp 65001 >nul
title 小米商城 - 本地预览

cd /d "%~dp0frontend"
echo 正在启动本地服务器（端口 8000）...
start "" "http://127.0.0.1:8000/index.html"

where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8000 --bind 127.0.0.1
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py -m http.server 8000 --bind 127.0.0.1
  ) else (
    echo 未检测到 Python，请安装 Python 3，或用 VS Code 的 Live Server 打开 index.html。
    pause
  )
)
