import React, { useState, useEffect } from 'react';
import { fetchSettings, toggleAutoReply } from '../api/client.js';

function SettingsPanel() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await fetchSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleToggleAutoReply = async () => {
    const currentValue = settings.auto_reply_enabled === 'true';
    const newValue = !currentValue;

    setLoading(true);
    try {
      await toggleAutoReply(newValue);
      setSettings({ ...settings, auto_reply_enabled: String(newValue) });
    } catch (error) {
      console.error('Error toggling auto-reply:', error);
      alert('Failed to toggle auto-reply');
    } finally {
      setLoading(false);
    }
  };

  const isAutoReplyEnabled = settings.auto_reply_enabled === 'true';

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Settings</h3>

      <div style={styles.settingGroup}>
        <div style={styles.settingHeader}>
          <div>
            <div style={styles.settingLabel}>Auto-Reply</div>
            <div style={styles.settingDescription}>
              Automatically respond to incoming messages using AI
            </div>
          </div>
          <button
            onClick={handleToggleAutoReply}
            disabled={loading}
            style={{
              ...styles.toggle,
              ...(isAutoReplyEnabled ? styles.toggleOn : styles.toggleOff)
            }}
          >
            {isAutoReplyEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div style={styles.settingGroup}>
        <div style={styles.settingLabel}>AI Model</div>
        <div style={styles.settingValue}>
          {settings.default_model || 'claude-sonnet-4.5-20250929'}
        </div>
      </div>

      <div style={styles.infoBox}>
        <strong>How it works:</strong>
        <ul style={styles.infoList}>
          <li>When auto-reply is ON, Claude will automatically respond to incoming SMS messages</li>
          <li>When auto-reply is OFF, you can manually send responses from the dashboard</li>
          <li>You can take over any conversation at any time by sending a manual message</li>
          <li>Change the AI's personality by editing system prompts</li>
        </ul>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    padding: '20px',
    height: '100%',
    overflowY: 'auto'
  },
  title: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600'
  },
  settingGroup: {
    padding: '16px',
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '8px'
  },
  settingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  settingLabel: {
    fontSize: '15px',
    fontWeight: '600',
    marginBottom: '4px',
    color: '#212121'
  },
  settingDescription: {
    fontSize: '13px',
    color: '#757575'
  },
  settingValue: {
    fontSize: '14px',
    color: '#424242',
    fontFamily: 'monospace',
    marginTop: '8px'
  },
  toggle: {
    padding: '8px 20px',
    fontSize: '13px',
    fontWeight: '700',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    minWidth: '60px'
  },
  toggleOn: {
    backgroundColor: '#4caf50',
    color: '#fff'
  },
  toggleOff: {
    backgroundColor: '#e0e0e0',
    color: '#757575'
  },
  infoBox: {
    padding: '16px',
    backgroundColor: '#e3f2fd',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#1565c0',
    lineHeight: '1.5'
  },
  infoList: {
    margin: '8px 0 0 0',
    paddingLeft: '20px'
  }
};

export default SettingsPanel;
