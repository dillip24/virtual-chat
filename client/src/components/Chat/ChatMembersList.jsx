/**
 * ChatMembersList Component
 * Displays list of online members with avatars and status
 */

export default function ChatMembersList({ members }) {
  return (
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
  );
}

const styles = {
  membersSection: {
    padding: '14px 16px',
    borderBottom: '2px solid rgba(42, 74, 106, 0.2)',
    background: 'linear-gradient(to right, rgba(10, 20, 32, 0.5), rgba(10, 16, 24, 0.6))',
  },

  sectionLabel: {
    fontSize: 10,
    color: '#7ef7a0',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontWeight: 600,
  },

  membersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },

  memberItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: 12,
    padding: '6px 8px',
    borderRadius: 6,
    transition: 'all 0.2s ease',
    '&:hover': {
      background: 'rgba(74, 154, 106, 0.1)',
    },
  },

  memberAvatar: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    flexShrink: 0,
    border: '2px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
  },

  memberName: {
    color: '#c8dff0',
    flex: 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontWeight: 500,
  },

  meLabel: {
    color: '#7ef7a0',
    fontSize: 10,
    fontWeight: 600,
    marginLeft: 'auto',
  },
};
