@echo off
cd /d "%~dp0"
if exist ".\GachiSallimServer.exe" (
  ".\GachiSallimServer.exe"
) else (
  echo GachiSallimServer.exe 파일이 없습니다.
  echo 먼저 dotnet publish .\launcher\GachiSallimServer.csproj -c Release -r win-x64 --self-contained false -o . 를 실행하세요.
  pause
)
