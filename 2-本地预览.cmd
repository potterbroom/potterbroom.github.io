@echo off
cd /d "%~dp0"
if not exist node_modules\hexo\bin\hexo (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
call npm.cmd run server -- --open
if errorlevel 1 goto failed
pause
exit /b 0
:failed
echo Operation failed. See the message above.
pause
exit /b 1

