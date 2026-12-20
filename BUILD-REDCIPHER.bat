@echo off
cd /d "%~dp0"
call npm install --ignore-scripts
if errorlevel 1 goto fail
call node node_modules\electron\install.js
if errorlevel 1 goto fail
call npm run dist
if errorlevel 1 goto fail
echo.
echo SUCCESS - installer is in the release folder.
pause
exit /b 0
:fail
echo.
echo BUILD FAILED - see the error above.
pause
