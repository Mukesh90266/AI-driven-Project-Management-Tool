@echo off
echo 📊 AI Project Management Tool Status Check
echo ================================================
echo.

echo 🔍 Checking Backend (Port 5000)...
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Backend: RUNNING on http://localhost:5000
) else (
    echo ❌ Backend: NOT RUNNING
)

echo.
echo 🔍 Checking Frontend (Port 3000)...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Frontend: RUNNING on http://localhost:3000
) else (
    echo ❌ Frontend: NOT RUNNING
)

echo.
echo 🔍 Checking MongoDB (Port 27017)...
netstat -an | findstr :27017 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ MongoDB: RUNNING on port 27017
) else (
    echo ⚠️  MongoDB: NOT DETECTED
    echo    💡 Install MongoDB or use Docker: docker run -d -p 27017:27017 mongo:7.0
)

echo.
echo ================================================
echo 🌐 Application URLs:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo    API Docs: http://localhost:5000/api/health
echo ================================================
pause