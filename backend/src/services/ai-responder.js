import { generateResponse } from './claude.js';
import { sendSMS } from './twilio.js';
import {
  getConversationHistory,
  createMessage,
  getActivePrompt,
  getSetting,
  getConversationById
} from '../db.js';
import { broadcastEvent } from '../utils/sse.js';

// Generate and send AI response for a conversation
export async function generateAIResponse(conversationId) {
  try {
    // Check if auto-reply is enabled
    const autoReplySetting = await getSetting('auto_reply_enabled');
    const autoReplyEnabled = autoReplySetting?.value === 'true';

    if (!autoReplyEnabled) {
      console.log('Auto-reply is disabled, skipping AI response');
      return { success: false, reason: 'auto_reply_disabled' };
    }

    // Get conversation details
    const conversation = await getConversationById(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    // Get active system prompt
    const activePrompt = await getActivePrompt();
    if (!activePrompt) {
      throw new Error('No active system prompt found');
    }

    // Get conversation history (last 10 messages for context)
    const history = await getConversationHistory(conversationId, 10);

    console.log(`Generating AI response for conversation ${conversationId}...`);

    // Generate response using Claude
    const aiResponse = await generateResponse(
      activePrompt.prompt_text,
      history,
      300 // max tokens
    );

    if (!aiResponse.success || !aiResponse.content) {
      throw new Error('Failed to generate AI response');
    }

    console.log(`AI response generated: "${aiResponse.content.substring(0, 50)}..."`);

    // Send SMS via Twilio
    const smsResult = await sendSMS(conversation.phone_number, aiResponse.content);

    // Store the AI-generated message in database
    const message = await createMessage(
      conversationId,
      aiResponse.content,
      'outbound',
      true, // is_ai_generated
      smsResult.sid,
      smsResult.status
    );

    // Broadcast the new message to connected clients
    broadcastEvent('new_message', {
      conversationId,
      message
    });

    console.log(`AI response sent successfully to ${conversation.phone_number}`);

    return {
      success: true,
      message,
      usage: aiResponse.usage
    };
  } catch (error) {
    console.error('Error in generateAIResponse:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Check if AI should respond to a message
export async function shouldAutoRespond() {
  const autoReplySetting = await getSetting('auto_reply_enabled');
  return autoReplySetting?.value === 'true';
}

export default {
  generateAIResponse,
  shouldAutoRespond
};
