/**
 * PROXIMITY DETECTION ENGINE
 * === === === === === === === === ===
 * Detects when players are close to each other and manages chat room membership
 *
 * How it works:
 * 1. When player moves, calculate distance to all other players
 * 2. If distance < PROXIMITY_DIST, add to nearbyIds
 * 3. If player has nearby players and no chat room, add them to one
 * 4. If player moved away from all room members, remove them from room
 * 5. If room becomes empty or has 1 member, close it
 */

const { PROXIMITY_DIST } = require('./constants');

/**
 * Main function to detect and handle proximity changes
 * Calls when a player moves (via playerMoved socket event)
 *
 * @param {string} socketId - Socket ID of player that moved
 * @param {Map} connectedUsers - All connected users (socketId -> user data)
 * @param {ChatRoomManager} chatRoomManager - Chat room manager instance
 * @param {SocketIO.Server} io - Socket.IO server
 */
function detectProximityChanges(socketId, connectedUsers, chatRoomManager, io) {
  const player = connectedUsers.get(socketId);
  if (!player) return;

  const newConnected = [];
  const nearbyPlayerIds = new Set();

  // ── STEP 1: Find all nearby players ──────────────────────────────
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

  // ── STEP 2: Join room if nearby players ──────────────────────────
  if (nearbyPlayerIds.size > 0) {
    const playerRooms = chatRoomManager.getPlayerRooms(socketId);
    console.log(`[PROXIMITY] ${player.username} found ${nearbyPlayerIds.size} nearby players`);

    // Check if already in a room with nearby players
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

  // ── STEP 3: Remove from rooms where no longer nearby ──────────────
  const playerRooms = chatRoomManager.getPlayerRooms(socketId);
  for (const roomId of playerRooms) {
    const room = chatRoomManager.getRoom(roomId);
    if (!room) continue;

    // Check if player is still nearby any member in this room
    const stillNearby = room.members.some(m => {
      if (m.socketId === socketId) return false; // Don't count self - check OTHER members
      return nearbyPlayerIds.has(m.socketId);
    });

    // If not nearby any members in this room, remove them
    if (!stillNearby && room.members.length > 1) {
      chatRoomManager.removePlayerFromRoom(socketId, roomId, io, connectedUsers);
    }
  }

  // ── STEP 4: Store nearby players for visualization ────────────────
  player.connectedUsers = newConnected;
}

module.exports = {
  detectProximityChanges,
};
