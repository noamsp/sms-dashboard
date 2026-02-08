// Load environment variables FIRST, before any other imports
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { initializeTwilio } from './services/twilio.js';
import { initializeClaude } from './services/claude.js';
import { addClient } from './utils/sse.js';

// Import routes
import webhooksRouter from './routes/webhooks.js';
import messagesRouter from './routes/messages.js';
import conversationsRouter from './routes/conversations.js';
import promptsRouter from './routes/prompts.js';
import settingsRouter from './routes/settings.js';

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// SSE endpoint for real-time updates
app.get('/api/events', (req, res) => {
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering in nginx

  // Send initial connection message
  res.write('data: {"type":"connected","timestamp":"' + new Date().toISOString() + '"}\n\n');

  // Add client to connected clients
  addClient(res);

  // Keep connection alive with periodic heartbeat
  const heartbeatInterval = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (error) {
      clearInterval(heartbeatInterval);
    }
  }, 30000); // Every 30 seconds

  // Clean up on connection close
  req.on('close', () => {
    clearInterval(heartbeatInterval);
    res.end();
  });
});

// Mount routes
app.use('/webhooks', webhooksRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/prompts', promptsRouter);
app.use('/api/settings', settingsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Initialize services
console.log('Initializing services...');
initializeTwilio();
initializeClaude();

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(50));
  console.log(`🚀 SMS Dashboard Backend Server`);
  console.log('='.repeat(50));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🌐 Frontend URL: ${FRONTEND_URL}`);
  console.log(`📱 Webhook endpoint: http://localhost:${PORT}/webhooks/sms`);
  console.log('');
  console.log('📋 Available endpoints:');
  console.log('   GET  /health');
  console.log('   GET  /api/events (SSE)');
  console.log('   POST /webhooks/sms');
  console.log('   GET  /api/conversations');
  console.log('   GET  /api/conversations/:id/messages');
  console.log('   POST /api/messages/send');
  console.log('   GET  /api/prompts');
  console.log('   POST /api/prompts');
  console.log('   GET  /api/settings');
  console.log('   POST /api/settings/auto-reply');
  console.log('');
  console.log('💡 Next steps:');
  console.log('   1. Copy .env.example to .env and add your API keys');
  console.log('   2. Run ngrok: ngrok http 3000');
  console.log('   3. Configure Twilio webhook with ngrok URL');
  console.log('   4. Start the frontend: cd ../frontend && npm run dev');
  console.log('='.repeat(50));
  console.log('');
});

export default app;
