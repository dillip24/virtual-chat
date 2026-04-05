/**
 * SERVER CONSTANTS
 * === === === === === === === === ===
 * Centralized configuration for proximity detection, chat rooms, and server settings
 */

// ── PROXIMITY DETECTION ──────────────────────────────────────────────
/** Distance in pixels below which players are considered "nearby" */
const PROXIMITY_DIST = 80;

/** Debounce time for proximity checks (ms) */
const PROXIMITY_CHECK_INTERVAL = 50;

// ── CHAT ROOMS ───────────────────────────────────────────────────────
/** Maximum players allowed in a single chat room */
const MAX_PLAYERS_PER_ROOM = 5;

/** Maximum messages to keep in room history */
const MAX_MESSAGES_PER_ROOM = 100;

// ── SERVER CONFIG ────────────────────────────────────────────────────
/** Default port if not specified in env */
const DEFAULT_PORT = 5000;

/** Default MongoDB URI */
const DEFAULT_MONGODB_URI = 'mongodb://localhost:27017/virtual-cosmos';

/** Default client URL for CORS */
const DEFAULT_CLIENT_URL = 'http://localhost:5173';

// ── SOCKET EVENTS ───────────────────────────────────────────────────
const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',

  // Player
  JOIN_COSMOS: 'joinCosmos',
  PLAYER_MOVED: 'playerMoved',
  PLAYER_POSITION: 'playerPosition',
  PLAYER_DISCONNECTED: 'playerDisconnected',

  // Chat Rooms
  SEND_CHAT_MESSAGE: 'sendChatMessage',
  CHAT_MESSAGE: 'chatMessage',
  LEAVE_CHAT_ROOM: 'leaveChatRoom',
  JOIN_CHAT_ROOM: 'chatRoomJoined',
  CHAT_ROOM_CLOSED: 'chatRoomClosed',
  CHAT_MEMBER_JOINED: 'chatMemberJoined',
  CHAT_MEMBER_LEFT: 'chatMemberLeft',
};

module.exports = {
  PROXIMITY_DIST,
  PROXIMITY_CHECK_INTERVAL,
  MAX_PLAYERS_PER_ROOM,
  MAX_MESSAGES_PER_ROOM,
  DEFAULT_PORT,
  DEFAULT_MONGODB_URI,
  DEFAULT_CLIENT_URL,
  SOCKET_EVENTS,
};
