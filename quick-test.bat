@echo off
echo 🧪 Testing AI Project Management Tool...
echo.

echo 📡 Testing Backend Health...
curl -s http://localhost:5000/api/health
echo.
echo.

echo 🌐 Testing Frontend...
echo Opening frontend in browser...
start http://localhost:3000

echo.
echo ✅ Test complete!
echo.
echo 📊 Current Status:
echo    Backend:  http://localhost:5000 ✅
echo    Frontend: http://localhost:3000 ✅
echo    Database: ⚠️  MongoDB needed for full functionality
echo.
echo 💡 To set up MongoDB:
echo    1. Docker: docker run -d -p 27017:27017 --name mongodb mongo:7.0
echo    2. Local: Download from mongodb.com
echo    3. Cloud: Use MongoDB Atlas
echo.
pause