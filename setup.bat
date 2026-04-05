@echo off
REM ═══════════════════════════════════════════════════════════════
REM Virtual Cosmos - Quick Setup Script (Windows)
REM ═══════════════════════════════════════════════════════════════

echo.
echo ═══════════════════════════════════════════════════════════════
echo 🌌 VIRTUAL COSMOS - QUICK SETUP (Windows)
echo ═══════════════════════════════════════════════════════════════

REM Setup Backend
echo.
echo [1/3] Setting up Backend...
cd server
echo 📦 Installing server dependencies...
call npm install
cd ..

REM Setup Frontend
echo.
echo [2/3] Setting up Frontend...
cd client
echo 📦 Installing client dependencies...
call npm install
cd ..

echo.
echo [3/3] Configuration
echo.
echo ✓ Setup Complete!
echo.
echo Make sure to:
echo   1. Start MongoDB (if using local)
echo   2. Terminal 1: cd server ^&^& npm start
echo   3. Terminal 2: cd client ^&^& npm run dev
echo   4. Open http://localhost:5173
echo.
echo ═══════════════════════════════════════════════════════════════

pause
