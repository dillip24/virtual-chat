/**
 * ChatSidebar Component - Persistent proximity-based group chat UI
 *
 * This component displays a chat sidebar on the right side of the screen
 * for the current proximity chat room. It shows:
 * - Current room members with their colors
 * - Chat message history
 * - Input field to send messages
 * - Auto-scroll to latest message
 * - Join/leave notifications
 *
 * Props:
 * @param {Object} socket - Socket.IO client connection
 * @param {string} playerName - Current player's username
 * @param {number} playerColor - Current player's hex color
 *
 * State Management:
 * - currentRoom: { id, members, messages }
 * - Uses socket listeners to stay in sync with server
 * - Messages are lost on page refresh (in-memory only)
 *
 * Socket Events:
 * Listens: chatRoomJoined, chatMemberJoined, chatMemberLeft, chatMessage
 * Emits: sendChatMessage, leaveChatRoom
 *
 * Styling: Dark cyberpunk theme matching game aesthetic
 * - Background: Dark blue/purple
 * - Accents: Cyan/green
 * - Font: Monospace throughout
 * - Max width: 350px on right side
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';

export default function ChatSidebar({ socket, playerName, playerColor }) {
  // ─── STATE ────────────────────────────────────────────────────────
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // ─── EFFECTS ──────────────────────────────────────────────────────

  /**
   * Auto-scroll to bottom when new messages arrive
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * Listen for socket events and manage room state
   *
   * Socket Events Handled:
   * 1. chatRoomJoined - Player joined a room
   * 2. chatMemberJoined - Another player joined the room
   * 3. chatMemberLeft - Another player left the room
   * 4. chatMessage - New message arrived
   * 5. chatRoomClosed - Room was closed (all players left)
   */
  useEffect(() => {
    if (!socket) return;

    console.log('[CHAT SIDEBAR] Setting up socket listeners');

    /**
     * When player joins a chat room
     * Populate room ID, members list, and existing messages
     */
    const handleRoomJoined = (data) => {
      const { roomId, members: newMembers, messages: existingMessages } = data;
      console.log(`[CHAT] Joined room: ${roomId}, Members: ${newMembers.map(m => m.username).join(', ')}`);

      setCurrentRoom(roomId);
      setMembers(newMembers);
      setMessages(existingMessages.map(msg => ({
        id: msg.id,
        sender: msg.from,
        text: msg.text,
        time: new Date(msg.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        isMe: msg.from === playerName,
      })));
    };

    /**
     * When a new member joins the room we're in
     * Add join notification to messages
     */
    const handleMemberJoined = (data) => {
      const { username, color, socketId } = data;
      console.log(`[CHAT] Member joined: ${username}`);

      // Add to member list
      setMembers(prev => [
        ...prev,
        { username, color, socketId, isMe: username === playerName },
      ]);

      // Add notification message
      setMessages(prev => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'System',
          text: `${username} joined the chat`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: true,
        },
      ]);
    };

    /**
     * When a member leaves the room
     * Remove from member list and add notification
     */
    const handleMemberLeft = (data) => {
      const { username, socketId } = data;
      console.log(`[CHAT] Member left: ${username}`);

      // Remove from member list
      setMembers(prev => prev.filter(m => m.socketId !== socketId));

      // Add notification message
      setMessages(prev => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'System',
          text: `${username} left the chat`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: true,
        },
      ]);
    };

    /**
     * When a message is received from the room
     * Add to messages list
     */
    const handleMessage = (data) => {
      const { from, text, timestamp } = data;
      console.log(`[CHAT RECEIVED] From ${from}: ${text}`);

      setMessages(prev => [
        ...prev,
        {
          id: data.messageId || `msg_${Date.now()}`,
          sender: from,
          text,
          time: new Date(timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isMe: from === playerName,
        },
      ]);
    };

    /**
     * When the room is closed (all players left)
     * Clear current room
     */
    const handleRoomClosed = (data) => {
      const { roomId } = data;
      console.log(`[CHAT] Room closed: ${roomId}`);

      if (currentRoom === roomId) {
        setCurrentRoom(null);
        setMembers([]);
        setMessages([]);
      }
    };

    // Attach listeners
    socket.on('chatRoomJoined', handleRoomJoined);
    socket.on('chatMemberJoined', handleMemberJoined);
    socket.on('chatMemberLeft', handleMemberLeft);
    socket.on('chatMessage', handleMessage);
    socket.on('chatRoomClosed', handleRoomClosed);

    // Cleanup listeners on unmount
    return () => {
      socket.off('chatRoomJoined', handleRoomJoined);
      socket.off('chatMemberJoined', handleMemberJoined);
      socket.off('chatMemberLeft', handleMemberLeft);
      socket.off('chatMessage', handleMessage);
      socket.off('chatRoomClosed', handleRoomClosed);
    };
  }, [socket, playerName]);

  // ─── HANDLERS ─────────────────────────────────────────────────────

  /**
   * Send a message to the current room
   *
   * Validates that:
   * - Message is not empty
   * - Player is in a room
   * - Socket is connected
   *
   * Emits: sendChatMessage event to server
   */
  const handleSend = useCallback(() => {
    const text = input.trim();

    if (!text) {
      console.warn('[CHAT] Empty message rejected');
      return;
    }

    if (!currentRoom) {
      console.error('[CHAT] Not in a room');
      return;
    }

    if (!socket) {
      console.error('[CHAT] Socket not connected');
      return;
    }

    console.log(`[CHAT SEND] To room ${currentRoom}: "${text}"`);

    // Emit to server
    socket.emit('sendChatMessage', {
      roomId: currentRoom,
      text,
    });

    // Clear input
    setInput('');
  }, [input, currentRoom, socket]);

  /**
   * Handle Enter key to send message
   * Shift+Enter for new line
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ─── RENDER ───────────────────────────────────────────────────────

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.title}>PROXIMITY CHAT</div>
        <div style={styles.subtitle}>
          {currentRoom ? `${members.length} online` : 'Waiting...'}
        </div>
      </div>

      {/* MAIN CONTENT - if in a room */}
      {currentRoom ? (
        <>
          {/* MEMBERS LIST */}
          <div style={styles.membersSection}>
            <div style={styles.sectionLabel}>● MEMBERS</div>
            <div style={styles.membersList}>
              {members.map((member, idx) => (
                <div key={idx} style={styles.memberItem}>
                  <div
                    style={{
                      ...styles.memberAvatar,
                      background: `#${member.color.toString(16).padStart(6, '0')}`,
                    }}
                  >
                    {member.username[0].toUpperCase()}
                  </div>
                  <span style={styles.memberName}>
                    {member.username}
                    {member.isMe && <span style={styles.meLabel}> (You)</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* MESSAGES */}
          <div style={styles.messagesContainer}>
            {messages.length === 0 ? (
              <div style={styles.emptyState}>No messages yet. Start chatting!</div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    ...styles.messageWrapper,
                    justifyContent: msg.isMe ? 'flex-end' : 'flex-start',
                  }}
                >
                  {msg.isSystem ? (
                    // System message (join/leave notification)
                    <div style={styles.systemMessage}>{msg.text}</div>
                  ) : (
                    // Regular user message
                    <div style={styles.messageGroup}>
                      {!msg.isMe && (
                        <div style={styles.messageSender}>{msg.sender}</div>
                      )}
                      <div
                        style={{
                          ...styles.messageBubble,
                          ...(msg.isMe
                            ? styles.messageBubbleSelf
                            : styles.messageBubbleOther),
                        }}
                      >
                        {msg.text}
                      </div>
                      <div
                        style={{
                          ...styles.messageTime,
                          textAlign: msg.isMe ? 'right' : 'left',
                        }}
                      >
                        {msg.time}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <div style={styles.inputSection}>
            <textarea
              style={styles.textInput}
              placeholder="Type a message..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck="true"
            />
            <button style={styles.sendButton} onClick={handleSend}>
              SEND
            </button>
          </div>

          <div style={styles.hint}>Enter to send · Shift+Enter for new line</div>
        </>
      ) : (
        // NO ROOM STATE
        <div style={styles.emptyContainer}>
          <div style={styles.emptyIcon}>●</div>
          <div style={styles.emptyText}>Move close to other players to start chatting</div>
        </div>
      )}
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────
/**
 * Styles for ChatSidebar component
 *
 * Color Scheme:
 * - Background: Dark (#0e1420)
 * - Text: Light cyan (#c8dff0)
 * - Accents: Green (#7ef7a0) and Cyan (#4a7aaa)
 * - Borders: Dark blue (#2a4a6a)
 *
 * Layout:
 * - Fixed right sidebar
 * - Width: 350px
 * - Height: 100vh (full screen)
 * - Flexbox layout for responsive sections
 */
const styles = {
  container: {
    width: 350,
    height: '100vh',
    background: '#0e1420',
    borderLeft: '1px solid #2a4a6a',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'monospace',
    color: '#c8dff0',
    overflow: 'hidden',
  },

  // ─── HEADER ──────────────────────────────────────────
  header: {
    padding: '16px',
    borderBottom: '1px solid #2a4a6a',
    background: '#0a1018',
  },

  title: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#7ef7a0',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 10,
    color: '#5a8aaa',
  },

  // ─── MEMBERS SECTION ──────────────────────────────
  membersSection: {
    padding: '12px 16px',
    borderBottom: '1px solid #1a2a3a',
    background: '#0a1420',
  },

  sectionLabel: {
    fontSize: 9,
    color: '#7ef7a0',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  membersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },

  memberItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 11,
  },

  memberAvatar: {
    width: 24,
    height: 24,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#000',
    fontWeight: 'bold',
    fontSize: 10,
    flexShrink: 0,
  },

  memberName: {
    color: '#c8dff0',
    flex: 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  meLabel: {
    color: '#7ef7a0',
    fontSize: 9,
  },

  // ─── MESSAGES ─────────────────────────────────────
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    background: '#0e1420',

    // Custom scrollbar
    scrollbarWidth: 'thin',
    scrollbarColor: '#2a4a6a #0e1420',
    '&::-webkit-scrollbar': {
      width: '6px',
    },
    '&::-webkit-scrollbar-track': {
      background: '#0e1420',
    },
    '&::-webkit-scrollbar-thumb': {
      background: '#2a4a6a',
      borderRadius: '3px',
    },
  },

  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 6,
  },

  messageGroup: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '85%',
  },

  messageSender: {
    fontSize: 9,
    color: '#5a8aaa',
    marginBottom: 2,
    marginLeft: 4,
  },

  messageBubble: {
    padding: '8px 12px',
    borderRadius: 12,
    fontSize: 12,
    lineHeight: 1.4,
    wordBreak: 'break-word',
  },

  messageBubbleOther: {
    background: '#1a2a3a',
    color: '#c8dff0',
    borderBottomLeftRadius: 3,
  },

  messageBubbleSelf: {
    background: '#1a4a2a',
    color: '#a0f0c0',
    borderBottomRightRadius: 3,
  },

  messageTime: {
    fontSize: 8,
    color: '#3a5a7a',
    marginTop: 3,
    marginLeft: 4,
  },

  systemMessage: {
    fontSize: 9,
    color: '#4a7aaa',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '4px 8px',
    background: 'rgba(74, 122, 170, 0.1)',
    borderRadius: 6,
    width: '100%',
  },

  // ─── EMPTY STATES ─────────────────────────────────
  emptyContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    textAlign: 'center',
  },

  emptyState: {
    textAlign: 'center',
    color: '#5a8aaa',
    fontSize: 11,
    padding: '20px',
    background: 'rgba(90, 138, 170, 0.05)',
    borderRadius: 8,
  },

  emptyIcon: {
    fontSize: 48,
    color: '#2a4a6a',
    marginBottom: 12,
    animation: 'pulse 2s infinite',
  },

  emptyText: {
    color: '#5a8aaa',
    fontSize: 11,
    lineHeight: 1.6,
  },

  // ─── INPUT SECTION ────────────────────────────────
  inputSection: {
    padding: '12px',
    borderTop: '1px solid #2a4a6a',
    background: '#0a1018',
    display: 'flex',
    gap: 8,
  },

  textInput: {
    flex: 1,
    background: '#0a1828',
    border: '1px solid #2a4a6a',
    borderRadius: 6,
    color: '#c8dff0',
    fontFamily: 'monospace',
    fontSize: 11,
    padding: '8px 10px',
    outline: 'none',
    resize: 'none',
    maxHeight: 60,
    minHeight: 36,

    '&:focus': {
      borderColor: '#7ef7a0',
      boxShadow: '0 0 8px rgba(126, 247, 160, 0.2)',
    },
  },

  sendButton: {
    background: '#1a4a2a',
    border: '1px solid #2a7a4a',
    color: '#7ef7a0',
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: 'bold',
    padding: '8px 12px',
    borderRadius: 6,
    cursor: 'pointer',
    transition: 'all 0.2s',
    textTransform: 'uppercase',
    letterSpacing: 1,

    '&:hover': {
      background: '#1a6a3a',
      borderColor: '#3a9a5a',
      boxShadow: '0 0 12px rgba(126, 247, 160, 0.3)',
    },

    '&:active': {
      transform: 'scale(0.95)',
    },
  },

  hint: {
    fontSize: 8,
    color: '#2a4a5a',
    textAlign: 'center',
    padding: '4px 0 8px',
  },
};
