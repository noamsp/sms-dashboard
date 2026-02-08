const API_BASE = 'http://localhost:3000/api';

// Conversations
export async function fetchConversations() {
  const response = await fetch(`${API_BASE}/conversations`);
  if (!response.ok) throw new Error('Failed to fetch conversations');
  return response.json();
}

export async function fetchConversation(id) {
  const response = await fetch(`${API_BASE}/conversations/${id}`);
  if (!response.ok) throw new Error('Failed to fetch conversation');
  return response.json();
}

export async function fetchMessages(conversationId) {
  const response = await fetch(`${API_BASE}/conversations/${conversationId}/messages`);
  if (!response.ok) throw new Error('Failed to fetch messages');
  return response.json();
}

export async function updateConversation(id, data) {
  const response = await fetch(`${API_BASE}/conversations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to update conversation');
  return response.json();
}

// Messages
export async function sendMessage(conversationId, content) {
  const response = await fetch(`${API_BASE}/messages/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversationId, content })
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
}

// Prompts
export async function fetchPrompts() {
  const response = await fetch(`${API_BASE}/prompts`);
  if (!response.ok) throw new Error('Failed to fetch prompts');
  return response.json();
}

export async function createPrompt(name, promptText) {
  const response = await fetch(`${API_BASE}/prompts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, promptText })
  });
  if (!response.ok) throw new Error('Failed to create prompt');
  return response.json();
}

export async function updatePrompt(id, name, promptText) {
  const response = await fetch(`${API_BASE}/prompts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, promptText })
  });
  if (!response.ok) throw new Error('Failed to update prompt');
  return response.json();
}

export async function deletePrompt(id) {
  const response = await fetch(`${API_BASE}/prompts/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete prompt');
  return response.json();
}

export async function activatePrompt(id) {
  const response = await fetch(`${API_BASE}/prompts/${id}/activate`, {
    method: 'POST'
  });
  if (!response.ok) throw new Error('Failed to activate prompt');
  return response.json();
}

// Settings
export async function fetchSettings() {
  const response = await fetch(`${API_BASE}/settings`);
  if (!response.ok) throw new Error('Failed to fetch settings');
  return response.json();
}

export async function updateSetting(key, value) {
  const response = await fetch(`${API_BASE}/settings/${key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value })
  });
  if (!response.ok) throw new Error('Failed to update setting');
  return response.json();
}

export async function toggleAutoReply(enabled) {
  const response = await fetch(`${API_BASE}/settings/auto-reply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled })
  });
  if (!response.ok) throw new Error('Failed to toggle auto-reply');
  return response.json();
}
