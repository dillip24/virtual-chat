# Server Architecture

## Module Overview

The server is split into focused, single-responsibility modules:

### Core Modules

| Module | Purpose |
|--------|---------|
| `index.js` | Entry point, Express setup, Socket.IO initialization |
| `socket-handlers.js` | All Socket.IO event handlers (join, move, chat, disconnect) |
| `proximity.js` | Proximity detection & chat room assignment logic |
| `chatRoomManager.js` | In-memory chat room state management |
| `constants.js` | Centralized configuration constants |

## Data Flow

```
Client Action
    ↓
Socket Event Handler (socket-handlers.js)
    ↓
Business Logic (proximity.js or chatRoomManager.js)
    ↓
Broadcast to Clients (Socket.IO)
```

## Key Patterns

### 1. Socket Handlers
Located in `socket-handlers.js`, each handler:
- Takes event data + socket instance + shared state
- Validates input
- Calls business logic
- Emits response events

Example:
```javascript
function handlePlayerMove(data, socket, connectedUsers, chatRoomManager, io) {
  // Update player position
  // Check proximity changes
  // Broadcast to others
}
```

### 2. Proximity Detection
Located in `proximity.js`, runs when players move:
- Finds nearby players
- Joins chat room if nearby
- Removes from room if moved away

### 3. Chat Room Management
Located in `chatRoomManager.js`:
- Creates/destroys rooms
- Adds/removes members
- Broadcasts messages
- Maintains room state (in-memory Map)

## Running the Server

```bash
cd server
npm install
npm start
```

Server starts on `http://localhost:5000`

## Testing

Check health:
```bash
curl http://localhost:5000/health
```

Get player count:
```bash
curl http://localhost:5000/api/players/count
```

Get chat stats:
```bash
curl http://localhost:5000/api/chat/stats
```

## Adding New Features

### Scenario: Add a player feedback system

1. **Add handler** in `socket-handlers.js`:
   ```javascript
   function handlePlayerFeedback(data, socket, ...) {
     // Handle feedback
   }
   ```

2. **Register handler** in `registerSocketHandlers()`:
   ```javascript
   socket.on('playerFeedback', (data) => {
     handlePlayerFeedback(data, socket, ...);
   });
   ```

3. **Emit from client** when needed:
   ```javascript
   socket.emit('playerFeedback', { feedback: 'text' });
   ```

That's it! No need to modify other modules.

## Dependencies

- `express` - Web framework
- `socket.io` - Real-time communication
- `mongoose` - MongoDB ORM
- `cors` - Cross-origin support
- `uuid` - Generate unique room IDs
- `dotenv` - Environment variables

## Environment Variables

Required in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
CLIENT_URL=http://localhost:5173
```
