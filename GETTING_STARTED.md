# 🚀 Getting Started with Your SMS Dashboard

A step-by-step guide to get your AI-powered SMS dashboard up and running.

## 📋 Prerequisites

Before you begin, make sure you have:

### Required Software
- ✅ **Node.js 18+** - [Download](https://nodejs.org/)
- ✅ **npm** (comes with Node.js)
- ✅ **ngrok** - [Download](https://ngrok.com/download)

### Required Accounts & API Keys
- ✅ **Twilio Account** - [Sign up](https://www.twilio.com/try-twilio) (free trial available)
  - Account SID
  - Auth Token
  - Phone number with SMS capability
- ✅ **Anthropic Account** - [Sign up](https://console.anthropic.com/)
  - API Key for Claude

### Verify Installation

```bash
# Check Node.js version (should be 18+)
node --version

# Check npm version
npm --version

# Check ngrok installation
ngrok version
```

## 🎯 Step-by-Step Setup

### Step 1: Get Your Twilio Credentials

1. **Sign up for Twilio**
   - Go to https://www.twilio.com/try-twilio
   - Create a free account ($15 trial credit)

2. **Get a Phone Number**
   - Go to Console → Phone Numbers → Manage → Buy a Number
   - Choose a number with SMS capability
   - Cost: ~$1/month

3. **Get Your Credentials**
   - Go to Console → Account → API Keys & Tokens
   - Copy your **Account SID** (starts with AC...)
   - Copy your **Auth Token** (click to reveal)
   - Copy your **Phone Number** (format: +15551234567)

### Step 2: Get Your Claude API Key

1. **Sign up for Anthropic**
   - Go to https://console.anthropic.com/
   - Create an account

2. **Create API Key**
   - Go to API Keys section
   - Click "Create Key"
   - Give it a name (e.g., "SMS Dashboard")
   - Copy the key (starts with sk-ant-...)
   - **Important:** Save it now, you won't see it again!

### Step 3: Configure Your Environment

1. **Navigate to backend folder**
   ```bash
   cd backend
   ```

2. **Your .env file already exists, just edit it**
   ```bash
   # macOS/Linux
   nano .env

   # Or use any text editor
   open .env
   ```

3. **Add your credentials**
   ```env
   # Replace these with your actual values
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_PHONE_NUMBER=+15551234567

   ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

   # These can stay as-is
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   DATABASE_PATH=./database.db
   ```

4. **Save the file**
   - nano: Press Ctrl+X, then Y, then Enter
   - Other editors: Just save normally

### Step 4: Install Dependencies

```bash
# Install backend dependencies (from backend/ directory)
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

This may take a few minutes. You'll see a progress bar.

### Step 5: Start the Backend Server

```bash
# From backend/ directory
cd backend
npm run dev
```

**You should see:**
```
Database initialized successfully
Twilio client initialized successfully
Claude AI client initialized successfully

==================================================
🚀 SMS Dashboard Backend Server
==================================================
📡 Server running on: http://localhost:3000
🌐 Frontend URL: http://localhost:5173
📱 Webhook endpoint: http://localhost:3000/webhooks/sms
...
```

**Keep this terminal open!** The backend must stay running.

### Step 6: Start ngrok

**Open a NEW terminal window** (keep backend running)

```bash
ngrok http 3000
```

**You should see:**
```
Session Status                online
Account                       your@email.com
Version                       3.x.x
Region                        United States (us)
Forwarding                    https://abc123.ngrok.io -> http://localhost:3000
```

**Copy the HTTPS forwarding URL** (e.g., `https://abc123.ngrok.io`)

**Keep this terminal open!** ngrok must stay running.

### Step 7: Configure Twilio Webhook

1. **Go to Twilio Console**
   - https://console.twilio.com/

2. **Navigate to your phone number**
   - Phone Numbers → Manage → Active Numbers
   - Click your phone number

3. **Scroll to "Messaging Configuration"**
   - Under "A MESSAGE COMES IN"
   - Select "Webhook"
   - Enter your ngrok URL + `/webhooks/sms`
   - Example: `https://abc123.ngrok.io/webhooks/sms`
   - Set HTTP method to **POST**

4. **Save**
   - Click "Save" at the bottom

### Step 8: Start the Frontend

**Open a THIRD terminal window** (keep the other two running)

```bash
cd frontend
npm run dev
```

**You should see:**
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 9: Open the Dashboard

1. **Open your web browser**
2. **Navigate to:** http://localhost:5173
3. **You should see the SMS Dashboard!**

## ✅ Verify Everything Works

### Test 1: Dashboard Loads
- ✅ Dashboard should show with "SMS Dashboard" header
- ✅ Shows "No conversations yet" (expected for first time)
- ✅ Settings tab shows Auto-Reply toggle
- ✅ Prompts tab shows "Default Assistant" prompt

### Test 2: Backend Connection
- ✅ No errors in browser console (F12)
- ✅ Backend terminal shows no errors
- ✅ Check health endpoint: http://localhost:3000/health
  - Should return: `{"status":"ok","timestamp":"..."}`

### Test 3: Send Test SMS
1. **From YOUR phone, send SMS to your Twilio number**
   - Send: "Hello"

2. **Check backend terminal**
   - Should see: "Received SMS webhook: From: +1..., Body: Hello"
   - Should see: "Conversation ID: 1"
   - Should see: "Generating AI response..."
   - Should see: "AI response sent successfully..."

3. **Check dashboard**
   - Should see new conversation appear instantly
   - Click on conversation
   - Should see your message
   - Should see AI response with 🤖 icon

4. **Check your phone**
   - Should receive AI response within 5 seconds

**🎉 If all tests pass, you're good to go!**

## 📱 Using the Dashboard

### Sending Manual Messages

1. **Select a conversation** from the left panel
2. **Type your message** in the bottom input box
3. **Press Enter** or click "Send Message"
4. **Message sends immediately** and appears with 👤 icon

### Managing Auto-Reply

1. **Click Settings tab** (right panel)
2. **Toggle Auto-Reply** ON or OFF
3. **When ON:** AI responds automatically
4. **When OFF:** You must respond manually

### Customizing AI Personality

1. **Click Prompts tab** (right panel)
2. **Click "+ New Prompt"**
3. **Enter name:** e.g., "Friendly Assistant"
4. **Enter prompt:**
   ```
   You are a friendly and helpful assistant.
   Respond to messages warmly and keep answers concise
   for SMS (under 160 characters when possible).
   ```
5. **Click Save**
6. **Click Activate** to use this prompt

Try different prompts:
- Customer service agent
- Pirate personality
- Technical support
- Appointment scheduler

## 🎓 Common Workflows

### Workflow 1: Fully Automated
1. Turn Auto-Reply **ON**
2. AI handles all incoming messages
3. Monitor conversations in dashboard
4. Take over manually if needed

### Workflow 2: Human-in-the-Loop
1. Turn Auto-Reply **OFF**
2. Receive message notifications in dashboard
3. Read each message
4. Type manual response
5. AI provides context from history

### Workflow 3: Hybrid
1. Keep Auto-Reply **ON** for most messages
2. When you see conversation needs human touch:
   - Turn Auto-Reply **OFF**
   - Send manual message
   - Turn Auto-Reply back **ON** when done

## 🔄 Daily Usage

### Starting Your Dashboard
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: ngrok
ngrok http 3000

# Terminal 3: Frontend
cd frontend && npm run dev

# Open browser: http://localhost:5173
```

### Stopping Your Dashboard
1. **Close browser** (optional)
2. **Press Ctrl+C** in frontend terminal
3. **Press Ctrl+C** in ngrok terminal
4. **Press Ctrl+C** in backend terminal

### Restarting After Changes
```bash
# If you change backend code
cd backend
# Press Ctrl+C, then:
npm run dev

# If you change frontend code
cd frontend
# Press Ctrl+C, then:
npm run dev
```

## 🐛 Troubleshooting Quick Fixes

### "Port already in use"
```bash
# Find process
lsof -i :3000

# Kill it
kill -9 <PID>

# Restart
npm run dev
```

### "Cannot connect to backend"
```bash
# Check backend is running
curl http://localhost:3000/health

# If not, start it
cd backend && npm run dev
```

### "Messages not appearing"
```bash
# Check ngrok is running
curl http://localhost:4040/api/tunnels

# Verify Twilio webhook URL
# Go to Twilio Console → Phone Numbers
# Should be: https://YOUR-NGROK-URL/webhooks/sms
```

### "Auto-reply not working"
```bash
# Check Claude API key
grep ANTHROPIC_API_KEY backend/.env

# Check auto-reply is enabled
curl http://localhost:3000/api/settings

# Check backend logs for errors
```

### Database Reset
```bash
# If database gets corrupted
rm backend/database.db

# Restart backend (will recreate)
cd backend && npm run dev
```

## 📚 What's Next?

### Learn More
- Read [README.md](./README.md) for complete documentation
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for detailed help

### Customize
- Create different system prompts for various use cases
- Add contact names to conversations
- Experiment with different AI personalities
- Monitor conversation history

### Production (Future)
- Deploy to cloud service (Railway, Heroku, etc.)
- Add user authentication
- Upgrade to PostgreSQL
- Enable webhook validation
- Set up monitoring

## 🎉 You're All Set!

Your AI-powered SMS dashboard is now running and ready to handle conversations!

### Quick Reference

**URLs to Remember:**
- Dashboard: http://localhost:5173
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/health
- Twilio Console: https://console.twilio.com/
- Claude Console: https://console.anthropic.com/

**Key Commands:**
- Start backend: `cd backend && npm run dev`
- Start ngrok: `ngrok http 3000`
- Start frontend: `cd frontend && npm run dev`
- View database: `sqlite3 backend/database.db`

**Important Files:**
- Configuration: `backend/.env`
- Database: `backend/database.db`
- Logs: Backend terminal output

### Support
- Review [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- Check backend terminal logs
- Check browser console (F12)
- Verify all services are running

**Happy texting! 📱✨**
