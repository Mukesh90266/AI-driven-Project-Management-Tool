@echo off
echo 🚀 Setting up AI Project Management Tool...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

REM Create environment files if they don't exist
if not exist backend\.env (
    echo 📝 Creating backend environment file...
    copy backend\.env.example backend\.env
    echo ⚠️  Please update backend\.env with your actual values (especially OPENAI_API_KEY)
)

if not exist frontend\.env (
    echo 📝 Creating frontend environment file...
    copy frontend\.env.example frontend\.env
)

REM Install dependencies
echo 📦 Installing backend dependencies...
cd backend
npm install
cd ..

echo 📦 Installing frontend dependencies...
cd frontend
npm install
cd ..

echo ✅ Setup complete!
echo.
echo Next steps:
echo 1. Update backend\.env with your OpenAI API key
echo 2. Run 'npm run dev' in backend directory for development
echo 3. Run 'npm start' in frontend directory for development
echo 4. Or use 'docker-compose up' for containerized deployment
echo.
echo 🌐 Application will be available at:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo    MongoDB:  mongodb://localhost:27017
pause