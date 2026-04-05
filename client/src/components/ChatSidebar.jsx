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
    width: 350,
    height: '100vh',
    background: '#0e1420',
    borderLeft: '1px solid #2a4a6a',
    flexDirection: 'column',
    fontFamily: 'monospace',
    color: '#c8dff0',
    overflow: 'hidden',
  },

  emptyContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    textAlign: 'center',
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
};
