@echo off
title MongoDB Atlas Setup Guide
color 0A
echo.
echo ========================================
echo   MONGODB ATLAS SETUP GUIDE
echo ========================================
echo.
echo 🔧 Your connection string is correct, but we need to whitelist your IP.
echo.
echo 📋 Follow these EXACT steps:
echo.
echo 1. 🌐 Go to: https://cloud.mongodb.com/
echo    (Opening now...)
start https://cloud.mongodb.com/
timeout /t 3 /nobreak >nul
echo.
echo 2. 🔑 Login with your MongoDB Atlas credentials
echo.
echo 3. 🎯 Find and click on your cluster "cluster0"
echo.
echo 4. 📡 In the left sidebar, click "Network Access"
echo.
echo 5. ➕ Click the green "ADD IP ADDRESS" button
echo.
echo 6. 🌍 Click "ALLOW ACCESS FROM ANYWHERE"
echo    (This adds 0.0.0.0/0 to the whitelist)
echo.
echo 7. ✅ Click "Confirm"
echo.
echo 8. ⏳ Wait 2-3 minutes for the changes to take effect
echo.
echo ========================================
echo.
echo 💡 Alternative: Add your specific IP
echo    - Click "Add Current IP Address" instead
echo    - Atlas will auto-detect your IP
echo.
echo ========================================
echo.
echo After completing the steps above, press any key to test...
pause >nul
echo.
echo 🧪 Testing connection in 3 seconds...
timeout /t 3 /nobreak >nul
cd /d "%~dp0backend"
node direct-test.js
echo.
pause