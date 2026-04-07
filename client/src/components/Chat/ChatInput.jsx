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
    padding: '14px',
    borderTop: '2px solid rgba(42, 74, 106, 0.3)',
    background: 'linear-gradient(to bottom, rgba(10, 18, 28, 0.8), rgba(8, 12, 20, 0.9))',
    display: 'flex',
    gap: 10,
  },

  textInput: {
    flex: 1,
    background: 'linear-gradient(to bottom, rgba(10, 24, 40, 0.9), rgba(8, 20, 32, 0.9))',
    border: '1.5px solid rgba(42, 74, 106, 0.4)',
    borderRadius: 8,
    color: '#c8dff0',
    fontFamily: 'monospace',
    fontSize: 12,
    padding: '10px 12px',
    outline: 'none',
    resize: 'none',
    maxHeight: 80,
    transition: 'all 0.3s ease',
    boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.3)',
    '&:focus': {
      borderColor: '#4a9a6a',
      boxShadow: '0 0 12px rgba(74, 154, 106, 0.2), inset 0 2px 8px rgba(0, 0, 0, 0.3)',
    },
  },

  sendButton: {
    padding: '10px 18px',
    background: 'linear-gradient(to bottom, #1a6a3a, #0f4a2a)',
    border: '1.5px solid #4a9a6a',
    borderRadius: 8,
    color: '#7ef7a0',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 8px rgba(74, 154, 106, 0.2)',
    '&:hover': {
      background: 'linear-gradient(to bottom, #2a8a4a, #1a5a3a)',
      borderColor: '#7ef7a0',
      boxShadow: '0 4px 16px rgba(126, 247, 160, 0.3)',
    },
  },

  hint: {
    fontSize: 9,
    color: '#3a5a7a',
    padding: '8px 12px',
    textAlign: 'center',
    background: 'rgba(10, 18, 28, 0.6)',
    borderTop: '1px solid rgba(42, 74, 106, 0.2)',
    fontWeight: 500,
  },
};
