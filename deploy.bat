@echo off
echo 🚀 Deploying AI Project Management Tool...

REM Check if .env files exist
if not exist backend\.env (
    echo ❌ Backend .env file not found. Please run setup.bat first.
    pause
    exit /b 1
)

if not exist frontend\.env (
    echo ❌ Frontend .env file not found. Please run setup.bat first.
    pause
    exit /b 1
)

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

REM Check if Docker Compose is available
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not available. Please install Docker Desktop with Compose.
    pause
    exit /b 1
)

REM Build and start containers
echo 🐳 Building and starting Docker containers...
docker-compose down
docker-compose build --no-cache
docker-compose up -d

REM Wait for services to be ready
echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

echo ✅ Deployment initiated!
echo.
echo 🌐 Application should be running at:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo    API Health: http://localhost:5000/api/health
echo.
echo 📊 To view logs:
echo    docker-compose logs -f
echo.
echo 🛑 To stop:
echo    docker-compose down
echo.
echo Check Docker Desktop to verify all containers are running properly.
pause