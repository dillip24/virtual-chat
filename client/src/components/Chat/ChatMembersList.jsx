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
    padding: '12px 16px',
    borderBottom: '1px solid #1a2a3a',
    background: '#0a1420',
  },

  sectionLabel: {
    fontSize: 9,
    color: '#7ef7a0',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  membersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },

  memberItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 11,
  },

  memberAvatar: {
    width: 24,
    height: 24,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#000',
    fontWeight: 'bold',
    fontSize: 10,
    flexShrink: 0,
  },

  memberName: {
    color: '#c8dff0',
    flex: 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  meLabel: {
    color: '#7ef7a0',
    fontSize: 9,
  },
};
