import express from 'express';
import { getOrCreateConversation, createMessage } from '../db.js';
import { validateWebhook } from '../services/twilio.js';
import { generateAIResponse } from '../services/ai-responder.js';
import { broadcastEvent } from '../utils/sse.js';

const router = express.Router();

// Twilio SMS webhook handler
router.post('/sms', express.urlencoded({ extended: false }), async (req, res) => {
  try {
    console.log('Received SMS webhook:', {
      From: req.body.From,
      Body: req.body.Body?.substring(0, 50)
    });

    // Validate webhook signature (commented out for development)
    // const isValid = validateWebhook(req);
    // if (!isValid) {
    //   console.error('Invalid webhook signature');
    //   return res.status(403).send('Forbidden');
    // }

    const { From: fromNumber, Body: messageBody, MessageSid: messageSid } = req.body;

    if (!fromNumber || !messageBody) {
      return res.status(400).send('Missing required fields');
    }

    // Get or create conversation
    const conversation = await getOrCreateConversation(fromNumber);
    console.log(`Conversation ID: ${conversation.id}`);

    // Store incoming message
    const message = await createMessage(
      conversation.id,
      messageBody,
      'inbound',
      false,
      messageSid,
      'received'
    );

    // Broadcast new message to dashboard
    broadcastEvent('new_message', {
      conversationId: conversation.id,
      message,
      conversation
    });

    // Respond with TwiML (empty response to acknowledge receipt)
    res.type('text/xml');
    res.send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');

    // Generate AI response asynchronously (don't wait for it)
    setImmediate(async () => {
      try {
        await generateAIResponse(conversation.id);
      } catch (error) {
        console.error('Error generating AI response:', error);
      }
    });

  } catch (error) {
    console.error('Error handling SMS webhook:', error);
    res.status(500).send('Internal server error');
  }
});

export default router;
