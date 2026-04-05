/**
 * ChatRoomManager - Manages all proximity-based chat rooms
 *
 * Responsibilities:
 * - Create/destroy chat rooms automatically based on proximity
 * - Add/remove players from rooms
 * - Broadcast messages to room members
 * - Maintain room state and handle conflicts
 *
 * Design Decisions:
 * - In-memory Map for performance (not persisted to DB)
 * - Max 5 players per room (prevents overcrowding)
 * - Auto-create room when 2+ players nearby (< 80 units)
 * - Auto-close room when all players leave
 * - Rate-limited proximity updates (100ms) to prevent thrashing
 *
 * Socket connections are passed in, so this module has no dependencies on
 * the main server file - purely handles room management logic.
 */

const { v4: uuidv4 } = require('uuid');

class ChatRoomManager {
  constructor() {
    // Map<roomId, ChatRoom>
    this.rooms = new Map();

    // Map<socketId, Set<roomIds>> - Track which rooms each player belongs to
    this.playerRooms = new Map();

    // Configuration constants
    this.MAX_MEMBERS_PER_ROOM = 5;
    this.PROXIMITY_THRESHOLD = 80;

    console.log('[CHAT ROOM MANAGER] Initialized');
  }

  /**
   * Creates a new chat room with given players
   *
   * @param {Array<string>} playerIds - Array of socket IDs to add to room
   * @param {Object} connectedUsers - Map of socketId -> user data
   * @param {Object} io - Socket.IO server instance
   * @returns {string} roomId of newly created room
   *
   * @example
   * const roomId = manager.createRoom(['socket_1', 'socket_2'], connectedUsers, io);
   */
  createRoom(playerIds, connectedUsers, io) {
    if (!playerIds || playerIds.length === 0) {
      console.warn('[CHAT ROOM] createRoom called with no players');
      return null;
    }

    const roomId = `room_${uuidv4().substring(0, 8)}`;

    // Build members array from player IDs
    const members = playerIds.map(socketId => {
      const user = connectedUsers.get(socketId);
      return {
        socketId,
        username: user?.username || 'Unknown',
        color: user?.color || Math.floor(Math.random() * 0xffffff),
        joinedAt: Date.now(),
      };
    });

    // Create room object
    const room = {
      id: roomId,
      name: 'Proximity Chat',
      createdAt: Date.now(),
      maxMembers: this.MAX_MEMBERS_PER_ROOM,
      members,
      messages: [],
      isActive: true,
    };

    // Store room
    this.rooms.set(roomId, room);

    // Update player room mappings
    playerIds.forEach(socketId => {
      if (!this.playerRooms.has(socketId)) {
        this.playerRooms.set(socketId, new Set());
      }
      this.playerRooms.get(socketId).add(roomId);
    });

    console.log(
      `[CHAT ROOM] Created room: ${roomId} with ${members.length} members: ${members.map(m => m.username).join(', ')}`
    );

    // Notify each member they joined the room (not just broadcast creation event)
    members.forEach(member => {
      io.to(member.socketId).emit('chatRoomJoined', {
        roomId,
        members: members.map(m => ({ username: m.username, color: m.color, socketId: m.socketId })),
        messages: room.messages,
      });
    });

    return roomId;
  }

  /**
   * Add a player to an existing room (or create new room if target full)
   *
   * @param {string} socketId - Player's socket ID
   * @param {Set<string>} nearbyPlayerIds - Set of nearby players
   * @param {Object} connectedUsers - Map of socketId -> user data
   * @param {Object} io - Socket.IO server instance
   * @returns {string} roomId that player was added to
   *
   * @example
   * const roomId = manager.addPlayerToNearbyRoom(
   *   'socket_1',
   *   new Set(['socket_2', 'socket_3']),
   *   connectedUsers,
   *   io
   * );
   */
  addPlayerToNearbyRoom(socketId, nearbyPlayerIds, connectedUsers, io) {
    const user = connectedUsers.get(socketId);
    if (!user) return null;

    // Check if this player is already in a room with any nearby players
    let existingRoom = this.findCommonRoom(socketId, nearbyPlayerIds);

    if (existingRoom && existingRoom.members.length < this.MAX_MEMBERS_PER_ROOM) {
      // Add to existing room if there's space
      return this.addPlayerToRoom(socketId, existingRoom.id, connectedUsers, io);
    }

    // Try to find a room with space that has one of the nearby players
    for (const nearbyId of nearbyPlayerIds) {
      const nearbyRooms = this.playerRooms.get(nearbyId);
      if (nearbyRooms) {
        for (const roomId of nearbyRooms) {
          const room = this.rooms.get(roomId);
          if (room && room.members.length < this.MAX_MEMBERS_PER_ROOM) {
            return this.addPlayerToRoom(socketId, roomId, connectedUsers, io);
          }
        }
      }
    }

    // Create new room with this player and all nearby players (up to 5)
    const playersForNewRoom = [socketId, ...Array.from(nearbyPlayerIds).slice(0, this.MAX_MEMBERS_PER_ROOM - 1)];
    return this.createRoom(playersForNewRoom, connectedUsers, io);
  }

  /**
   * Add a specific player to a specific room
   *
   * @param {string} socketId - Player's socket ID
   * @param {string} roomId - Target room ID
   * @param {Object} connectedUsers - Map of socketId -> user data
   * @param {Object} io - Socket.IO server instance
   * @returns {string} roomId on success, null on failure
   *
   * @example
   * manager.addPlayerToRoom('socket_1', 'room_abc123', connectedUsers, io);
   */
  addPlayerToRoom(socketId, roomId, connectedUsers, io) {
    const room = this.rooms.get(roomId);
    if (!room) {
      console.error(`[CHAT ROOM] Room not found: ${roomId}`);
      return null;
    }

    if (room.members.length >= room.maxMembers) {
      console.warn(`[CHAT ROOM] Room ${roomId} is full (${room.members.length}/${room.maxMembers})`);
      return null;
    }

    // Check if already in room
    if (room.members.some(m => m.socketId === socketId)) {
      console.log(`[CHAT ROOM] Player already in room ${roomId}`);
      return roomId;
    }

    const user = connectedUsers.get(socketId);
    if (!user) {
      console.error(`[CHAT ROOM] User not found: ${socketId}`);
      return null;
    }

    // Add to room
    const member = {
      socketId,
      username: user.username,
      color: user.color,
      joinedAt: Date.now(),
    };

    room.members.push(member);

    // Update player room mapping
    if (!this.playerRooms.has(socketId)) {
      this.playerRooms.set(socketId, new Set());
    }
    this.playerRooms.get(socketId).add(roomId);

    console.log(`[CHAT ROOM] Player ${user.username} added to room ${roomId} (${room.members.length}/${room.maxMembers})`);

    // Notify the joining player
    io.to(socketId).emit('chatRoomJoined', {
      roomId,
      members: room.members.map(m => ({ username: m.username, color: m.color, socketId: m.socketId })),
      messages: room.messages,
    });

    // Notify existing members about new member
    this.broadcastToRoom(
      roomId,
      'chatMemberJoined',
      {
        roomId,
        username: user.username,
        color: user.color,
        socketId,
      },
      io,
      connectedUsers
    );

    return roomId;
  }

  /**
   * Remove a player from a room
   *
   * @param {string} socketId - Player's socket ID
   * @param {string} roomId - Room ID
   * @param {Object} io - Socket.IO server instance
   * @param {Object} connectedUsers - Map of socketId -> user data
   * @returns {boolean} true if removed, false if player not in room
   *
   * @example
   * manager.removePlayerFromRoom('socket_1', 'room_abc123', io, connectedUsers);
   */
  removePlayerFromRoom(socketId, roomId, io, connectedUsers) {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    const memberIndex = room.members.findIndex(m => m.socketId === socketId);
    if (memberIndex === -1) return false;

    const member = room.members[memberIndex];
    room.members.splice(memberIndex, 1);

    // Update player room mapping
    const playerRoomSet = this.playerRooms.get(socketId);
    if (playerRoomSet) {
      playerRoomSet.delete(roomId);
    }

    console.log(`[CHAT ROOM] Player ${member.username} removed from room ${roomId} (${room.members.length} remaining)`);

    // Always notify the removed player that they left the room
    io.to(socketId).emit('chatRoomClosed', { roomId });

    // If this is the last player leaving, close the room
    if (room.members.length === 0) {
      this.closeRoom(roomId);
    } else if (room.members.length === 1) {
      // If only 1 member left, close room for them too (proximity chat needs 2+ people)
      const lastMember = room.members[0];
      io.to(lastMember.socketId).emit('chatRoomClosed', { roomId });
      this.closeRoom(roomId);
    } else {
      // Notify remaining members that someone left
      this.broadcastToRoom(
        roomId,
        'chatMemberLeft',
        {
          roomId,
          username: member.username,
          socketId,
        },
        io,
        connectedUsers
      );
    }

    return true;
  }

  /**
   * Close a room (remove from active rooms)
   *
   * @param {string} roomId - Room to close
   * @returns {boolean} true if closed, false if not found
   *
   * @example
   * manager.closeRoom('room_abc123');
   */
  closeRoom(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    room.isActive = false;
    this.rooms.delete(roomId);

    console.log(`[CHAT ROOM] Room closed: ${roomId}`);
    return true;
  }

  /**
   * Broadcast an event to all members of a room
   *
   * @param {string} roomId - Room ID
   * @param {string} event - Socket.IO event name
   * @param {Object} data - Event data payload
   * @param {Object} io - Socket.IO server instance
   * @param {Object} connectedUsers - Map of socketId -> user data (for logging)
   *
   * @example
   * manager.broadcastToRoom('room_123', 'chatMessage', {
   *   from: 'Alice',
   *   text: 'Hello everyone!'
   * }, io, connectedUsers);
   */
  broadcastToRoom(roomId, event, data, io, connectedUsers) {
    const room = this.rooms.get(roomId);
    if (!room) {
      console.warn(`[CHAT ROOM] Cannot broadcast to non-existent room: ${roomId}`);
      return;
    }

    room.members.forEach(member => {
      io.to(member.socketId).emit(event, data);
    });

    console.log(`[CHAT ROOM] Broadcasted "${event}" to ${room.members.length} members in room ${roomId}`);
  }

  /**
   * Store a message in a room's history (for late-joiners)
   *
   * @param {string} roomId - Room ID
   * @param {string} from - Sender username
   * @param {string} text - Message text
   * @param {string} messageId - Unique message ID
   *
   * @example
   * manager.addMessageToRoom('room_123', 'Alice', 'Hello!', 'msg_001');
   */
  addMessageToRoom(roomId, from, text, messageId) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.messages.push({
      id: messageId,
      from,
      text,
      timestamp: Date.now(),
    });

    // Keep last 100 messages per room (prevent unbounded growth)
    if (room.messages.length > 100) {
      room.messages.shift();
    }
  }

  /**
   * Get all active rooms
   *
   * @returns {Array<Object>} Array of all active room objects
   *
   * @example
   * const activeRooms = manager.getAllRooms();
   */
  getAllRooms() {
    return Array.from(this.rooms.values()).filter(r => r.isActive);
  }

  /**
   * Get room by ID
   *
   * @param {string} roomId - Room ID
   * @returns {Object|null} Room object or null if not found
   *
   * @example
   * const room = manager.getRoom('room_abc123');
   */
  getRoom(roomId) {
    return this.rooms.get(roomId) || null;
  }

  /**
   * Get all rooms a player is in
   *
   * @param {string} socketId - Player's socket ID
   * @returns {Array<string>} Array of room IDs
   *
   * @example
   * const rooms = manager.getPlayerRooms('socket_1');
   */
  getPlayerRooms(socketId) {
    const roomSet = this.playerRooms.get(socketId);
    return roomSet ? Array.from(roomSet) : [];
  }

  /**
   * Find a common room between a player and a set of nearby players
   * (Helper method for addPlayerToNearbyRoom)
   *
   * @private
   * @param {string} socketId - Player's socket ID
   * @param {Set<string>} nearbyPlayerIds - Set of nearby player IDs
   * @returns {Object|null} Shared room or null
   */
  findCommonRoom(socketId, nearbyPlayerIds) {
    const playerRooms = this.playerRooms.get(socketId);
    if (!playerRooms) return null;

    // Check if any of the nearby players share a room with this player
    for (const roomId of playerRooms) {
      const room = this.rooms.get(roomId);
      if (room && room.members.some(m => nearbyPlayerIds.has(m.socketId))) {
        return room;
      }
    }

    return null;
  }

  /**
   * Get statistics about current rooms (debugging/monitoring)
   *
   * @returns {Object} Statistics object
   *
   * @example
   * const stats = manager.getStats();
   * console.log(`Active rooms: ${stats.activeRooms}, Total players: ${stats.totalPlayers}`);
   */
  getStats() {
    const activeRooms = this.getAllRooms();
    const totalPlayers = Array.from(this.playerRooms.keys()).length;

    return {
      activeRooms: activeRooms.length,
      totalPlayers,
      totalMessages: activeRooms.reduce((sum, room) => sum + room.messages.length, 0),
      averagePlayersPerRoom: activeRooms.length > 0 ? totalPlayers / activeRooms.length : 0,
    };
  }
}

module.exports = ChatRoomManager;
