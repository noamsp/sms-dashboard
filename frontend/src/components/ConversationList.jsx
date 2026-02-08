import React from 'react';

function ConversationList({ conversations, selectedId, onSelect }) {
  if (conversations.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p>No conversations yet</p>
        <p style={styles.emptySubtext}>
          Send a message to your Twilio number to start a conversation
        </p>
      </div>
    );
  }

  return (
    <div style={styles.list}>
      {conversations.map(conv => {
        const isSelected = conv.id === selectedId;
        const displayName = conv.contact_name || conv.phone_number;

        return (
          <div
            key={conv.id}
            style={{
              ...styles.item,
              ...(isSelected ? styles.itemSelected : {})
            }}
            onClick={() => onSelect(conv.id)}
          >
            <div style={styles.itemHeader}>
              <span style={styles.itemName}>{displayName}</span>
              <span style={styles.itemTime}>
                {formatTime(conv.updated_at)}
              </span>
            </div>
            {conv.last_message && (
              <div style={styles.itemPreview}>
                {conv.last_message.substring(0, 50)}
                {conv.last_message.length > 50 ? '...' : ''}
              </div>
            )}
            <div style={styles.itemMeta}>
              <span style={styles.itemCount}>
                {conv.message_count} messages
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
    overflowY: 'auto'
  },
  item: {
    padding: '16px',
    borderBottom: '1px solid #e0e0e0',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#f5f5f5'
    }
  },
  itemSelected: {
    backgroundColor: '#e3f2fd',
    borderLeft: '4px solid #2196f3'
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  itemName: {
    fontWeight: '600',
    fontSize: '14px',
    color: '#212121'
  },
  itemTime: {
    fontSize: '12px',
    color: '#757575'
  },
  itemPreview: {
    fontSize: '13px',
    color: '#616161',
    marginBottom: '4px',
    lineHeight: '1.4'
  },
  itemMeta: {
    fontSize: '12px',
    color: '#9e9e9e'
  },
  itemCount: {
    fontSize: '11px'
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#757575'
  },
  emptySubtext: {
    fontSize: '14px',
    marginTop: '8px'
  }
};

export default ConversationList;
