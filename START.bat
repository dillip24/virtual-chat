@echo off
REM Virtual Cosmos - Quick Setup & Test Script for Windows

echo ═══════════════════════════════════════════════════════════════
echo    Virtual Cosmos - Setup Start Script
echo ═══════════════════════════════════════════════════════════════
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

echo ✓ Node.js found
echo ✓ npm found
echo.

REM Install dependencies
echo Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo ✗ Failed to install server dependencies
    pause
    exit /b 1
)
cd ..

echo Installing client dependencies...
cd client
call npm install
if %errorlevel% neq 0 (
    echo ✗ Failed to install client dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo ═══════════════════════════════════════════════════════════════
echo Ready to start Virtual Cosmos!
echo ═══════════════════════════════════════════════════════════════
echo.
echo ACTION REQUIRED:
echo.
echo 1. Open TWO command prompts/terminals
echo.
echo    Terminal 1 (Backend):
echo    cd server
echo    npm start
echo.
echo    Terminal 2 (Frontend):
echo    cd client
echo    npm run dev
echo.
echo 2. Open TWO browsers:
echo    Browser 1: http://localhost:5173  (Username: Alice)
echo    Browser 2: http://localhost:5173  (Username: Bob)
echo.
echo 3. Testing:
echo    - Move characters close to each other
echo    - Chat window should appear
echo    - Press E to open chat
echo    - Send messages
echo    - Messages should appear in both browsers
echo.
pause
