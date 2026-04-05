// ═══════════════════════════════════════════════════════════════
// VIRTUAL COSMOS - Backend Server
// Real-time multiplayer proximity-based chat system
// ═══════════════════════════════════════════════════════════════

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

// ─── IMPORT CHAT ROOM MANAGER ────────────────────────────────────
const ChatRoomManager = require('./chatRoomManager');

// ─── CONFIG ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-cosmos';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const PROXIMITY_DIST = 80; // Must match client's PROXIMITY_DIST

// ─── EXPRESS SETUP ───────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// ─── SOCKET.IO SETUP ─────────────────────────────────────────────
const io = socketIo(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
});

// ─── CHAT ROOM MANAGER SETUP ────────────────────────────────────
// Initialize the centralized chat room manager
const chatRoomManager = new ChatRoomManager();
console.log('[SERVER] ChatRoomManager initialized');

// ─── MONGODB SETUP ───────────────────────────────────────────────
// Connect to MongoDB with commented configuration
mongoose.connect(MONGODB_URI, {
  // Credentials (if needed):
  // username: process.env.MONGO_USER,
  // password: process.env.MONGO_PASSWORD,
  // Database name is part of the URI connection string
  // Example: mongodb+srv://username:password@cluster.mongodb.net/database-name
})
  .then(() => console.log('✓ MongoDB connected'))
  .catch(err => console.error('✗ MongoDB connection error:', err));

// ─── MONGODB SCHEMAS ─────────────────────────────────────────────

// User Schema - Stores player information
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  color: { type: Number, default: 0xe74c3c }, // Hex color code
  createdAt: { type: Date, default: Date.now },
});

// Session Schema - Tracks active player sessions and positions
const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  socketId: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  color: { type: Number, default: 0xe74c3c },
  position: {
    x: { type: Number, default: 420 },
    y: { type: Number, default: 420 },
  },
  connectedUsers: [{ type: String }], // Array of connected user IDs
  lastUpdate: { type: Date, default: Date.now },
});

// Create models
const User = mongoose.model('User', userSchema);
const Session = mongoose.model('Session', sessionSchema);

// ─── STATE MANAGEMENT ────────────────────────────────────────────
// In-memory state for real-time tracking
const connectedUsers = new Map(); // socketId -> { userId, username, x, y, color, connectedUsers[] }

// ─── EXPRESS ROUTES ──────────────────────────────────────────────

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get active players count
app.get('/api/players/count', (req, res) => {
  res.json({ activeCount: connectedUsers.size });
});

// Get all active players (for debugging/stats)
app.get('/api/players', (req, res) => {
  const players = Array.from(connectedUsers.values()).map(p => ({
    username: p.username,
    position: p.position,
    color: p.color,
  }));
  res.json({ players });
});

// ─── SOCKET.IO EVENT HANDLERS ────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[CONNECT] User connected: ${socket.id}`);

  // ── Join Cosmos ─────────────────────────────────────────────
  socket.on('joinCosmos', async (data) => {
    const { username, color } = data;
    console.log(`[JOIN] ${username} (${socket.id}) joined with color ${color}`);

    try {
      // Create or update session in database
      const session = await Session.findOneAndUpdate(
        { socketId: socket.id },
        {
          socketId: socket.id,
          username,
          color,
          position: { x: 420, y: 420 },
          connectedUsers: [],
          lastUpdate: new Date(),
        },
        { upsert: true, new: true }
      );

      // Store in memory for fast access
      connectedUsers.set(socket.id, {
        userId: session._id,
        username,
        color,
        x: 420,
        y: 420,
        connectedUsers: [],
      });

      // Send back player ID
      socket.emit('joined', {
        playerId: session._id,
        position: { x: 420, y: 420 },
      });

      // Broadcast new player to all other players
      socket.broadcast.emit('playerJoined', {
        playerId: session._id,
        username,
        position: { x: 420, y: 420 },
        color,
      });

      // Send list of existing players to new player
      const existingPlayers = Array.from(connectedUsers.entries())
        .filter(([sid]) => sid !== socket.id)
        .map(([_, player]) => ({
          username: player.username,
          position: { x: player.x, y: player.y },
          color: player.color,
        }));

      socket.emit('existingPlayers', { players: existingPlayers });

      // Trigger proximity detection immediately for new player
      console.log(`[JOIN] Checking proximity for new player ${username}`);
      detectProximityChanges(socket.id);
    } catch (err) {
      console.error('[ERROR] joinCosmos:', err);
      socket.emit('error', { message: 'Failed to join cosmos' });
    }
  });

  // ── Player Movement ─────────────────────────────────────────
  socket.on('playerMoved', (data) => {
    const { x, y } = data;

    if (!connectedUsers.has(socket.id)) return;

    const player = connectedUsers.get(socket.id);
    player.x = x;
    player.y = y;

    // Broadcast position to all players
    io.emit('playerPosition', {
      playerId: socket.id,
      position: { x, y },
      username: player.username,
    });

    // Detect proximity changes
    detectProximityChanges(socket.id);
  });

  // ── Chat Message (Room-based) ───────────────────────────────────
  /**
   * Handler for chat messages in proximity rooms
   *
   * The client sends a message to the current room, and the server
   * broadcasts it to all members of that room.
   *
   * @event sendChatMessage
   * @param {Object} data - Message data
   * @param {string} data.roomId - ID of the chat room
   * @param {string} data.text - Message text content
   */
  socket.on('sendChatMessage', (data) => {
    const { roomId, text } = data;
    const sender = connectedUsers.get(socket.id);

    if (!sender) {
      console.error('[CHAT] Sender not found');
      return;
    }

    if (!text || text.trim().length === 0) {
      console.warn('[CHAT] Empty message rejected');
      return;
    }

    const room = chatRoomManager.getRoom(roomId);
    if (!room) {
      console.error(`[CHAT] Room not found: ${roomId}`);
      return;
    }

    // Verify sender is actually in this room
    if (!room.members.some(m => m.socketId === socket.id)) {
      console.error(`[CHAT] Sender not in room ${roomId}`);
      return;
    }

    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = Date.now();

    console.log(`[CHAT] ${sender.username} in room ${roomId.substring(0, 8)}: "${text}"`);

    // Store message in room history
    chatRoomManager.addMessageToRoom(roomId, sender.username, text, messageId);

    // Broadcast message to all room members
    chatRoomManager.broadcastToRoom(
      roomId,
      'chatMessage',
      {
        roomId,
        messageId,
        from: sender.username,
        text,
        timestamp,
      },
      io,
      connectedUsers
    );
  });

  /**
   * Handler for explicit room leave
   * (Proximity leave is handled automatically in proximity detection)
   *
   * @event leaveChatRoom
   * @param {Object} data - Leave data
   * @param {string} data.roomId - ID of the room to leave
   */
  socket.on('leaveChatRoom', (data) => {
    const { roomId } = data;
    const player = connectedUsers.get(socket.id);

    if (!player) return;

    console.log(`[CHAT] ${player.username} explicitly leaving room ${roomId.substring(0, 8)}`);
    chatRoomManager.removePlayerFromRoom(socket.id, roomId, io, connectedUsers);
  });

  // ── Disconnect ──────────────────────────────────────────────
  socket.on('disconnect', async () => {
    const player = connectedUsers.get(socket.id);
    if (player) {
      console.log(`[DISCONNECT] ${player.username} (${socket.id})`);

      // Remove player from all chat rooms they're in
      const playerRooms = chatRoomManager.getPlayerRooms(socket.id);
      for (const roomId of playerRooms) {
        chatRoomManager.removePlayerFromRoom(socket.id, roomId, io, connectedUsers);
      }

      // Remove from database
      try {
        await Session.deleteOne({ socketId: socket.id });
      } catch (err) {
        console.error('[ERROR] Failed to delete session:', err);
      }

      // Remove from memory
      connectedUsers.delete(socket.id);

      // Notify other players
      io.emit('playerDisconnected', { username: player.username });
    }
  });

  // ── Error handling ──────────────────────────────────────────
  socket.on('error', (err) => {
    console.error(`[SOCKET ERROR] ${socket.id}:`, err);
  });
});

// ─── PROXIMITY DETECTION LOGIC ──────────────────────────────────
/**
 * Detects proximity changes and manages chat room membership
 *
 * When players are within PROXIMITY_DIST of each other:
 * - Creates a chat room if they're not already in one
 * - Adds them to an existing room with space (< 5 members)
 *
 * When players move apart:
 * - Removes them from shared chat rooms
 * - Closes empty rooms
 *
 * @param {string} socketId - Socket ID of the player that moved
 */
function detectProximityChanges(socketId) {
  const player = connectedUsers.get(socketId);
  if (!player) return;

  const newConnected = [];
  const nearbyPlayerIds = new Set();

  // Step 1: Find all nearby players
  for (const [otherId, otherPlayer] of connectedUsers.entries()) {
    if (otherId === socketId) continue;

    const dx = player.x - otherPlayer.x;
    const dy = player.y - otherPlayer.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < PROXIMITY_DIST) {
      newConnected.push(otherId);
      nearbyPlayerIds.add(otherId);
    }
  }

  // Step 2: Check if player has nearby players but no chat room
  if (nearbyPlayerIds.size > 0) {
    const playerRooms = chatRoomManager.getPlayerRooms(socketId);
    console.log(`[PROXIMITY] ${player.username} found ${nearbyPlayerIds.size} nearby players`);

    // If already in a room with nearby players, skip room creation
    let inRoomWithNearby = false;
    for (const roomId of playerRooms) {
      const room = chatRoomManager.getRoom(roomId);
      if (room && room.members.some(m => nearbyPlayerIds.has(m.socketId))) {
        inRoomWithNearby = true;
        break;
      }
    }

    // If not in a room with nearby players, add to one or create new
    if (!inRoomWithNearby) {
      console.log(`[PROXIMITY] Creating/joining room for ${player.username}`);
      chatRoomManager.addPlayerToNearbyRoom(socketId, nearbyPlayerIds, connectedUsers, io);
    }
  } else {
    console.log(`[PROXIMITY] ${player.username} has no nearby players (total players: ${connectedUsers.size})`);
  }

  // Step 3: Remove from rooms where no longer nearby with members
  const playerRooms = chatRoomManager.getPlayerRooms(socketId);
  for (const roomId of playerRooms) {
    const room = chatRoomManager.getRoom(roomId);
    if (!room) continue;

    // Check if player is still nearby any member in this room
    const stillNearby = room.members.some(m => {
      if (m.socketId === socketId) return true; // Player is always "near" themselves in their room
      return nearbyPlayerIds.has(m.socketId);
    });

    // If not nearby any members in this room, remove them
    if (!stillNearby && room.members.length > 1) {
      chatRoomManager.removePlayerFromRoom(socketId, roomId, io, connectedUsers);
    }
  }

  // Step 4: Track overall proximity for backwards compatibility with proximity ring
  player.connectedUsers = newConnected;
}

// ─── SERVER STARTUP ──────────────────────────────────────────────

server.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🌌 VIRTUAL COSMOS SERVER STARTED');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 WebSocket ready for ${CLIENT_URL}`);
  console.log(`📊 MongoDB: ${MONGODB_URI}`);
  console.log('═══════════════════════════════════════════════════════════════');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⚠️  Shutting down gracefully...');
  server.close(() => {
    console.log('✓ Server closed');
    mongoose.connection.close();
    process.exit(0);
  });
});
