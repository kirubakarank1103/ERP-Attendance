@echo off
echo ========================================
echo   EduTrack - Attendance System Setup
echo ========================================
echo.

echo [1/2] Installing Backend dependencies...
cd backend
call npm install
echo Backend installed!
echo.

echo [2/2] Installing Frontend dependencies...
cd ../frontend
call npm install
echo Frontend installed!
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo To start the app:
echo   Terminal 1: cd backend ^& npm run dev
echo   Terminal 2: cd frontend ^& npm start
echo.
echo Then open http://localhost:3000
echo.
pause
