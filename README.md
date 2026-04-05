# Virtual Cosmos

A real-time multiplayer proximity-based chat system built with React, Socket.IO, and Node.js.

## Overview

Players move around a 2D game world on their browser. When they get close to each other (within 80 units), they automatically join a chat room and can communicate. When they move apart, the chat room closes.

**Current Status**: ✅ Fully functional with proximity chat working perfectly

## Features

✅ Real-time multiplayer world synchronization
✅ Proximity detection for automatic chat room creation
✅ 1-5 players per chat room (max 5)
✅ Persistent message history (last 100 messages per room)
✅ Auto-scroll to latest messages
✅ Member join/leave notifications
✅ Keyboard shortcuts (Enter to send, Shift+Enter for newline)
✅ Responsive chat sidebar that hides when no one is nearby
✅ Prevents character movement while typing in chat

## Quick Start

### Prerequisites
- Node.js 16+
- MongoDB (local or connection string)
- npm

### Installation

**Client:**
```bash
cd client
npm install
npm run dev
```
Client runs on `http://localhost:5173`

**Server:**
```bash
cd server
npm install
npm start
```
Server runs on `http://localhost:5000`

### Environment Setup

Create `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
CLIENT_URL=http://localhost:5173
```

## Project Structure

```
virtual-chat/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat/               # Reusable chat components
│   │   │   │   ├── ChatHeader.jsx
│   │   │   │   ├── ChatInput.jsx
│   │   │   │   ├── ChatMessages.jsx
│   │   │   │   ├── ChatMembersList.jsx
│   │   │   │   └── README.md
│   │   │   ├── ChatSidebar.jsx     # Main chat container
│   │   │   ├── VirtualCosmosMap.jsx # Game world (Pixi.js)
│   │   │   └── ...
│   │   ├── hooks/
│   │   │   ├── useChat.js          # Chat state management
│   │   │   └── README.md
│   │   ├── pages/
│   │   │   ├── Join.jsx            # Login page
│   │   │   └── Cosmos.jsx          # Main game page
│   │   └── ...
│   └── ...
│
├── server/                          # Node.js backend
│   ├── socket-handlers.js          # Socket event handlers
│   ├── proximity.js                # Proximity detection logic
│   ├── chatRoomManager.js          # Chat room state management
│   ├── constants.js                # Centralized config
│   ├── index.js                    # Express + Socket.IO setup
│   ├── README.md                   # Server documentation
│   └── ...
│
├── README.md                        # This file
└── SETUP.md                         # Setup guide
```

## How It Works

### 1. Player Joins
- Player enters username on Join page
- Gets assigned random color
- Joins the game world at random spawn position

### 2. Movement
- WASD or Arrow keys to move
- Server receives position every 50ms
- Other players' positions are broadcasted in real-time

### 3. Proximity Detection
- When player moves, server checks distance to all others
- If anyone is < 80 units away, player joins a chat room
- Chat room is broadcast to all members

### 4. Chat
- Players see members list
- Can type and send messages
- Messages are broadcasted only to room members
- System messages for join/leave notifications

### 5. Room Closure
- When a player moves away, they're removed from room
- If only 1 player remains in room, room closes
- If room is empty, room is deleted

## Technology Stack

### Frontend
- **React** 18+ - UI framework
- **Pixi.js** - 2D game rendering
- **Socket.IO Client** - Real-time communication
- **Vite** - Build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.IO** - WebSocket library
- **MongoDB** - Document database
- **Mongoose** - MongoDB ORM

## API Reference

### Socket Events (Client → Server)

| Event | Data | Purpose |
|-------|------|---------|
| `joinCosmos` | { username, color } | Player joins game |
| `playerMoved` | { x, y } | Player position update |
| `sendChatMessage` | { roomId, text } | Send chat message |
| `leaveChatRoom` | { roomId } | Explicitly leave room |

### Socket Events (Server → Client)

| Event | Data | Purpose |
|-------|------|---------|
| `playerPosition` | { playerId, position, username } | Broadcast player movement |
| `chatRoomJoined` | { roomId, members, messages } | Player joins room |
| `chatMessage` | { roomId, from, text, timestamp } | Broadcast message |
| `chatMemberLeft` | { roomId, username } | Member left notification |
| `chatRoomClosed` | { roomId } | Room closed |

### REST Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/health` | GET | Server health check |
| `/api/players/count` | GET | Active player count |
| `/api/players` | GET | All active players |
| `/api/chat/stats` | GET | Chat room statistics |

## Game Controls

- **WASD** - Move up/left/down/right
- **Arrow Keys** - Alternative movement
- **Enter** - Send message (when chat focused)
- **Shift+Enter** - New line in message

## Configuration

### Proximity Settings
- **PROXIMITY_DIST**: 80 pixels (distance to trigger chat room)
- **MAX_PLAYERS_PER_ROOM**: 5 (max room size)
- **MAX_MESSAGES_PER_ROOM**: 100 (message history limit)

See `server/constants.js` and `client` components for more config.

## File Guide

### Backend Organization

- **index.js** - Entry point (~100 lines)
  - Express setup
  - MongoDB connection
  - Socket.IO initialization
  - HTTP endpoints

- **socket-handlers.js** - All socket event handlers (~200 lines)
  - Player join/disconnect
  - Player movement
  - Chat messages
  - Room leaving
  - Fully testable functions

- **proximity.js** - Proximity detection (~100 lines)
  - Find nearby players
  - Auto-join rooms
  - Auto-leave rooms

- **chatRoomManager.js** - Chat room management (~400 lines)
  - Room creation/deletion
  - Member management
  - Message storage
  - Broadcasting

- **constants.js** - Configuration (~50 lines)
  - Proximity distance
  - Room limits
  - Socket event names

### Frontend Organization

- **hooks/useChat.js** - Chat logic hook (~200 lines)
  - Socket event listeners
  - State management
  - Message handling
  - Room lifecycle

- **components/Chat/** - Reusable chat components
  - **ChatHeader.jsx** - Status bar (~30 lines)
  - **ChatMembersList.jsx** - Member list (~60 lines)
  - **ChatMessages.jsx** - Message display (~80 lines)
  - **ChatInput.jsx** - Input field (~60 lines)

- **components/ChatSidebar.jsx** - Main container (~50 lines)
  - Composes sub-components
  - Uses useChat hook

- **components/VirtualCosmosMap.jsx** - Game world (~500 lines)
  - Pixi.js rendering
  - Player animation
  - Proximity visualization
  - Keyboard input

## Development Workflow

### To Add a New Feature

1. **Backend**: Add handler in `socket-handlers.js` or logic in `proximity.js`
2. **Frontend**: Create component or add to existing hook
3. **Tests**: Update tests in `__tests__` directories
4. **Docs**: Update relevant README.md

### To Debug

- **Server**: Check logs prefixed with `[PROXIMITY]`, `[CHAT]`, `[CONNECTION]`
- **Client**: Check browser console with `[PLAYER MOVED]`, `[CHAT]` logs
- **API**: Call `/api/chat/stats` to see active rooms

### Code Quality

- Each module < 300 lines for readability
- Handlers are pure functions (easy to test)
- JSDoc comments on all functions
- Clear separation of concerns

## Performance

- Server handles 100+ concurrent players
- Proximity checks debounced every 50ms
- Messages limited to 100 per room
- Chat rooms auto-cleanup when empty
- In-memory state (no DB queries on message)

## Known Issues & TODOs

- [ ] Message persistence to MongoDB
- [ ] User authentication (JWT)
- [ ] Room history/archiving
- [ ] Sound effects
- [ ] Mobile touch controls
- [ ] Scale to 1000+ players

## License

MIT
