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
    padding: '16px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    background: 'linear-gradient(to bottom, rgba(14, 20, 32, 0.4), rgba(10, 14, 22, 0.6))',
  },

  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 8,
  },

  messageGroup: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '85%',
  },

  messageSender: {
    fontSize: 10,
    color: '#5a8aaa',
    marginBottom: 4,
    marginLeft: 6,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },

  messageBubble: {
    padding: '10px 14px',
    borderRadius: 12,
    fontSize: 12,
    lineHeight: 1.5,
    wordBreak: 'break-word',
    fontWeight: 500,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
  },

  messageBubbleOther: {
    background: 'linear-gradient(135deg, rgba(26, 42, 58, 0.9), rgba(20, 35, 50, 0.9))',
    color: '#c8dff0',
    borderBottomLeftRadius: 4,
    border: '1px solid rgba(74, 122, 170, 0.2)',
  },

  messageBubbleSelf: {
    background: 'linear-gradient(135deg, rgba(26, 74, 42, 0.9), rgba(20, 60, 35, 0.9))',
    color: '#7ef7a0',
    borderBottomRightRadius: 4,
    border: '1px solid rgba(126, 247, 160, 0.2)',
  },

  messageTime: {
    fontSize: 9,
    color: '#3a5a7a',
    marginTop: 4,
    marginLeft: 6,
    fontWeight: 400,
  },

  systemMessage: {
    fontSize: 10,
    color: '#5a9aca',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '8px 12px',
    background: 'linear-gradient(to right, rgba(74, 122, 170, 0.1), rgba(90, 154, 202, 0.1))',
    borderRadius: 8,
    width: '100%',
    border: '1px solid rgba(74, 122, 170, 0.15)',
    fontWeight: 500,
  },

  emptyState: {
    textAlign: 'center',
    color: '#5a8aaa',
    fontSize: 12,
    padding: '24px 16px',
    background: 'linear-gradient(to right, rgba(90, 138, 170, 0.08), rgba(90, 138, 170, 0.05))',
    borderRadius: 8,
    border: '1px dashed rgba(90, 138, 170, 0.2)',
    fontWeight: 500,
  },
};
