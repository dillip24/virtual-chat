/**
 * SOCKET EVENT HANDLERS
 * === === === === === === === === ===
 *
 * Centralized handlers for all Socket.IO events:
 * - Player joining/disconnecting
 * - Player movement
 * - Chat messages
 *
 * Each handler is isolated and can be tested independently
 */

const { SOCKET_EVENTS } = require('./constants');
const { detectProximityChanges } = require('./proximity');

/**
 * Handler: Player joins the game world
 * Creates or retrieves player session and checks for nearby players
 *
 * @param {Object} data - Player data { username, color }
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 */
function handlePlayerJoin(data, socket, connectedUsers, chatRoomManager, io) {
  const { username, color } = data;

  // Store player in memory
  connectedUsers.set(socket.id, {
    socketId: socket.id,
    username,
    color,
    x: 200 + Math.random() * 100, // Random spawn position
    y: 200 + Math.random() * 100,
    connectedUsers: [],
  });

  console.log(`[JOIN] ${username} (${socket.id}) joined game`);

  // Emit successful join to client
  socket.emit('joinSuccess', { socketId: socket.id });

  // Broadcast new player to all existing players
  io.emit('playerJoined', { username, color, socketId: socket.id });

  // Notify new player of all existing players
  const existingPlayers = Array.from(connectedUsers.entries())
    .filter(([id]) => id !== socket.id)
    .map(([id, player]) => ({
      socketId: id,
      username: player.username,
      color: player.color,
      x: player.x,
      y: player.y,
    }));

  socket.emit('existingPlayers', existingPlayers);

  // Check for nearby players
  console.log(`[JOIN] Checking proximity for new player ${username}`);
  detectProximityChanges(socket.id, connectedUsers, chatRoomManager, io);
}

/**
 * Handler: Player moves in the world
 * Updates position and checks for proximity changes
 *
 * @param {Object} data - Movement data { x, y }
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 */
function handlePlayerMove(data, socket, connectedUsers, chatRoomManager, io) {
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
  detectProximityChanges(socket.id, connectedUsers, chatRoomManager, io);
}

/**
 * Handler: Player sends chat message to room
 * Validates and broadcasts message to all room members
 *
 * @param {Object} data - Message data { roomId, text }
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 */
function handleChatMessage(data, socket, connectedUsers, chatRoomManager, io) {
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

  // Verify sender is in this room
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
}

/**
 * Handler: Player explicitly leaves a chat room
 * (Also called when player moves away via proximity detection)
 *
 * @param {Object} data - Leave data { roomId }
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 */
function handleLeaveChatRoom(data, socket, connectedUsers, chatRoomManager, io) {
  const { roomId } = data;
  const player = connectedUsers.get(socket.id);

  if (!player) return;

  console.log(`[CHAT] ${player.username} leaving room ${roomId.substring(0, 8)}`);
  chatRoomManager.removePlayerFromRoom(socket.id, roomId, io, connectedUsers);
}

/**
 * Handler: Player disconnects
 * Removes player from all chat rooms and cleans up
 *
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 * @param {Function} onDisconnect - Optional cleanup callback
 */
async function handleDisconnect(socket, connectedUsers, chatRoomManager, io, onDisconnect) {
  const player = connectedUsers.get(socket.id);
  if (!player) return;

  console.log(`[DISCONNECT] ${player.username} (${socket.id})`);

  // Remove from all chat rooms
  const playerRooms = chatRoomManager.getPlayerRooms(socket.id);
  for (const roomId of playerRooms) {
    chatRoomManager.removePlayerFromRoom(socket.id, roomId, io, connectedUsers);
  }

  // Remove from memory
  connectedUsers.delete(socket.id);

  // Notify other players
  io.emit('playerDisconnected', { username: player.username });

  // Call optional cleanup (e.g., delete from database)
  if (onDisconnect) {
    await onDisconnect(socket.id);
  }
}

/**
 * Register all socket handlers on a socket instance
 *
 * @param {SocketIO.Socket} socket - Socket instance
 * @param {Map} connectedUsers - Connected users map
 * @param {ChatRoomManager} chatRoomManager - Chat manager
 * @param {SocketIO.Server} io - Socket.IO server
 * @param {Function} onDisconnect - Optional cleanup callback
 */
function registerSocketHandlers(socket, connectedUsers, chatRoomManager, io, onDisconnect) {
  socket.on(SOCKET_EVENTS.JOIN_COSMOS, (data) => {
    handlePlayerJoin(data, socket, connectedUsers, chatRoomManager, io);
  });

  socket.on(SOCKET_EVENTS.PLAYER_MOVED, (data) => {
    handlePlayerMove(data, socket, connectedUsers, chatRoomManager, io);
  });

  socket.on(SOCKET_EVENTS.SEND_CHAT_MESSAGE, (data) => {
    handleChatMessage(data, socket, connectedUsers, chatRoomManager, io);
  });

  socket.on(SOCKET_EVENTS.LEAVE_CHAT_ROOM, (data) => {
    handleLeaveChatRoom(data, socket, connectedUsers, chatRoomManager, io);
  });

  socket.on(SOCKET_EVENTS.DISCONNECT, () => {
    handleDisconnect(socket, connectedUsers, chatRoomManager, io, onDisconnect);
  });

  socket.on(SOCKET_EVENTS.ERROR, (err) => {
    console.error(`[SOCKET ERROR] ${socket.id}:`, err);
  });
}

module.exports = {
  handlePlayerJoin,
  handlePlayerMove,
  handleChatMessage,
  handleLeaveChatRoom,
  handleDisconnect,
  registerSocketHandlers,
};
