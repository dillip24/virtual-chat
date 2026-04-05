# 🚀 Virtual Cosmos - Complete Setup Guide

## Quick Start (2 Minutes)

### Windows Users
1. Double-click `setup.bat`
2. Once complete, open 2 terminals in the project folder

### Mac/Linux Users
```bash
chmod +x setup.sh
./setup.sh
```

Then proceed to **Running the Application** section below.

---

## Detailed Step-by-Step Setup

### Step 1: Prerequisites Check

Make sure you have installed:

#### Windows
- [Node.js](https://nodejs.org/) - Download LTS version
- [MongoDB Community](https://docs.mongodb.com/manual/tutorial/install-mongodb-on-windows/) (Optional, can use MongoDB Atlas)
- Git (Optional, for version control)

#### Mac
```bash
# If you have Homebrew
brew install node
brew tap mongodb/brew
brew install mongodb-community
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install nodejs npm
sudo apt-get install mongodb
```

### Step 2: Verify Installation

Open terminal/command prompt and run:

```bash
node --version      # Should show v16.0.0 or higher
npm --version       # Should show 7.0.0 or higher
```

If these show versions, you're good!

### Step 3: Download/Clone Project

If you don't have the project yet:

```bash
# Option 1: If repo is on GitHub
git clone https://github.com/your-username/virtual-chat.git
cd virtual-chat

# Option 2: If you have a folder
cd path/to/virtual-chat
```

### Step 4: Install Server Dependencies

```bash
cd server
npm install
```

You should see lots of packages installing. This might take 1-2 minutes.

### Step 5: Install Frontend Dependencies

```bash
cd ../client
npm install
```

### Step 6: MongoDB Setup

**Choose ONE option:**

#### Option A: Local MongoDB (Development)

**Windows:**
1. MongoDB should be running as a service (installed via installer)
2. Open Command Prompt and test: `mongod --version`
3. If it doesn't start automatically, run: `mongod`

**Mac:**
```bash
brew services start mongodb-community
# To verify: brew services list
```

**Linux:**
```bash
sudo systemctl start mongod
sudo systemctl status mongod
```

Then update `.env`:
```
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
```

#### Option B: MongoDB Atlas (Cloud - Easier)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Click "Create Project" → Create a cluster
4. Under "Security" → "Database Access" → Add Database User
   - Username: `testuser`
   - Password: `testpass123` (or your own)
   - **Copy the username and password**
5. Under "Security" → "Network Access" → Add Your Current IP
6. Click "Cluster" → "Connect" → Choose "Drivers"
7. Copy the connection string
8. Update `server/.env`:
```
MONGODB_URI=mongodb+srv://testuser:testpass123@cluster0.xxxxx.mongodb.net/virtual-cosmos
```

### Step 7: Environment Configuration

Copy `.env.example` to `.env` in the server folder:

```bash
cd ../server
# Copy the example file
cp .env.example .env
# OR on Windows:
copy .env.example .env
```

Make sure `.env` contains:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
```

---

## Running the Application

### Terminal 1: Start Backend Server

```bash
cd server
npm start
```

You should see:
```
═══════════════════════════════════════════════════════════════
✓ VIRTUAL COSMOS SERVER STARTED
📡 Server running on port 5000
✓ MongoDB connected
═══════════════════════════════════════════════════════════════
```

✅ **Backend is running!** Keep this terminal open.

### Terminal 2: Start Frontend

```bash
cd client
npm run dev
```

You should see something like:
```
VITE v5.0.0... running at:
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

✅ **Frontend is running!**

### Terminal 3 (Optional): Open Browser

```bash
# Automatically opens, or go to:
http://localhost:5173
```

---

## Testing Multiplayer

### Single Player Test
1. Open `http://localhost:5173` in your browser
2. Enter a username
3. Use WASD or Arrow Keys to move
4. You should see your character moving

### Multiplayer Test
1. Open `http://localhost:5173` in **another browser tab/window**
2. Enter a different username
3. Move both characters close to each other (within 80px)
4. Press **E** to open chat
5. Type a message
6. Send and verify it appears in both windows

---

## Troubleshooting

### Error: "Cannot find module 'express'"

**Solution:** Install dependencies
```bash
cd server
npm install
```

### Error: "MongoDB connection error"

**Solution:** Start MongoDB
- Windows: Run `mongod`
- Mac: `brew services start mongodb-community`
- Linux: `sudo systemctl start mongod`

Or use MongoDB Atlas (cloud option in Step 6, Option B)

### Error: "Port 5000 already in use"

**Solution:** Change port in `server/.env`
```env
PORT=5001
```

Also update frontend to connect to new port:
In `client/src/pages/Cosmos.jsx`:
```javascript
const socket = io('http://localhost:5001', ...)
```

### Error: "CORS error" or "Connection refused"

**Solution:** Make sure:
1. Backend is running (`npm start` in server terminal)
2. Frontend is running (`npm run dev` in client terminal)
3. Check `.env` has correct URLs

### No players visible

**Solution:**
1. Refresh the page
2. Check browser console (F12) for errors
3. Check backend terminal for "USER JOINED" message

### Chat not working

**Solution:**
1. Move two characters close together (within 80px)
2. Press **E** key to open chat
3. Type message and press Enter
4. Check backend logs for "CHAT" message

---

## File Structure Reference

```
virtual-chat/
├── server/
│   ├── index.js              ← Main server file
│   ├── .env                  ← Configuration (edit this)
│   ├── .env.example          ← Template (don't edit)
│   ├── package.json
│   └── node_modules/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   └── VirtualCosmosMap.jsx  ← Main game
│   │   └── pages/
│   │       ├── Join.jsx              ← Login page
│   │       └── Cosmos.jsx            ← Game page
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot connect to server" | Make sure backend is running on port 5000 |
| "No database connection" | Start MongoDB or use MongoDB Atlas |
| "Other players not visible" | Refresh page and check socket connection |
| "Chat not appearing" | Move characters closer (within 80px) |
| "Port already in use" | Change PORT in .env and client config |

---

## Need Help?

Check these resources:
- 📖 [README.md](./README.md) - Full project documentation
- 📺 [Socket.IO Docs](https://socket.io/docs/) - Real-time communication
- 🎨 [PixiJS Docs](https://pixijs.download/release/docs/index.html) - 2D rendering
- 🗄️ [MongoDB Docs](https://docs.mongodb.com/) - Database

---

## Before Submission

✅ **Checklist:**
- [ ] Backend runs without errors
- [ ] Frontend runs without errors
- [ ] MongoDB is connected (check console)
- [ ] Can move character with WASD
- [ ] Can see other players in proximity
- [ ] Chat works when players are close
- [ ] Socket.IO connection shows "CONNECTED"
- [ ] No errors in browser console (F12)
- [ ] No errors in backend terminal

---

**Ready? Let's go!** 🚀
