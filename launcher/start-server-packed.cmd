@echo off
title 같이살림 개발 서버
cd /d "C:\Users\USER\Documents\New project 4"
echo 같이살림 개발 서버를 시작합니다.
echo.
echo 주소: http://localhost:3000
echo.
echo 이 창을 닫으면 서버가 종료됩니다.
echo.
node .\scripts\next-dev-inline.cjs
echo.
echo 서버가 종료되었습니다.
pause
