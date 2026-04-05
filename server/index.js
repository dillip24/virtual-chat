/**
 * VIRTUAL COSMOS - Backend Server
 * ═══════════════════════════════════════════════════════════════════
 *
 * Real-time multiplayer proximity-based chat system
 *
 * Architecture:
 * - Express server + Socket.IO for real-time communication
 * - MongoDB for persistent data (users, sessions)
 * - ChatRoomManager for maintaining chat rooms
 * - Proximity detection for automatic chat room joining
 *
 * Key Features:
 * - Players auto-join chat when nearby (< 80 units)
 * - Max 5 players per chat room
 * - Real-time message broadcasting
 * - Automatic room cleanup when empty
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

// ─── IMPORTS ─────────────────────────────────────────────────────
const ChatRoomManager = require('./chatRoomManager');
const { registerSocketHandlers } = require('./socket-handlers');
const {
  DEFAULT_PORT,
  DEFAULT_MONGODB_URI,
  DEFAULT_CLIENT_URL,
} = require('./constants');

// ─── CONFIG ──────────────────────────────────────────────────────
const PORT = process.env.PORT || DEFAULT_PORT;
const MONGODB_URI = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
const CLIENT_URL = process.env.CLIENT_URL || DEFAULT_CLIENT_URL;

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

// ─── CHAT ROOM MANAGER ───────────────────────────────────────────
const chatRoomManager = new ChatRoomManager();
console.log('[SERVER] ChatRoomManager initialized');

// ─── MONGODB SETUP ───────────────────────────────────────────────
mongoose.connect(MONGODB_URI, {})
  .then(() => console.log('✓ MongoDB connected'))
  .catch(err => console.error('✗ MongoDB connection error:', err));

// ─── MONGODB SCHEMAS ─────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  color: { type: Number, default: 0xe74c3c },
  createdAt: { type: Date, default: Date.now },
});

const sessionSchema = new mongoose.Schema({
  socketId: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  color: { type: Number, default: 0xe74c3c },
  position: {
    x: { type: Number, default: 420 },
    y: { type: Number, default: 420 },
  },
  connectedUsers: [{ type: String }],
  lastUpdate: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Session = mongoose.model('Session', sessionSchema);

// ─── STATE MANAGEMENT ────────────────────────────────────────────
const connectedUsers = new Map(); // socketId -> user data

// ─── EXPRESS ROUTES ──────────────────────────────────────────────

/**
 * Health check endpoint
 * @route GET /health
 * @returns {Object} Status and timestamp
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Get count of active players
 * @route GET /api/players/count
 * @returns {Object} Active player count
 */
app.get('/api/players/count', (req, res) => {
  res.json({ activeCount: connectedUsers.size });
});

/**
 * Get all active players (debugging)
 * @route GET /api/players
 * @returns {Object} Array of active players with positions
 */
app.get('/api/players', (req, res) => {
  const players = Array.from(connectedUsers.values()).map(p => ({
    username: p.username,
    position: { x: p.x, y: p.y },
    color: p.color,
  }));
  res.json(players);
});

/**
 * Get chat room stats (debugging)
 * @route GET /api/chat/stats
 * @returns {Object} Statistics about active chat rooms
 */
app.get('/api/chat/stats', (req, res) => {
  const stats = chatRoomManager.getStats();
  res.json(stats);
});

// ─── SOCKET.IO CONNECTION ───────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[CONNECTION] New socket connected: ${socket.id}`);

  // Handler for database cleanup on disconnect
  const handleDatabaseCleanup = async (socketId) => {
    try {
      await Session.deleteOne({ socketId });
    } catch (err) {
      console.error('[ERROR] Failed to delete session:', err);
    }
  };

  // Register all socket event handlers
  registerSocketHandlers(
    socket,
    connectedUsers,
    chatRoomManager,
    io,
    handleDatabaseCleanup
  );
});

// ─── SERVER STARTUP ──────────────────────────────────────────────
server.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🌌 VIRTUAL COSMOS SERVER STARTED');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 WebSocket ready for ${CLIENT_URL}`);
  console.log(`📊 MongoDB: ${MONGODB_URI}`);
  console.log('═══════════════════════════════════════════════════════════════');
});

// ─── GRACEFUL SHUTDOWN ───────────────────────────────────────────
process.on('SIGINT', async () => {
  console.log('\n⚠️  Shutting down gracefully...');
  server.close(() => {
    console.log('✓ Server closed');
    mongoose.connection.close();
    process.exit(0);
  });
});
