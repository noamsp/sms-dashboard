import Anthropic from '@anthropic-ai/sdk';

let client = null;
let apiKey = null;

// Initialize Claude client
export function initializeClaude() {
  // Read environment variable when function is called, not at module load time
  apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.warn('Anthropic API key not configured. AI responses will be disabled.');
    return false;
  }

  client = new Anthropic({
    apiKey: apiKey
  });

  console.log('Claude AI client initialized successfully');
  return true;
}

// Generate AI response
export async function generateResponse(systemPrompt, conversationHistory, maxTokens = 300) {
  if (!client) {
    throw new Error('Claude client not initialized');
  }

  try {
    // Build messages array from conversation history
    const messages = conversationHistory.map(msg => ({
      role: msg.direction === 'inbound' ? 'user' : 'assistant',
      content: msg.content
    }));

    // Call Claude API
    const response = await client.messages.create({
      model: process.env.DEFAULT_MODEL || 'claude-sonnet-4-5-20250929',
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages
    });

    // Extract text from response
    const textContent = response.content.find(block => block.type === 'text');

    return {
      success: true,
      content: textContent?.text || '',
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens
      }
    };
  } catch (error) {
    console.error('Error generating Claude response:', error);
    throw error;
  }
}

// Generate response with streaming (for future enhancement)
export async function generateStreamingResponse(systemPrompt, conversationHistory, onChunk) {
  if (!client) {
    throw new Error('Claude client not initialized');
  }

  const messages = conversationHistory.map(msg => ({
    role: msg.direction === 'inbound' ? 'user' : 'assistant',
    content: msg.content
  }));

  try {
    const stream = await client.messages.create({
      model: process.env.DEFAULT_MODEL || 'claude-sonnet-4-5-20250929',
      max_tokens: 300,
      system: systemPrompt,
      messages: messages,
      stream: true
    });

    let fullContent = '';

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
        fullContent += chunk.delta.text;
        if (onChunk) {
          onChunk(chunk.delta.text);
        }
      }
    }

    return {
      success: true,
      content: fullContent
    };
  } catch (error) {
    console.error('Error generating streaming response:', error);
    throw error;
  }
}

export default {
  initializeClaude,
  generateResponse,
  generateStreamingResponse
};
