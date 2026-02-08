import express from 'express';
import { createMessage, getConversationById } from '../db.js';
import { sendSMS } from '../services/twilio.js';
import { broadcastEvent } from '../utils/sse.js';

const router = express.Router();

// Send a manual message
router.post('/send', express.json(), async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    if (!conversationId || !content) {
      return res.status(400).json({
        error: 'Missing required fields: conversationId and content'
      });
    }

    // Get conversation
    const conversation = await getConversationById(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    console.log(`Sending manual message to ${conversation.phone_number}`);

    // Send SMS via Twilio
    const smsResult = await sendSMS(conversation.phone_number, content);

    // Store message in database
    const message = await createMessage(
      conversationId,
      content,
      'outbound',
      false, // not AI generated
      smsResult.sid,
      smsResult.status
    );

    // Broadcast to connected clients
    broadcastEvent('new_message', {
      conversationId,
      message
    });

    res.json({
      success: true,
      message
    });

  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      error: 'Failed to send message',
      details: error.message
    });
  }
});

export default router;
