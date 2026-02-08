import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DATABASE_PATH || join(__dirname, '..', 'database.db');
const db = new sqlite3.Database(dbPath);

// Promisify database methods
function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function allQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Initialize database schema
async function initializeDatabase() {
  await runQuery('PRAGMA foreign_keys = ON');

  await runQuery(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone_number TEXT UNIQUE NOT NULL,
      contact_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_archived BOOLEAN DEFAULT 0
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      direction TEXT CHECK(direction IN ('inbound', 'outbound')) NOT NULL,
      is_ai_generated BOOLEAN DEFAULT 0,
      twilio_sid TEXT,
      status TEXT DEFAULT 'sent',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS system_prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      prompt_text TEXT NOT NULL,
      is_active BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  await runQuery('CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id)');
  await runQuery('CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at)');
  await runQuery('CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at)');

  // Insert default settings
  await runQuery('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', ['auto_reply_enabled', 'true']);
  await runQuery('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', ['default_model', 'claude-sonnet-4-5-20250929']);

  // Insert default system prompt if none exist
  const promptCount = await getQuery('SELECT COUNT(*) as count FROM system_prompts');
  if (promptCount.count === 0) {
    await runQuery(
      'INSERT INTO system_prompts (name, prompt_text, is_active) VALUES (?, ?, ?)',
      [
        'Default Assistant',
        'You are a helpful AI assistant responding to SMS messages. Keep your responses concise and friendly, as they will be sent via text message. Aim for responses under 160 characters when possible.',
        1
      ]
    );
  }

  console.log('Database initialized successfully');
}

// Conversation functions
export async function getAllConversations() {
  return allQuery(`
    SELECT c.*,
           (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count,
           (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
    FROM conversations c
    WHERE is_archived = 0
    ORDER BY updated_at DESC
  `);
}

export async function getConversationById(id) {
  return getQuery('SELECT * FROM conversations WHERE id = ?', [id]);
}

export async function getConversationByPhone(phoneNumber) {
  return getQuery('SELECT * FROM conversations WHERE phone_number = ?', [phoneNumber]);
}

export async function createConversation(phoneNumber, contactName = null) {
  const result = await runQuery(
    'INSERT INTO conversations (phone_number, contact_name) VALUES (?, ?)',
    [phoneNumber, contactName]
  );
  return getConversationById(result.lastID);
}

export async function updateConversation(id, contactName) {
  await runQuery(
    'UPDATE conversations SET contact_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [contactName, id]
  );
  return getConversationById(id);
}

export async function updateConversationTimestamp(id) {
  await runQuery('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
}

export async function archiveConversation(id) {
  await runQuery('UPDATE conversations SET is_archived = 1 WHERE id = ?', [id]);
}

// Message functions
export async function getMessagesByConversation(conversationId) {
  return allQuery(
    'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
    [conversationId]
  );
}

export async function getRecentMessagesByConversation(conversationId, limit) {
  const messages = await allQuery(
    'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT ?',
    [conversationId, limit]
  );
  return messages.reverse(); // Return in chronological order
}

export async function createMessage(conversationId, content, direction, isAiGenerated = false, twilioSid = null, status = 'sent') {
  const result = await runQuery(
    'INSERT INTO messages (conversation_id, content, direction, is_ai_generated, twilio_sid, status) VALUES (?, ?, ?, ?, ?, ?)',
    [conversationId, content, direction, isAiGenerated ? 1 : 0, twilioSid, status]
  );

  // Update conversation timestamp
  await updateConversationTimestamp(conversationId);

  return getQuery('SELECT * FROM messages WHERE id = ?', [result.lastID]);
}

export async function updateMessageStatus(id, status) {
  await runQuery('UPDATE messages SET status = ? WHERE id = ?', [status, id]);
}

// System prompt functions
export async function getAllPrompts() {
  return allQuery('SELECT * FROM system_prompts ORDER BY created_at DESC');
}

export async function getActivePrompt() {
  return getQuery('SELECT * FROM system_prompts WHERE is_active = 1 LIMIT 1');
}

export async function getPromptById(id) {
  return getQuery('SELECT * FROM system_prompts WHERE id = ?', [id]);
}

export async function createPrompt(name, promptText) {
  const result = await runQuery(
    'INSERT INTO system_prompts (name, prompt_text, is_active) VALUES (?, ?, 0)',
    [name, promptText]
  );
  return getPromptById(result.lastID);
}

export async function updatePrompt(id, name, promptText) {
  await runQuery(
    'UPDATE system_prompts SET name = ?, prompt_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, promptText, id]
  );
  return getPromptById(id);
}

export async function deletePrompt(id) {
  await runQuery('DELETE FROM system_prompts WHERE id = ?', [id]);
}

export async function activatePrompt(id) {
  await runQuery('UPDATE system_prompts SET is_active = 0');
  await runQuery('UPDATE system_prompts SET is_active = 1 WHERE id = ?', [id]);
}

// Settings functions
export async function getSetting(key) {
  return getQuery('SELECT value FROM settings WHERE key = ?', [key]);
}

export async function getAllSettings() {
  return allQuery('SELECT * FROM settings');
}

export async function setSetting(key, value) {
  await runQuery('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
}

// Helper functions
export async function getOrCreateConversation(phoneNumber, contactName = null) {
  let conversation = await getConversationByPhone(phoneNumber);

  if (!conversation) {
    conversation = await createConversation(phoneNumber, contactName);
  }

  return conversation;
}

export async function getConversationHistory(conversationId, limit = 10) {
  return getRecentMessagesByConversation(conversationId, limit);
}

// Initialize database on import
initializeDatabase();

export default db;
