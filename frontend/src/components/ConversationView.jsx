import React, { useEffect, useRef } from 'react';

function ConversationView({ conversation, messages }) {
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!conversation) {
    return (
      <div style={styles.emptyState}>
        <h3>Select a conversation</h3>
        <p>Choose a conversation from the list to view messages</p>
      </div>
    );
  }

  const displayName = conversation.contact_name || conversation.phone_number;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.headerTitle}>{displayName}</h2>
          <p style={styles.headerSubtitle}>{conversation.phone_number}</p>
        </div>
      </div>

      <div style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={styles.noMessages}>
            <p>No messages yet</p>
          </div>
        ) : (
          messages.map(msg => (
            <div
              key={msg.id}
              style={{
                ...styles.message,
                ...(msg.direction === 'outbound' ? styles.messageOutbound : styles.messageInbound)
              }}
            >
              <div
                style={{
                  ...styles.messageBubble,
                  ...(msg.direction === 'outbound' ? styles.bubbleOutbound : styles.bubbleInbound)
                }}
              >
                <div style={styles.messageContent}>{msg.content}</div>
                <div style={styles.messageFooter}>
                  <span style={styles.messageTime}>
                    {formatMessageTime(msg.created_at)}
                  </span>
                  {msg.direction === 'outbound' && (
                    <span style={styles.messageLabel}>
                      {msg.is_ai_generated ? '🤖 AI' : '👤 Manual'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

function formatMessageTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#fafafa'
  },
  header: {
    padding: '16px 20px',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e0e0e0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  headerTitle: {
    margin: '0 0 4px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#212121'
  },
  headerSubtitle: {
    margin: 0,
    fontSize: '13px',
    color: '#757575'
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  message: {
    display: 'flex',
    maxWidth: '70%'
  },
  messageInbound: {
    alignSelf: 'flex-start'
  },
  messageOutbound: {
    alignSelf: 'flex-end'
  },
  messageBubble: {
    padding: '10px 14px',
    borderRadius: '16px',
    wordWrap: 'break-word'
  },
  bubbleInbound: {
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    borderBottomLeftRadius: '4px'
  },
  bubbleOutbound: {
    backgroundColor: '#2196f3',
    color: '#fff',
    borderBottomRightRadius: '4px'
  },
  messageContent: {
    fontSize: '14px',
    lineHeight: '1.4',
    marginBottom: '4px'
  },
  messageFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginTop: '4px'
  },
  messageTime: {
    fontSize: '11px',
    opacity: 0.7
  },
  messageLabel: {
    fontSize: '10px',
    opacity: 0.8,
    fontWeight: '500'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#757575',
    textAlign: 'center'
  },
  noMessages: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px',
    color: '#9e9e9e'
  }
};

export default ConversationView;
