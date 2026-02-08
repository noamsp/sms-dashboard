# 🚀 Quick Start Guide

Get your AI-powered SMS dashboard running in 5 minutes!

## Step 1: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Step 2: Get Your API Keys

### Twilio (for SMS)
1. Go to https://www.twilio.com/try-twilio
2. Sign up for a free account ($15 trial credit)
3. Get a phone number (Console → Phone Numbers → Buy a Number)
4. Note your Account SID and Auth Token (Console → Account → API Keys)

### Anthropic (for Claude AI)
1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Create an API key
4. Copy the key

## Step 3: Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
TWILIO_ACCOUNT_SID=AC...your_sid_here
TWILIO_AUTH_TOKEN=your_token_here
TWILIO_PHONE_NUMBER=+15551234567

ANTHROPIC_API_KEY=sk-ant-...your_key_here

PORT=3000
FRONTEND_URL=http://localhost:5173
DATABASE_PATH=./database.db
```

## Step 4: Start Everything

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - ngrok:**
```bash
ngrok http 3000
```
Copy the HTTPS URL (e.g., https://abc123.ngrok.io)

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 5: Configure Twilio Webhook

1. Go to https://console.twilio.com/
2. Click Phone Numbers → Manage → Active Numbers
3. Click your phone number
4. Scroll to "Messaging Configuration"
5. Under "A MESSAGE COMES IN":
   - Webhook: `https://YOUR-NGROK-URL/webhooks/sms`
   - HTTP: POST
6. Click Save

## Step 6: Test It!

1. Open http://localhost:5173 in your browser
2. Send an SMS to your Twilio number
3. Watch it appear in the dashboard
4. Claude will auto-reply (if auto-reply is ON)

## 🎉 You're Done!

### Try These Next:

**Toggle Auto-Reply**
- Click the Settings tab
- Turn auto-reply ON or OFF
- When OFF, you can send manual replies

**Create Custom Prompts**
- Click the Prompts tab
- Click "+ New Prompt"
- Write your system prompt
- Click Activate to use it

**Send Manual Messages**
- Select a conversation
- Type in the message box
- Press Enter or click Send

## 🆘 Having Issues?

**Backend won't start:**
- Check all .env variables are set
- Verify API keys are correct

**Messages not appearing:**
- Is ngrok running?
- Is the webhook URL correct in Twilio?
- Check backend terminal for errors

**Auto-reply not working:**
- Is Anthropic API key valid?
- Is auto-reply enabled in Settings?
- Check backend logs for errors

**Frontend won't load:**
- Is backend running on port 3000?
- Try refreshing the page
- Check browser console for errors

## 📚 Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Customize system prompts for different use cases
- Add contact names to conversations
- Explore the API endpoints

Enjoy your SMS dashboard! 🎊
