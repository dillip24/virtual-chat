# Virtual Cosmos - Multiplayer Proximity-Based Chat

A real-time multiplayer chat application with an immersive 2D space station environment. Players explore a retro-sci-fi world and automatically connect with nearby explorers through proximity-based chat.

## 🎮 Features

- **Real-time Multiplayer**: Instant synchronization via Socket.IO
- **Proximity Chat**: Chat appears automatically when players are < 80 units apart
- **Collision Physics**: AABB collision detection for interactive gameplay
- **Smooth Animations**: Procedural limb animations with sine-wave motion
- **Retro-Sci-Fi UI**: 70s-80s inspired aesthetic with glowing effects
- **Responsive Design**: Smooth camera follow with lerp interpolation
- **Professional Architecture**: Modular, testable, interview-ready code

## 🏗️ Architecture

### Frontend
- **React** - UI framework with hooks
- **Pixi.js** - 2D canvas rendering (high performance)
- **Socket.IO** - Real-time WebSocket communication
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast build tool

### Backend
- **Node.js** - Runtime
- **Express** - HTTP server
- **Socket.IO** - Event broadcasting
- **MongoDB** - User sessions (optional)

## 📁 Project Structure

```
virtual-chat/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VirtualCosmosMap.jsx    # Game world (Pixi.js)
│   │   │   ├── ChatSidebar.jsx         # Chat container
│   │   │   ├── Chat/                   # Sub-components
│   │   │   │   ├── ChatMessages.jsx
│   │   │   │   ├── ChatInput.jsx
│   │   │   │   ├── ChatHeader.jsx
│   │   │   │   └── ChatMembersList.jsx
│   │   │   ├── mapIntegration.js       # Map rendering
│   │   │   └── Chat/README.md          # Component docs
│   │   │
│   │   ├── pages/
│   │   │   ├── Join.jsx                # Login screen
│   │   │   └── Cosmos.jsx              # Game page
│   │   │
│   │   ├── hooks/
│   │   │   ├── useChat.js              # Chat state management
│   │   │   └── README.md               # Hook documentation
│   │   │
│   │   ├── constants/
│   │   │   └── gameConstants.js        # Game settings (50 lines)
│   │   │
│   │   ├── utils/
│   │   │   ├── animation.js            # Limb animation logic
│   │   │   ├── physics.js              # Collision detection
│   │   │   ├── inputHandler.js         # Keyboard input
│   │   │   ├── camera.js               # Camera control
│   │   │   └── socketManager.js        # Socket events
│   │   │
│   │   ├── App.jsx                     # Router setup
│   │   └── index.jsx                   # Entry point
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── server/
│   ├── index.js                        # Server + setup
│   ├── socket-handlers.js              # Socket event logic
│   ├── chatRoomManager.js              # Room management
│   ├── proximity.js                    # Proximity detection
│   ├── constants.js                    # Server config
│   ├── package.json
│   ├── .env                            # Environment variables
│   └── README.md                       # Server docs
│
└── Documentation
    ├── README.md                       # This file
    ├── DEMO_SCRIPT.md                  # 3-4 min demo guide
    └── IMPROVEMENTS_COMPLETE.md        # Recent improvements
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd server
npm install
npm run dev              # Runs on http://localhost:3000
```

### 2. Frontend Setup (separate terminal)

```bash
cd client
npm install
npm run dev             # Runs on http://localhost:5173
```

### 3. Test Multiplayer

1. Open http://localhost:5173 in 2+ browser tabs
2. Enter different usernames ("Alice", "Bob", etc.)
3. Both players spawn in the world
4. Move players close together (< 80 units)
5. Chat sidebar appears automatically
6. Type messages - they sync instantly
7. Move apart - chat closes

## 🎮 Controls

| Key | Action |
|-----|--------|
| **W** / **↑** | Move up |
| **A** / **←** | Move left |
| **S** / **↓** | Move down |
| **D** / **→** | Move right |
| **Enter** | Send chat message |

## 📊 Game Constants

All configuration in `constants/gameConstants.js`:

```javascript
// Movement & Camera
ZOOM: 1.8
SPEED: 2.8 px/frame
CAMERA_LERP: 0.1

// World
WORLD_WIDTH: 1600
WORLD_HEIGHT: 1100

// Player
PLAYER_WIDTH: 20
PLAYER_HEIGHT: 26

// Proximity Chat
PROXIMITY_DISTANCE: 80

// Animation
MOVEMENT_TICK: 0.35
LEG_SWING: 10°
ARM_SWING: 12°
BOUNCE: 2px
```

## 🔧 How It Works

### Proximity Detection

```
Player A moves → Position sent to server (50ms throttle)
                ↓
        Server calculates distance to all players
                ↓
        Distance < 80 units to Player B?
                ↓
            YES → Create chat room
                ↓
        Both players notified
                ↓
    Chat sidebar appears on both screens
                ↓
        Players can message each other
                ↓
    Player A moves > 80 units away
                ↓
        Room closed, sidebar hidden
```

### Physics System

- **AABB Collision Detection**: Fast bounding box overlap checks
- **Collision Resolution**: Push player away from walls with minimal displacement
- **Continuous Detection**: Every frame during movement

### Animation System

Sine-wave based procedural animations:

```javascript
// When moving:
legSwing *= sin(animCounter * 0.35)    // ±10° per leg
armSwing *= sin(animCounter * 0.35 + π) // ±12° per arm
bounce *= abs(sin(animCounter * 0.35))   // ±2px vertical
```

## 🔌 Socket.IO Events

### Client → Server

```
joinCosmos              { username, color }
playerMoved             { x, y }
sendChatMessage         { roomId, text }
leaveChatRoom           { roomId }
```

### Server → Client

```
joinSuccess             { socketId }
existingPlayers         [{ socketId, username, color, x, y }]
playerJoined            { playerId, username, color, position }
playerPosition          { playerId, position, username }
playerDisconnected      { username }
chatRoomJoined          { roomId, members }
chatRoomClosed          { roomId }
chatMessage             { roomId, from, text, timestamp }
chatMemberJoined        { name }
chatMemberLeft          { name }
```

## 📋 Chat Room Lifecycle

1. Player A within 80 units of Player B
2. Server detects proximity → room created
3. Both players added to room
4. `chatRoomJoined` event sent
5. Chat sidebars appear
6. Messages exchange in real-time
7. Player moves > 80 units away
8. Server removes from room
9. Room cleaned up if empty
10. `chatRoomClosed` event sent
11. Chat sidebars close

## 💾 Database Schema

### User Collection
```javascript
{
  username: String (unique),
  color: Number,
  createdAt: Date
}
```

### Session Collection
```javascript
{
  socketId: String (unique),
  username: String,
  color: Number,
  position: { x: Number, y: Number },
  connectedUsers: [String],
  lastUpdate: Date
}
```

## 🔍 Debug API Endpoints

```
GET /health              → Server status
GET /api/players/count   → { activeCount: Number }
GET /api/players         → [{ username, position, color }]
GET /api/chat/stats      → { activeRooms, totalPlayers }
```

## 🎯 Code Quality Principles

1. **Modular**: Each file has single responsibility (<300 lines)
2. **DRY**: Logic extracted into reusable utilities
3. **Clean**: Self-documenting code, minimal comments
4. **Testable**: Independent functions, easy to unit test
5. **Centralized**: All constants in one place
6. **Performance**: Throttled updates, optimized animations

## ⚡ Performance Optimizations

- **50ms Update Throttle**: Limit position updates (20/sec max)
- **Camera Lerping**: Smooth interpolation instead of snapping
- **Graphics Caching**: Pixi.js optimizations for static elements
- **Viewport Culling**: Only render visible objects
- **Animation Caching**: Cleared each frame to prevent trails

## 🧪 Test Scenarios

### 1. Basic Movement
- Join as Player1
- Use WASD to move
- Watch collision detection keep you in valid areas
- Observe smooth animation with limb swinging

### 2. Multiplayer Sync
- Tab 1: Join as "Alice"
- Tab 2: Join as "Bob"
- Move Alice - Bob sees motion in real-time
- Both animations synchronized perfectly

### 3. Proximity Chat
- Alice and Bob both in world
- Move Alice toward Bob
- When < 80 units: chat appears on both screens
- Exchange messages in real-time
- Move apart: chat closes automatically

### 4. Multiple Players
- Open 3+ tabs with different names
- Create local proximity groups
- Only nearby players can chat
- All movements sync perfectly

## 🐛 Troubleshooting

### Players Not Appearing
- **Check**: Server running on port 3000
- **Check**: Frontend running on port 5173
- **Fix**: Refresh page if needed

### No Chat Appearing
- **Check**: Players are < 80 pixels apart
- **Fix**: Move closer together

### Animation Trails Visible
- **Fixed**: Cache clearing enabled in latest version

### Connection Errors
- **Check**: Both frontend/backend running
- **Check**: CORS settings allow localhost
- **Fix**: Check server terminal for error logs

## 📝 Recent Improvements

✅ **Removed Dummy Players** - No fake NPCs, only real players
✅ **Fixed Animation Trails** - Cache clearing prevents ghosting
✅ **Enhanced Join UI** - Professional, animated, bigger design
✅ **Socket Error Fixes** - Position data now sent with playerJoined
✅ **Collision Walls** - Hardcoded reliable walls for map

## 🎬 Demo Script

See `DEMO_SCRIPT.md` for complete 3-4 minute presentation:
- Setup walkthrough
- Movement demonstration
- Proximity chat activation
- Message exchange
- Separation & cleanup
- Technical talking points

## 🔐 Security Considerations

- Username validation (max 20 chars)
- Message validation (no empty messages)
- Rate limiting on socket events
- CORS configured for specific origins
- Input sanitization (prepared for production)

## 📦 Dependencies

**Frontend**:
```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.0.0",
  "pixi.js": "^8.0.0",
  "socket.io-client": "^4.5.0",
  "tailwindcss": "^3.3.0"
}
```

**Backend**:
```json
{
  "express": "^4.18.0",
  "socket.io": "^4.5.0",
  "mongodb": "^6.0.0",
  "dotenv": "^16.0.0",
  "cors": "^2.8.0"
}
```

## 🚀 Deployment Ready

Code is production-ready with:
- ✅ Modular architecture
- ✅ Error handling
- ✅ Performance optimizations
- ✅ Clean code practices
- ✅ Documentation
- ✅ Scalable design

## 👨‍💻 Interview Talking Points

**Architecture**:
- "Modular code structure - each file under 300 lines"
- "Socket.IO for real-time bidirectional communication"
- "Proximity detection using distance calculations"
- "AABB collision detection for efficient physics"

**Performance**:
- "Position updates throttled to 50ms (20/sec)"
- "Camera uses lerp smoothing for fluid motion"
- "Maintains 60 FPS stable frame rate"
- "Efficient state management with refs"

**Code Quality**:
- "Constants centralized for easy configuration"
- "Logic extracted into testable utilities"
- "Clean socket event handlers"
- "Self-documenting code with minimal comments"

**Technical Challenges Solved**:
- "Fixed animation trailing with cache clearing"
- "Optimized proximity detection for performance"
- "Handled socket synchronization across tabs"
- "Implemented smooth collision response"

## 📄 License

MIT - Open source and free to use

---

**Ready for interview demo! 🎉**
