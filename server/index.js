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

  // ── Chat Message ────────────────────────────────────────────
  socket.on('chat', (data, callback) => {
    const { to, text } = data;
    const sender = connectedUsers.get(socket.id);

    if (!sender) {
      console.error('[CHAT] Sender not found in connectedUsers');
      return;
    }

    console.log(`[CHAT] ${sender.username} → ${to}: "${text}"`);

    // Find recipient socket by searching in connectedUsers
    let recipientSocket = null;
    let recipient = null;
    for (const [sid, user] of connectedUsers.entries()) {
      if (user.username === to || sid === to) {
        recipientSocket = sid;
        recipient = user;
        break;
      }
    }

    if (!recipientSocket) {
      console.error(`[CHAT] Recipient "${to}" not found`);
      if (callback) callback({ success: false, error: 'Recipient not found' });
      return;
    }

    const messagePayload = {
      from: sender.username,
      text,
      timestamp: new Date().toISOString(),
    };

    // Send to sender (so they see their own message)
    socket.emit('chatMessage', messagePayload);
    console.log(`[CHAT] Sent to sender (${sender.username})`);

    // Send to recipient
    io.to(recipientSocket).emit('chatMessage', messagePayload);
    console.log(`[CHAT] Sent to recipient (${recipient.username})`);

    // Acknowledge to sender
    if (callback) callback({ success: true });
  });

  // ── Disconnect ──────────────────────────────────────────────
  socket.on('disconnect', async () => {
    const player = connectedUsers.get(socket.id);
    if (player) {
      console.log(`[DISCONNECT] ${player.username} (${socket.id})`);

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

function detectProximityChanges(socketId) {
  const player = connectedUsers.get(socketId);
  if (!player) return;

  const newConnected = [];

  // Check distance to all other players
  for (const [otherId, otherPlayer] of connectedUsers.entries()) {
    if (otherId === socketId) continue;

    const dx = player.x - otherPlayer.x;
    const dy = player.y - otherPlayer.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // If within proximity distance
    if (distance < PROXIMITY_DIST) {
      newConnected.push(otherId);

      // Check if this is a new connection
      if (!player.connectedUsers.includes(otherId)) {
        console.log(`[PROXIMITY] ${player.username} ↔ ${otherPlayer.username}`);

        // Notify both players of proximity connection
        io.to(socketId).emit('userNearby', {
          username: otherPlayer.username,
          socketId: otherId,
        });

        io.to(otherId).emit('userNearby', {
          username: player.username,
          socketId: socketId,
        });
      }
    }
  }

  // Check for disconnections (was nearby, no longer is)
  for (const otherId of player.connectedUsers) {
    if (!newConnected.includes(otherId)) {
      const otherPlayer = connectedUsers.get(otherId);
      if (otherPlayer) {
        console.log(`[PROXIMITY END] ${player.username} ↔ ${otherPlayer.username}`);

        // Notify both players of proximity disconnection
        io.to(socketId).emit('userLeft', { username: otherPlayer.username });
        io.to(otherId).emit('userLeft', { username: player.username });
      }
    }
  }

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
