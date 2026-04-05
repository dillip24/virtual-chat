# 🌌 Virtual Cosmos - Proximity-Based Multiplayer Chat System

A real-time 2D virtual environment where users can move around and interact through proximity-based chat. When users get close to each other, they can chat; when they move apart, the chat disconnects.

## 📋 Features

✅ **Real-time Multiplayer Movement** - See other users move in real-time using Socket.IO
✅ **Proximity Detection** - Automatic chat activation when users are within 80px of each other
✅ **Live Chat System** - Message other users when connected
✅ **Beautiful 2D Rendering** - PixiJS canvas with animations
✅ **Database Persistence** - MongoDB stores user sessions and history
✅ **Responsive Design** - Works on different screen sizes

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **PixiJS 8** - 2D canvas rendering
- **Socket.IO Client** - Real-time communication
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Vite** - Build tool

### Backend
- **Node.js + Express** - Server framework
- **Socket.IO** - WebSocket real-time communication
- **MongoDB** - Database (with Mongoose ODM)
- **dotenv** - Environment configuration

## 📦 Prerequisites

Before you begin, make sure you have installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local) OR [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Cloud)
- Git

## 🚀 Quick Start

### 1. Clone/Setup Project Structure

```bash
# Your project structure should look like:
virtual-chat/
├── client/          # React frontend
├── server/          # Node.js backend
└── README.md
```

### 2. Setup Backend (Server)

#### Step 1: Install Dependencies

```bash
cd server
npm install
```

#### Step 2: Configure MongoDB

##### Option A: Local MongoDB (Recommended for Development)

1. **Install MongoDB locally:**
   - Download from: https://www.mongodb.com/try/download/community
   - Follow installation guide for your OS
   - Start MongoDB service:
     - **Windows**: MongoDB is usually auto-started, or run `mongod` in terminal
     - **Mac**: `brew services start mongodb-community`
     - **Linux**: `sudo systemctl start mongod`

2. Update `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
```

##### Option B: MongoDB Atlas (Cloud)

1. **Create a MongoDB Atlas Account:**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free tier available)
   - Create a new project
   - Create a cluster (free tier: M0 Sandbox)

2. **Get Connection String:**
   - In Atlas dashboard, click "Connect"
   - Choose "Drivers" → Select "Node.js"
   - Copy the connection string
   - Format: `mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/virtual-cosmos`

3. **Create Database Credentials:**
   - In Atlas: Security → Database Access → Add New Database User
   - Create username and password
   - URL-encode password (if it has special characters)
   - Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/virtual-cosmos
   ```

4. **Whitelist Your IP:**
   - In Atlas: Security → Network Access → Add Your Current IP

#### Step 3: Start Backend Server

```bash
npm start
# or for development with auto-reload:
npm install -g nodemon
nodemon index.js
```

✅ You should see:
```
═══════════════════════════════════════════════════════════════
✓ VIRTUAL COSMOS SERVER STARTED
📡 Server running on port 5000
✓ MongoDB connected
═══════════════════════════════════════════════════════════════
```

### 3. Setup Frontend (Client)

#### Step 1: Install Dependencies

```bash
cd client
npm install
```

#### Step 2: Start Development Server

```bash
npm run dev
# or
npm start
```

✅ Frontend should start on: `http://localhost:5173`

## 🎮 How to Use

1. **Open Application:**
   - Open `http://localhost:5173` in your browser

2. **Enter Your Name:**
   - Type your username in the station entry interface
   - Click "Enter Cosmos"

3. **Move Around:**
   - **WASD** or **Arrow Keys** to move
   - Camera follows your character

4. **Interact with Others:**
   - Move close to another player
   - When within proximity (80px), the chat panel appears
   - Press **E** to open chat window
   - Type message and press **Enter** to send
   - Press **Esc** to close chat

5. **Open Multiple Windows:**
   - Open more browser tabs to test multiplayer
   - Create multiple players
   - Move them around to test proximity

## 📊 Project Structure

```
virtual-chat/
├── server/
│   ├── index.js              # Main server file with Socket.IO logic
│   ├── .env                  # Local config (DO NOT COMMIT)
│   ├── .env.example          # Example config (commit this)
│   ├── package.json          # Dependencies
│   └── node_modules/
│
├── client/
│   ├── src/
│   │   ├── App.jsx           # Main routing component
│   │   ├── App.css           # Global styles
│   │   ├── main.jsx          # Entry point
│   │   ├── components/
│   │   │   └── VirtualCosmosMap.jsx    # Main game component
│   │   └── pages/
│   │       ├── Join.jsx      # Login page
│   │       └── Cosmos.jsx    # Game page with Socket.IO integration
│   ├── package.json
│   ├── vite.config.js
│   └── node_modules/
│
└── README.md                 # This file
```

## 🔌 Socket.IO Events

### Client → Server
- **`joinCosmos`** - Player joins the cosmos
  ```javascript
  socket.emit('joinCosmos', { username, color })
  ```

- **`playerMoved`** - Player position updated
  ```javascript
  socket.emit('playerMoved', { x, y })
  ```

- **`chat`** - Send message to nearby player
  ```javascript
  socket.emit('chat', { to: 'playerName', text: 'Hello!' })
  ```

### Server → Client
- **`playerPosition`** - Other player moved
  ```javascript
  { playerId, position: {x, y}, username }
  ```

- **`userNearby`** - Player came within proximity
  ```javascript
  { username, socketId }
  ```

- **`userLeft`** - Player left proximity
  ```javascript
  { username }
  ```

- **`chatMessage`** - Receive message
  ```javascript
  { from, text, timestamp }
  ```

- **`playerJoined`** - New player entered cosmos
  ```javascript
  { playerId, username, position, color }
  ```

- **`playerDisconnected`** - Player left cosmos
  ```javascript
  { username }
  ```

## 🗄️ MongoDB Collections

### Users Collection
```javascript
{
  username: String,        // Player name
  color: Number,          // Hex color code
  createdAt: Date,        // Account creation time
}
```

### Sessions Collection
```javascript
{
  userId: ObjectId,       // Reference to User
  socketId: String,       // Socket.IO connection ID
  username: String,       // Player name
  color: Number,          // Hex color code
  position: {
    x: Number,           // X coordinate
    y: Number,           // Y coordinate
  },
  connectedUsers: [String], // Array of nearby player IDs
  lastUpdate: Date,       // Last position update time
}
```

## 🐛 Troubleshooting

### Problem: MongoDB Connection Error
```
✗ MongoDB connection error: MongoServerError: connect ECONNREFUSED
```

**Solution:**
- Make sure MongoDB is running:
  - Windows: `mongod` in terminal
  - Mac: `brew services start mongodb-community`
  - Linux: `sudo systemctl start mongod`
- Or check MongoDB Atlas credentials in `.env`

### Problem: Socket.IO Not Connecting
```
Socket error: Connection refused
```

**Solution:**
- Make sure backend is running on port 5000
- Check firewall settings
- Verify `CLIENT_URL` in `.env` matches your frontend URL

### Problem: Proximity Chat Not Working
- Make sure both players have moved close (within 80px)
- Check browser console for errors
- Verify Socket.IO connection is active

### Problem: Players Not Visible
- Refresh the page
- Check backend logs for player joined messages
- Verify S0cket.IO connection shows "● CONNECTED"

## 📝 Environment Variables

### Backend (.env)

```env
# Server Configuration
PORT=5000                                    # Server port

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173            # Frontend URL

# MongoDB Configuration
# Local:
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos

# Or MongoDB Atlas (Cloud):
# MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.xxxxx.mongodb.net/virtual-cosmos
```

## 🎨 Customization

### Change Proximity Distance
In `server/index.js` and `client/src/components/VirtualCosmosMap.jsx`:
```javascript
const PROXIMITY_DIST = 80; // pixels - change this value
```

### Change World Size
In `client/src/components/VirtualCosmosMap.jsx`:
```javascript
const WORLD_W = 1600; // width
const WORLD_H = 1100; // height
```

### Change Player Speed
In `client/src/components/VirtualCosmosMap.jsx`:
```javascript
const SPEED = 2.8; // pixels per frame
```

### Change Player Color
Players are assigned random colors. To set a specific color:
In `client/src/pages/Cosmos.jsx`:
```javascript
setColor(0x3498db); // Blue color in hex
```

## 📹 Recording Demo Video

To create a demo video (2-5 minutes):

1. Start server: `npm start` (in server folder)
2. Start client: `npm run dev` (in client folder)
3. Open 2-3 browser windows
4. Use screen recording tool (OBS, ScreenFlow, etc.)
5. Show:
   - Login screen
   - Player movement (WASD)
   - Multiple players moving
   - Proximity detection (chat appears)
   - Chat interaction
   - Players moving apart (chat closes)
   - Connection/disconnection

## 🚢 Deployment

### Deploy Backend (Heroku)
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI=your_connection_string
heroku config:set CLIENT_URL=https://your-frontend-domain

# Deploy
git push heroku main
```

### Deploy Frontend (Vercel/Netlify)
```bash
# Update API URL in Cosmos.jsx
const socket = io('https://your-backend-url');

# Deploy
npm run build
# Upload dist/ folder to Vercel/Netlify
```

## 📚 Learning Resources

- [Socket.IO Documentation](https://socket.io/docs/)
- [PixiJS Guide](https://pixijs.download/release/docs/index.html)
- [MongoDB Tutorials](https://docs.mongodb.com/manual/)
- [React Documentation](https://react.dev/)

## 📄 License

This project is open source and available under the ISC License.

## 🤝 Contributing

Feel free to fork, modify, and use this project!

---

**Created for:** Virtual Cosmos Assignment
**Tech Stack:** MERN + PixiJS
**Status:** Complete ✅
