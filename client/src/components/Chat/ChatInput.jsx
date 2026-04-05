/**
 * ChatInput Component
 * Textarea for typing messages + Send button
 */

export default function ChatInput({ input, setInput, onSend, onKeyDown }) {
  return (
    <>
      <div style={styles.inputSection}>
        <textarea
          style={styles.textInput}
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck="true"
        />
        <button style={styles.sendButton} onClick={onSend}>
          SEND
        </button>
      </div>
      <div style={styles.hint}>Enter to send · Shift+Enter for new line</div>
    </>
  );
}

const styles = {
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
    maxHeight: 80,
    '&:focus': {
      borderColor: '#4a9a6a',
    },
  },

  sendButton: {
    padding: '8px 16px',
    background: '#1a5a2a',
    border: '1px solid #4a9a6a',
    borderRadius: 6,
    color: '#7ef7a0',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: 'bold',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: 1,
    '&:hover': {
      background: '#2a7a3a',
      borderColor: '#7ef7a0',
    },
  },

  hint: {
    fontSize: 8,
    color: '#3a5a7a',
    padding: '4px 12px',
    textAlign: 'center',
    background: '#0a1018',
    borderTop: '1px solid #1a2a3a',
  },
};
