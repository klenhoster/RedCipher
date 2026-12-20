@echo off
cd /d "%~dp0"
call npm install --ignore-scripts
if errorlevel 1 goto fail
call node node_modules\electron\install.js
if errorlevel 1 goto fail
call npm start
if errorlevel 1 goto fail
exit /b 0
:fail
echo.
echo FAILED - see the error above.
pause
