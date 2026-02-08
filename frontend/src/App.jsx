import React, { useState, useEffect, useCallback } from 'react';
import ConversationList from './components/ConversationList';
import ConversationView from './components/ConversationView';
import MessageInput from './components/MessageInput';
import PromptEditor from './components/PromptEditor';
import SettingsPanel from './components/SettingsPanel';
import { useSSE } from './hooks/useSSE';
import {
  fetchConversations,
  fetchMessages,
  sendMessage
} from './api/client';

function App() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('conversations');
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversationId) {
      loadMessages(selectedConversationId);
    }
  }, [selectedConversationId]);

  const loadConversations = async () => {
    try {
      const data = await fetchConversations();
      setConversations(data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading conversations:', error);
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const data = await fetchMessages(conversationId);
      setMessages(data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  // Handle SSE events
  const handleSSEEvent = useCallback((eventType, data) => {
    console.log('Handling SSE event:', eventType, data);

    switch (eventType) {
      case 'new_message':
        // Reload conversations to update last message
        loadConversations();

        // If this message is for the selected conversation, add it to messages
        if (data.conversationId === selectedConversationId) {
          setMessages(prev => [...prev, data.message]);
        }
        break;

      case 'conversation_updated':
        loadConversations();
        break;

      case 'settings_changed':
      case 'prompt_activated':
        // Could trigger a notification or reload
        console.log('Settings or prompt changed:', data);
        break;

      default:
        console.log('Unknown event type:', eventType);
    }
  }, [selectedConversationId]);

  // Set up SSE connection
  useSSE(handleSSEEvent);

  const handleSendMessage = async (content) => {
    if (!selectedConversationId) return;

    try {
      const result = await sendMessage(selectedConversationId, content);
      // Message will be added via SSE, but we can add it optimistically
      setMessages(prev => [...prev, result.message]);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  const selectedConversation = conversations.find(c => c.id === selectedConversationId);

  if (loading) {
    return (
      <div style={styles.loading}>
        <h2>Loading SMS Dashboard...</h2>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>📱 SMS Dashboard</h1>
        <div style={styles.headerSubtitle}>AI-Powered SMS Conversations</div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Left Sidebar - Conversations */}
        <div style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <h2 style={styles.sidebarTitle}>Conversations</h2>
            <span style={styles.conversationCount}>{conversations.length}</span>
          </div>
          <ConversationList
            conversations={conversations}
            selectedId={selectedConversationId}
            onSelect={setSelectedConversationId}
          />
        </div>

        {/* Center - Messages */}
        <div style={styles.center}>
          <div style={styles.messagesArea}>
            <ConversationView
              conversation={selectedConversation}
              messages={messages}
            />
          </div>
          <MessageInput
            conversationId={selectedConversationId}
            onSend={handleSendMessage}
            disabled={!selectedConversationId}
          />
        </div>

        {/* Right Sidebar - Tabs */}
        <div style={styles.rightSidebar}>
          <div style={styles.tabs}>
            <button
              onClick={() => setActiveTab('conversations')}
              style={{
                ...styles.tab,
                ...(activeTab === 'conversations' ? styles.tabActive : {})
              }}
            >
              Settings
            </button>
            <button
              onClick={() => setActiveTab('prompts')}
              style={{
                ...styles.tab,
                ...(activeTab === 'prompts' ? styles.tabActive : {})
              }}
            >
              Prompts
            </button>
          </div>
          <div style={styles.tabContent}>
            {activeTab === 'conversations' && <SettingsPanel />}
            {activeTab === 'prompts' && <PromptEditor />}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#f5f5f5'
  },
  header: {
    padding: '16px 24px',
    backgroundColor: '#2196f3',
    color: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  headerTitle: {
    margin: '0 0 4px 0',
    fontSize: '24px',
    fontWeight: '700'
  },
  headerSubtitle: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.9
  },
  main: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden'
  },
  sidebar: {
    width: '300px',
    backgroundColor: '#fff',
    borderRight: '1px solid #e0e0e0',
    display: 'flex',
    flexDirection: 'column'
  },
  sidebarHeader: {
    padding: '16px',
    borderBottom: '1px solid #e0e0e0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  sidebarTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600'
  },
  conversationCount: {
    padding: '4px 10px',
    backgroundColor: '#e3f2fd',
    color: '#2196f3',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '600'
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#fff'
  },
  messagesArea: {
    flex: 1,
    overflow: 'hidden'
  },
  rightSidebar: {
    width: '350px',
    backgroundColor: '#fafafa',
    borderLeft: '1px solid #e0e0e0',
    display: 'flex',
    flexDirection: 'column'
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #e0e0e0',
    backgroundColor: '#fff'
  },
  tab: {
    flex: 1,
    padding: '12px',
    fontSize: '14px',
    fontWeight: '600',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.2s',
    color: '#757575'
  },
  tabActive: {
    color: '#2196f3',
    borderBottomColor: '#2196f3'
  },
  tabContent: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#fafafa'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    color: '#757575'
  }
};

export default App;
