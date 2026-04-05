/**
 * useChat Hook
 * ═══════════════════════════════════════════════════════════════════
 *
 * Manages all chat-related state and socket.io event handling
 * Separates chat logic from UI components
 *
 * Returns:
 * - State: currentRoom, members, messages, input
 * - Handlers: handleSend, handleMemberJoined, etc.
 * - Utilities: socket connection management
 */

import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for managing proximity chat rooms
 *
 * @param {SocketIO.Socket} socket - Socket.IO connection
 * @param {string} playerName - Current player's username
 * @returns {Object} Chat state and handlers
 */
export function useChat(socket, playerName) {
  const [currentRoom, setCurrentRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    /**
     * When joining a chat room
     * Set up the room state with members and message history
     */
    const handleRoomJoined = (data) => {
      const { roomId, members: roomMembers, messages: roomMessages } = data;
      console.log(`[CHAT] Joined room: ${roomId} with ${roomMembers.length} members`);

      setCurrentRoom(roomId);
      setMembers(
        roomMembers.map(m => ({
          ...m,
          isMe: m.username === playerName,
        }))
      );

      // Load existing messages
      setMessages(
        (roomMessages || []).map(msg => ({
          id: msg.id,
          sender: msg.from,
          text: msg.text,
          time: new Date(msg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isMe: msg.from === playerName,
        }))
      );
    };

    /**
     * When a new member joins the room
     */
    const handleMemberJoined = (data) => {
      const { username, color, socketId } = data;
      console.log(`[CHAT] Member joined: ${username}`);

      setMembers(prev => [
        ...prev,
        {
          username,
          color,
          socketId,
          isMe: username === playerName,
        },
      ]);

      // Add notification message
      setMessages(prev => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'System',
          text: `${username} joined the chat`,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isSystem: true,
        },
      ]);
    };

    /**
     * When a member leaves the room
     */
    const handleMemberLeft = (data) => {
      const { username, socketId } = data;
      console.log(`[CHAT] Member left: ${username}`);

      setMembers(prev => prev.filter(m => m.socketId !== socketId));

      setMessages(prev => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'System',
          text: `${username} left the chat`,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isSystem: true,
        },
      ]);
    };

    /**
     * When receiving a chat message
     */
    const handleChatMessage = (data) => {
      const { from, text, timestamp } = data;
      console.log(`[CHAT] Message from ${from}: "${text}"`);

      setMessages(prev => [
        ...prev,
        {
          id: data.messageId,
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
     * When the room is closed (all players left or moved away)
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

    // Register listeners
    socket.on('chatRoomJoined', handleRoomJoined);
    socket.on('chatMemberJoined', handleMemberJoined);
    socket.on('chatMemberLeft', handleMemberLeft);
    socket.on('chatMessage', handleChatMessage);
    socket.on('chatRoomClosed', handleRoomClosed);

    return () => {
      socket.off('chatRoomJoined', handleRoomJoined);
      socket.off('chatMemberJoined', handleMemberJoined);
      socket.off('chatMemberLeft', handleMemberLeft);
      socket.off('chatMessage', handleChatMessage);
      socket.off('chatRoomClosed', handleRoomClosed);
    };
  }, [socket, currentRoom, playerName]);

  /**
   * Send a chat message
   */
  const handleSend = () => {
    if (!input.trim() || !currentRoom) return;

    const text = input.trim();

    if (text.length === 0) return;

    console.log(`[CHAT SEND] To room ${currentRoom}: "${text}"`);

    socket.emit('sendChatMessage', {
      roomId: currentRoom,
      text,
    });

    setInput('');
  };

  /**
   * Handle Enter key to send message
   * (Shift+Enter for newline)
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return {
    // State
    currentRoom,
    members,
    messages,
    input,
    messagesEndRef,

    // Handlers
    setInput,
    handleSend,
    handleKeyDown,
  };
}
