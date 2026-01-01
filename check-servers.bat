@echo off
title AI Project Management - Status Check
color 0B
echo.
echo ========================================
echo   AI PROJECT MANAGEMENT - STATUS CHECK
echo ========================================
echo.

echo 🔍 Checking server status...
echo.

REM Check Backend
echo 🔧 Backend (Port 5000):
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% == 0 (
    echo    ✅ RUNNING - http://localhost:5000
    curl -s http://localhost:5000/api/health
) else (
    echo    ❌ NOT RUNNING
)

echo.

REM Check Frontend
echo 🌐 Frontend (Port 3000):
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% == 0 (
    echo    ✅ RUNNING - http://localhost:3000
) else (
    echo    ❌ NOT RUNNING
)

echo.

REM Check MongoDB
echo 🗄️ MongoDB (Port 27017):
netstat -an | findstr :27017 >nul 2>&1
if %errorlevel% == 0 (
    echo    ✅ DETECTED on port 27017
) else (
    echo    ⚠️  NOT DETECTED
    echo    💡 Install: docker run -d -p 27017:27017 mongo:7.0
)

echo.

REM Check Node.js processes
echo 🔍 Node.js Processes:
tasklist /fi "imagename eq node.exe" 2>nul | findstr node.exe >nul
if %errorlevel% == 0 (
    echo    ✅ Node.js processes running
    tasklist /fi "imagename eq node.exe" | findstr node.exe
) else (
    echo    ❌ No Node.js processes found
)

echo.
echo ========================================
echo 🌐 Quick Links:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo    API Health: http://localhost:5000/api/health
echo ========================================
echo.

REM Ask if user wants to open application
set /p choice="Open application in browser? (y/n): "
if /i "%choice%"=="y" (
    start http://localhost:3000
    echo 🌐 Application opened in browser!
)

echo.
pause