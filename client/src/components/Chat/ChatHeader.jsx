/**
 * ChatHeader Component
 * Displays room status and member count
 */

export default function ChatHeader({ currentRoom, memberCount }) {
  return (
    <div style={styles.header}>
      <div style={styles.title}>PROXIMITY CHAT</div>
      <div style={styles.subtitle}>
        {currentRoom ? `${memberCount} online` : 'Waiting...'}
      </div>
    </div>
  );
}

const styles = {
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
};
