# 📱 AI-Powered SMS Dashboard

A local SMS dashboard that enables two-way text conversations powered by Claude AI with human-in-the-loop capabilities. Monitor conversations in real-time, let AI handle responses automatically, or take manual control at any time.

## ✨ Features

- **Two-Way SMS Communication**: Send and receive SMS messages through Twilio
- **AI-Powered Responses**: Claude AI automatically responds to messages based on customizable system prompts
- **Human-in-the-Loop**: Toggle auto-reply on/off or manually intervene in any conversation
- **Real-Time Dashboard**: WebSocket-powered live updates for instant message notifications
- **Conversation History**: SQLite database stores all messages and conversation metadata
- **Customizable AI Personality**: Create and manage multiple system prompts, switch between them anytime
- **Message Source Tracking**: See which messages are AI-generated vs manually sent

## 🏗️ Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Twilio    │◄───────►│   Backend    │◄───────►│  Dashboard  │
│ Phone Number│  SMS    │   Server     │   SSE   │   (React)   │
└─────────────┘         │              │         └─────────────┘
                        │  - API       │
                        │  - Webhooks  │         ┌─────────────┐
                        │  - SQLite DB │◄───────►│ Claude API  │
                        └──────────────┘         └─────────────┘
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Twilio account with a phone number ([Sign up](https://www.twilio.com/try-twilio))
- Anthropic API key ([Get one](https://console.anthropic.com/))
- ngrok for local webhook testing ([Download](https://ngrok.com/download))

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd sms-dashboard
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure environment variables**
   ```bash
   cd ../backend
   cp .env.example .env
   ```

   Edit `.env` with your credentials:
   ```env
   # Twilio
   TWILIO_ACCOUNT_SID=your_account_sid_here
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_PHONE_NUMBER=+1234567890

   # Anthropic Claude API
   ANTHROPIC_API_KEY=your_api_key_here

   # Server
   PORT=3000
   FRONTEND_URL=http://localhost:5173

   # Database
   DATABASE_PATH=./database.db
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on http://localhost:3000

2. **In a new terminal, start ngrok**
   ```bash
   ngrok http 3000
   ```
   Copy the HTTPS forwarding URL (e.g., `https://abc123.ngrok.io`)

3. **Configure Twilio webhook**
   - Go to [Twilio Console](https://console.twilio.com/)
   - Navigate to Phone Numbers → Active Numbers
   - Click your phone number
   - Under "Messaging", set webhook URL to: `https://YOUR-NGROK-URL/webhooks/sms`
   - Set HTTP method to POST
   - Save

4. **In another terminal, start the frontend**
   ```bash
   cd frontend
   npm run dev
   ```
   Dashboard will open at http://localhost:5173

5. **Test it out!**
   - Send an SMS to your Twilio number
   - Watch it appear in the dashboard in real-time
   - If auto-reply is enabled, Claude will respond automatically
   - Try sending a manual message from the dashboard

## 📖 Usage Guide

### Dashboard Overview

The dashboard has three main sections:

**Left Panel - Conversations**
- Lists all SMS conversations
- Shows last message and timestamp
- Click to view full conversation

**Center Panel - Messages**
- View conversation thread
- Send manual messages
- See which messages are AI-generated (🤖) vs manual (👤)

**Right Panel - Settings & Prompts**
- **Settings Tab**: Toggle auto-reply on/off
- **Prompts Tab**: Create, edit, and manage system prompts

### Managing System Prompts

1. Click the "Prompts" tab in the right panel
2. Click "+ New Prompt" to create one
3. Give it a name and write your system prompt
4. Click "Activate" to make it the active prompt
5. All future AI responses will use this prompt

**Example Prompts**:

```
Helpful Assistant:
You are a helpful AI assistant responding to SMS messages. Keep responses
concise and friendly, under 160 characters when possible.

Customer Support:
You are a customer support agent. Be professional, empathetic, and helpful.
Ask clarifying questions if needed. Keep responses brief for SMS.

Pirate Persona:
You are a friendly pirate! Talk like a pirate in all responses.
Use phrases like "ahoy", "me hearty", etc. Keep it fun and brief.
```

### Auto-Reply vs Manual Mode

**Auto-Reply ON**:
- Claude automatically responds to all incoming messages
- Responses use the active system prompt
- Great for automated customer support or chatbots

**Auto-Reply OFF**:
- No automatic responses sent
- You must manually type and send replies
- Perfect for when you want full control

**Pro Tip**: You can toggle auto-reply on/off at any time, even mid-conversation!

## 🛠️ API Endpoints

### Webhooks
- `POST /webhooks/sms` - Twilio incoming SMS webhook

### Conversations
- `GET /api/conversations` - List all conversations
- `GET /api/conversations/:id` - Get single conversation
- `GET /api/conversations/:id/messages` - Get messages
- `PUT /api/conversations/:id` - Update conversation

### Messages
- `POST /api/messages/send` - Send manual message

### Prompts
- `GET /api/prompts` - List all prompts
- `POST /api/prompts` - Create prompt
- `PUT /api/prompts/:id` - Update prompt
- `DELETE /api/prompts/:id` - Delete prompt
- `POST /api/prompts/:id/activate` - Activate prompt

### Settings
- `GET /api/settings` - Get all settings
- `PUT /api/settings/:key` - Update setting
- `POST /api/settings/auto-reply` - Toggle auto-reply

### Events
- `GET /api/events` - Server-Sent Events for real-time updates

## 📊 Database Schema

**conversations**
- Stores phone numbers and contact info
- Tracks conversation metadata

**messages**
- All SMS messages (inbound and outbound)
- Tracks if message is AI-generated
- Links to Twilio message SID

**system_prompts**
- Multiple prompts with one active
- Switch between different AI personalities

**settings**
- Key-value store for app settings
- Auto-reply toggle, model selection, etc.

## 💰 Cost Estimate

- **Twilio**: ~$1/month for phone number + $0.0075 per SMS
- **Claude API**: ~$0.01 per conversation (varies by length)
- **Example**: 100 messages/month = $2-3 total

## 🐛 Troubleshooting

### Messages not appearing in dashboard
- Check ngrok is running and URL is correct in Twilio
- Verify backend server is running on port 3000
- Check browser console for SSE connection errors

### Auto-reply not working
- Verify Anthropic API key is set in `.env`
- Check auto-reply is enabled in Settings tab
- Look for errors in backend terminal

### Twilio webhook errors
- Ensure ngrok URL includes `/webhooks/sms` path
- Verify TWILIO_PHONE_NUMBER format includes country code (e.g., +1)
- Check Twilio console for webhook delivery errors

### Database issues
- Delete `database.db` file and restart backend to reset
- Check file permissions on database.db

## 🔒 Security Notes

- Never commit `.env` file to version control
- Webhook signature validation is commented out in development
  - Enable it in production by uncommenting validation code in `webhooks.js`
- Consider adding authentication for dashboard in production
- Rate limit the `/api/messages/send` endpoint to prevent abuse

## 🚢 Production Deployment

For production use:

1. Deploy backend to a service like Railway, DigitalOcean, or AWS
2. Deploy frontend to Vercel, Netlify, or serve as static files
3. Use a production database (PostgreSQL) instead of SQLite
4. Enable Twilio webhook signature validation
5. Add authentication to the dashboard
6. Set up SSL/TLS certificates
7. Configure proper CORS settings
8. Add rate limiting and request validation
9. Set up monitoring and logging (e.g., Sentry)
10. Update Twilio webhook URL to production domain

## 📝 Future Enhancements

- [ ] Contact name editing directly in UI
- [ ] Search and filter conversations
- [ ] Message templates for quick replies
- [ ] Analytics dashboard (message count, response time)
- [ ] Conversation archiving
- [ ] Multi-user authentication
- [ ] Media/MMS support
- [ ] Scheduled messages
- [ ] Conversation tags and categories
- [ ] Export conversation history

## 🤝 Contributing

This is a personal project, but feel free to fork and customize for your needs!

## 📄 License

MIT License - feel free to use this for personal or commercial projects.

## 🙏 Acknowledgments

- Built with [Twilio](https://www.twilio.com/) for SMS
- Powered by [Claude AI](https://www.anthropic.com/) by Anthropic
- React frontend with [Vite](https://vitejs.dev/)
- Express backend with SQLite

---

**Need help?** Check the troubleshooting section above or review the backend logs for detailed error messages.

**Enjoy your AI-powered SMS dashboard!** 🎉
