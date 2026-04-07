/**
 * ChatSidebar Component
 * ═══════════════════════════════════════════════════════════════════
 *
 * Main chat UI component for proximity-based chat rooms
 * Composed of smaller sub-components for better maintainability
 *
 * Features:
 * - Auto-join when players are nearby
 * - Member list with avatars
 * - Real-time message display
 * - Message input with keyboard shortcuts
 * - Auto-scroll to latest message
 * - System notifications (member join/leave)
 *
 * Sub-Components:
 * - ChatHeader: Room status indicator
 * - ChatMembersList: List of online members
 * - ChatMessages: Message display with auto-scroll
 * - ChatInput: Message input field + send button
 */

import ChatHeader from './Chat/ChatHeader';
import ChatMembersList from './Chat/ChatMembersList';
import ChatMessages from './Chat/ChatMessages';
import ChatInput from './Chat/ChatInput';
import { useChat } from '../hooks/useChat';

export default function ChatSidebar({ socket, playerName, playerColor }) {
  const {
    currentRoom,
    members,
    messages,
    input,
    messagesEndRef,
    setInput,
    handleSend,
    handleKeyDown,
  } = useChat(socket, playerName);

  return (
    <div style={{...styles.container, display: currentRoom ? 'flex' : 'none'}}>
      {/* HEADER */}
      <ChatHeader currentRoom={currentRoom} memberCount={members.length} />

      {/* MAIN CONTENT - if in a room */}
      {currentRoom ? (
        <>
          {/* MEMBERS LIST */}
          <ChatMembersList members={members} />

          {/* MESSAGES */}
          <ChatMessages messages={messages} messagesEndRef={messagesEndRef} />

          {/* INPUT */}
          <ChatInput
            input={input}
            setInput={setInput}
            onSend={handleSend}
            onKeyDown={handleKeyDown}
          />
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

const styles = {
  container: {
    width: 380,
    height: '100vh',
    background: 'linear-gradient(to bottom, rgba(14, 20, 32, 0.95), rgba(8, 12, 20, 0.98))',
    borderLeft: '2px solid rgba(42, 74, 106, 0.4)',
    flexDirection: 'column',
    fontFamily: 'monospace',
    color: '#c8dff0',
    overflow: 'hidden',
    boxShadow: 'inset 10px 0 30px rgba(0, 0, 0, 0.5), 0 0 40px rgba(42, 122, 170, 0.1)',
  },

  emptyContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    textAlign: 'center',
    background: 'linear-gradient(to bottom, rgba(10, 20, 30, 0.3), rgba(14, 28, 40, 0.2))',
  },

  emptyIcon: {
    fontSize: 64,
    color: '#2a4a6a',
    marginBottom: 20,
    animation: 'pulse 2s infinite',
    textShadow: '0 0 20px rgba(42, 74, 106, 0.5)',
  },

  emptyText: {
    color: '#5a8aaa',
    fontSize: 12,
    lineHeight: 1.8,
    letterSpacing: '0.5px',
    fontWeight: 500,
  },
};
