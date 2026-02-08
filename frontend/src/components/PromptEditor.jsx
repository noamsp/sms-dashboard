import React, { useState, useEffect } from 'react';
import { fetchPrompts, createPrompt, updatePrompt, deletePrompt, activatePrompt } from '../api/client.js';

function PromptEditor() {
  const [prompts, setPrompts] = useState([]);
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [promptText, setPromptText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPrompts();
  }, []);

  const loadPrompts = async () => {
    try {
      const data = await fetchPrompts();
      setPrompts(data);
    } catch (error) {
      console.error('Error loading prompts:', error);
    }
  };

  const handleCreate = () => {
    setIsEditing(true);
    setSelectedPrompt(null);
    setName('');
    setPromptText('');
  };

  const handleEdit = (prompt) => {
    setIsEditing(true);
    setSelectedPrompt(prompt);
    setName(prompt.name);
    setPromptText(prompt.prompt_text);
  };

  const handleSave = async () => {
    if (!name.trim() || !promptText.trim()) {
      alert('Please fill in both name and prompt text');
      return;
    }

    setLoading(true);
    try {
      if (selectedPrompt) {
        await updatePrompt(selectedPrompt.id, name, promptText);
      } else {
        await createPrompt(name, promptText);
      }
      await loadPrompts();
      setIsEditing(false);
      setName('');
      setPromptText('');
    } catch (error) {
      console.error('Error saving prompt:', error);
      alert('Failed to save prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (promptId) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return;

    setLoading(true);
    try {
      await deletePrompt(promptId);
      await loadPrompts();
      if (selectedPrompt?.id === promptId) {
        setIsEditing(false);
        setSelectedPrompt(null);
      }
    } catch (error) {
      console.error('Error deleting prompt:', error);
      alert('Failed to delete prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (promptId) => {
    setLoading(true);
    try {
      await activatePrompt(promptId);
      await loadPrompts();
    } catch (error) {
      console.error('Error activating prompt:', error);
      alert('Failed to activate prompt');
    } finally {
      setLoading(false);
    }
  };

  const activePrompt = prompts.find(p => p.is_active);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>System Prompts</h3>
        <button onClick={handleCreate} style={styles.createButton} disabled={loading}>
          + New Prompt
        </button>
      </div>

      {isEditing ? (
        <div style={styles.editor}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Prompt name"
            style={styles.input}
            disabled={loading}
          />
          <textarea
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Enter your system prompt here..."
            style={styles.textarea}
            rows={8}
            disabled={loading}
          />
          <div style={styles.editorActions}>
            <button onClick={handleSave} style={styles.saveButton} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setSelectedPrompt(null);
              }}
              style={styles.cancelButton}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div style={styles.promptList}>
          {prompts.length === 0 ? (
            <div style={styles.empty}>No prompts yet. Create one to get started.</div>
          ) : (
            prompts.map(prompt => (
              <div
                key={prompt.id}
                style={{
                  ...styles.promptItem,
                  ...(prompt.is_active ? styles.promptItemActive : {})
                }}
              >
                <div style={styles.promptHeader}>
                  <div style={styles.promptName}>
                    {prompt.name}
                    {prompt.is_active && <span style={styles.activeBadge}>Active</span>}
                  </div>
                  <div style={styles.promptActions}>
                    {!prompt.is_active && (
                      <button
                        onClick={() => handleActivate(prompt.id)}
                        style={styles.activateButton}
                        disabled={loading}
                      >
                        Activate
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(prompt)}
                      style={styles.editButton}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(prompt.id)}
                      style={styles.deleteButton}
                      disabled={prompt.is_active || loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div style={styles.promptPreview}>
                  {prompt.prompt_text.substring(0, 150)}
                  {prompt.prompt_text.length > 150 ? '...' : ''}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activePrompt && !isEditing && (
        <div style={styles.activePromptInfo}>
          <strong>Current Active Prompt:</strong> {activePrompt.name}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    padding: '20px',
    overflowY: 'auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600'
  },
  createButton: {
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: '600',
    backgroundColor: '#2196f3',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  editor: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px'
  },
  input: {
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    outline: 'none'
  },
  textarea: {
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    resize: 'vertical',
    fontFamily: 'inherit',
    outline: 'none'
  },
  editorActions: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end'
  },
  saveButton: {
    padding: '8px 20px',
    fontSize: '13px',
    fontWeight: '600',
    backgroundColor: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  cancelButton: {
    padding: '8px 20px',
    fontSize: '13px',
    fontWeight: '600',
    backgroundColor: '#9e9e9e',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  promptList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  promptItem: {
    padding: '16px',
    backgroundColor: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '8px'
  },
  promptItemActive: {
    borderColor: '#4caf50',
    backgroundColor: '#f1f8f4'
  },
  promptHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  promptName: {
    fontSize: '15px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  activeBadge: {
    padding: '2px 8px',
    fontSize: '11px',
    backgroundColor: '#4caf50',
    color: '#fff',
    borderRadius: '4px',
    fontWeight: '600'
  },
  promptActions: {
    display: 'flex',
    gap: '8px'
  },
  activateButton: {
    padding: '6px 12px',
    fontSize: '12px',
    backgroundColor: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  editButton: {
    padding: '6px 12px',
    fontSize: '12px',
    backgroundColor: '#2196f3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  deleteButton: {
    padding: '6px 12px',
    fontSize: '12px',
    backgroundColor: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  promptPreview: {
    fontSize: '13px',
    color: '#616161',
    lineHeight: '1.4'
  },
  empty: {
    padding: '40px',
    textAlign: 'center',
    color: '#9e9e9e'
  },
  activePromptInfo: {
    padding: '12px',
    backgroundColor: '#e8f5e9',
    borderRadius: '6px',
    fontSize: '13px',
    color: '#2e7d32'
  }
};

export default PromptEditor;
