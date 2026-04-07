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
    padding: '18px 16px',
    borderBottom: '2px solid rgba(42, 74, 106, 0.3)',
    background: 'linear-gradient(to bottom, rgba(10, 20, 30, 0.8), rgba(8, 12, 20, 0.6))',
    boxShadow: '0 2px 16px rgba(0, 0, 0, 0.3)',
  },

  title: {
    fontSize: 13,
    fontWeight: 'bold',
    background: 'linear-gradient(to right, #7ef7a0, #5acb7f)',
    backgroundClip: 'text',
    color: 'transparent',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 11,
    color: '#5a8aaa',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 500,
  },
};
