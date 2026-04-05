/**
 * ChatMessages Component
 * Displays message list with auto-scroll to latest
 */

import { useEffect } from 'react';

export default function ChatMessages({ messages, messagesEndRef }) {
  // Auto-scroll effect handled via ref
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, messagesEndRef]);

  return (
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
              <div style={styles.systemMessage}>{msg.text}</div>
            ) : (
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
  );
}

const styles = {
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    background: '#0e1420',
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

  emptyState: {
    textAlign: 'center',
    color: '#5a8aaa',
    fontSize: 11,
    padding: '20px',
    background: 'rgba(90, 138, 170, 0.05)',
    borderRadius: 8,
  },
};
