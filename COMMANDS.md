# 🚀 Quick Commands Reference

## First Time Setup

```bash
# Install dependencies (one time only)
cd server && npm install
cd ../client && npm install
```

## Running the Application

### Option 1: Use Setup Script (Easiest)

**Windows:**
```bash
setup.bat
```

**Mac/Linux:**
```bash
./setup.sh
```

### Option 2: Manual Start (Most Control)

**Terminal 1 - Start Backend:**
```bash
cd server
npm start
```

**Terminal 2 - Start Frontend:**
```bash
cd client
npm run dev
```

**Terminal 3 - Open Browser:**
```bash
# Automatic or visit:
http://localhost:5173
```

## Common Commands

### Backend (server folder)
```bash
npm start              # Run server (production)
npm run dev           # Run with auto-reload (development)
npm install           # Install dependencies
npm list              # List installed packages
```

### Frontend (client folder)
```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm install           # Install dependencies
npm run preview       # Preview production build
```

## MongoDB

### Start Local MongoDB
```bash
# Windows
mongod

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Verify MongoDB Running
```bash
mongosh
# Type: exit
```

## Environment Setup

### First Time
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI
```

### MongoDB URI Examples

**Local:**
```
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
```

**Atlas Cloud:**
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/virtual-cosmos
```

## Testing

### Test Single Player
1. Start backend: `cd server && npm start`
2. Start frontend: `cd client && npm run dev`
3. Go to: http://localhost:5173
4. Enter username
5. Move with WASD/arrows

### Test Multiplayer
1. Step 1-4 above in browser tab 1
2. Open: http://localhost:5173 in browser tab 2
3. Enter different username
4. Move both close together
5. Press E to chat

## Ports

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000
- **MongoDB:** mongodb://localhost:27017

## Stop Running Services

```bash
# Stop backend/frontend
Ctrl + C  (in the terminal)

# Stop MongoDB
# Windows: Ctrl + C in mongod terminal
# Mac: brew services stop mongodb-community
# Linux: sudo systemctl stop mongod
```

## Troubleshooting Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# Clear npm cache
npm cache clean --force

# Reinstall dependencies (if broken)
rm -rf node_modules package-lock.json
npm install

# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process on port 5000 (Mac/Linux)
lsof -i :5000
kill -9 <PID>
```

## Quick Edits

### Change Proximity Distance
**File:** `client/src/components/VirtualCosmosMap.jsx`
```javascript
const PROXIMITY_DIST = 80;  // Change this
```

### Change Server Port
**File:** `server/.env`
```env
PORT=5001  # Change from 5000
```

### Change Speed
**File:** `client/src/components/VirtualCosmosMap.jsx`
```javascript
const SPEED = 2.8;  // Increase for faster movement
```

## File Locations

```
server/.env               ← MongoDB configuration
server/index.js          ← Backend server code
client/src/pages/Cosmos.jsx         ← Game page w/ Socket.IO
client/src/components/VirtualCosmosMap.jsx  ← Game engine
```

## Key Shortcuts

### In Game
- **WASD** or **Arrow Keys** - Move
- **E** - Open chat (when nearby)
- **Esc** - Close chat
- **Enter** - Send message

### In Terminal
- **Ctrl + C** - Stop server
- **Ctrl + L** - Clear terminal
- **Ctrl + A** - Select all
- **Ctrl + V** - Paste

## Status Checks

### Is Backend Running?
- Visit: http://localhost:5000/health
- Should show: `{"status":"ok"}`

### Is Frontend Running?
- Visit: http://localhost:5173
- Should load instantly

### Is MongoDB Connected?
- Check backend logs
- Should show: `✓ MongoDB connected`

## Useful URLs

```
Backend:     http://localhost:5000
Frontend:    http://localhost:5173
Health:      http://localhost:5000/health
Stats:       http://localhost:5000/api/players
```

## Git Commands (Optional)

```bash
git add .
git commit -m "Virtual Cosmos - Complete implementation"
git push origin main
```

## After Submission

```bash
# Build for production
cd client
npm run build

# Deploy frontend build (dist folder)
# Deploy server to hosting service
```

---

**💡 Tip:** Save this file for quick reference while developing!
