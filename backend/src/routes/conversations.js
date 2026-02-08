import express from 'express';
import {
  getAllConversations,
  getConversationById,
  getMessagesByConversation,
  updateConversation,
  archiveConversation
} from '../db.js';
import { broadcastEvent } from '../utils/sse.js';

const router = express.Router();

// Get all conversations
router.get('/', async (req, res) => {
  try {
    const conversations = await getAllConversations();
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get single conversation
router.get('/:id', async (req, res) => {
  try {
    const conversation = await getConversationById(req.params.id);

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json(conversation);
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Get messages for a conversation
router.get('/:id/messages', async (req, res) => {
  try {
    const messages = await getMessagesByConversation(req.params.id);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Update conversation
router.put('/:id', express.json(), async (req, res) => {
  try {
    const { contactName } = req.body;

    const conversation = await updateConversation(req.params.id, contactName);

    // Broadcast update
    broadcastEvent('conversation_updated', { conversation });

    res.json(conversation);
  } catch (error) {
    console.error('Error updating conversation:', error);
    res.status(500).json({ error: 'Failed to update conversation' });
  }
});

// Archive conversation
router.post('/:id/archive', async (req, res) => {
  try {
    await archiveConversation(req.params.id);

    // Broadcast update
    broadcastEvent('conversation_updated', {
      conversationId: req.params.id,
      archived: true
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error archiving conversation:', error);
    res.status(500).json({ error: 'Failed to archive conversation' });
  }
});

export default router;
