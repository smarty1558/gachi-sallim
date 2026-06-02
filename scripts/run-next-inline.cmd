@echo off
cd /d "%~dp0\.."
node .\scripts\next-dev-inline.cjs > .\inline-next.log 2> .\inline-next.err.log
