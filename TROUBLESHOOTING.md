# 🔧 Troubleshooting Guide

Common issues and how to fix them.

## 🚨 Backend Issues

### Backend Won't Start

**Error: "Cannot find module"**
```bash
# Solution: Install dependencies
cd backend
npm install

# If issues persist, clean and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Error: "Port 3000 already in use"**
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in backend/.env
PORT=3001
```

**Error: "SQLITE_CANTOPEN"**
```bash
# Database file can't be created/opened
# Check file permissions
ls -la backend/

# Create directory if needed
mkdir -p backend/
chmod 755 backend/

# Delete corrupted database
rm backend/database.db
# Restart server to recreate
```

### Environment Variable Issues

**Error: "Twilio credentials not configured"**
```bash
# Check .env file exists
ls backend/.env

# If not, copy from example
cp backend/.env.example backend/.env

# Edit with your credentials
nano backend/.env
```

**Variables not loading**
```bash
# Ensure .env is in backend/ directory
cd backend && ls -la .env

# Check file format (no spaces around =)
cat .env

# Restart server after changes
# Ctrl+C to stop, then npm run dev
```

## 📱 Twilio Issues

### Webhook Not Receiving Messages

**Issue: Messages sent but not appearing in dashboard**

1. **Check ngrok is running**
```bash
# Should show forwarding URL
curl http://localhost:4040/api/tunnels

# Restart if needed
ngrok http 3000
```

2. **Verify webhook URL in Twilio**
- Go to https://console.twilio.com/
- Phone Numbers → Manage → Active Numbers
- Click your number
- Check webhook URL matches ngrok URL
- Format: `https://abc123.ngrok.io/webhooks/sms`

3. **Check webhook delivery status**
- Twilio Console → Monitor → Logs → Webhooks
- Look for recent webhook calls
- Check for errors or timeouts

4. **Test webhook locally**
```bash
# Send test POST to webhook
curl -X POST http://localhost:3000/webhooks/sms \
  -d "From=+15551234567" \
  -d "Body=Test message" \
  -d "MessageSid=TEST123"

# Should see log in backend terminal
```

### Twilio Authentication Errors

**Error: "Authenticate"**
```bash
# Verify credentials in .env
cat backend/.env | grep TWILIO

# Test credentials
curl -X GET "https://api.twilio.com/2010-04-01/Accounts.json" \
  -u "YOUR_SID:YOUR_TOKEN"
```

**Error: "Invalid phone number"**
```bash
# Ensure phone number includes country code
# Correct: +15551234567
# Wrong: 5551234567

# Update .env
TWILIO_PHONE_NUMBER=+15551234567
```

## 🤖 Claude AI Issues

### Auto-Reply Not Working

**Issue: Messages received but no AI response**

1. **Check auto-reply is enabled**
```bash
# Check setting
curl http://localhost:3000/api/settings

# Should show: "auto_reply_enabled": "true"

# Enable if needed
curl -X POST http://localhost:3000/api/settings/auto-reply \
  -H "Content-Type: application/json" \
  -d '{"enabled": true}'
```

2. **Verify Claude API key**
```bash
# Check key is set
grep ANTHROPIC_API_KEY backend/.env

# Test key validity
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4.5-20250929",
    "max_tokens": 10,
    "messages": [{"role": "user", "content": "Hi"}]
  }'
```

3. **Check active prompt exists**
```bash
# List prompts
curl http://localhost:3000/api/prompts

# Should have at least one with "is_active": 1

# Activate default prompt if needed
curl -X POST http://localhost:3000/api/prompts/1/activate
```

4. **Check backend logs**
```bash
# Look for errors in terminal where backend is running
# Should see:
# "Generating AI response for conversation X..."
# "AI response generated: ..."
# "AI response sent successfully..."
```

### Claude API Errors

**Error: "Invalid API key"**
```bash
# Get new key from console.anthropic.com
# Update .env
ANTHROPIC_API_KEY=sk-ant-your-new-key

# Restart backend
```

**Error: "Rate limit exceeded"**
```bash
# Wait a few minutes
# Reduce message frequency
# Consider upgrading Claude API plan
```

**Error: "Model not found"**
```bash
# Check model name in settings
curl http://localhost:3000/api/settings

# Update to valid model
curl -X PUT http://localhost:3000/api/settings/default_model \
  -H "Content-Type: application/json" \
  -d '{"value": "claude-sonnet-4.5-20250929"}'
```

## 🖥️ Frontend Issues

### Frontend Won't Start

**Error: "Command not found: vite"**
```bash
# Install dependencies
cd frontend
npm install

# If persists, install vite globally
npm install -g vite
```

**Error: "Port 5173 already in use"**
```bash
# Find and kill process
lsof -i :5173
kill -9 <PID>

# Or change port in vite.config.js
server: {
  port: 5174
}
```

### Dashboard Loading Issues

**Blank white screen**
```bash
# Check browser console for errors
# Open DevTools (F12)
# Look in Console tab

# Common causes:
# 1. Backend not running
curl http://localhost:3000/health

# 2. CORS error - check backend .env
FRONTEND_URL=http://localhost:5173

# 3. JavaScript error - check console
```

**"Failed to fetch" errors**
```bash
# Check API endpoint in browser
open http://localhost:3000/api/conversations

# Verify CORS settings in backend
# Should allow localhost:5173

# Check network tab in DevTools
# Look for failed requests
```

### Real-Time Updates Not Working

**Issue: Messages don't appear automatically**

1. **Check SSE connection**
```bash
# Open browser DevTools → Network tab
# Filter by "events"
# Should see continuous connection to /api/events

# If connection closes immediately, check:
# - Backend is running
# - No proxy blocking SSE
# - No firewall blocking
```

2. **Test SSE endpoint**
```bash
# Should stream heartbeat messages
curl -N http://localhost:3000/api/events
```

3. **Check browser console**
```javascript
// Should see:
"SSE connection established"

// If seeing errors:
"SSE error: ..."
```

## 🗄️ Database Issues

### Database Corruption

**Error: "database disk image is malformed"**
```bash
# Backup if possible
cp backend/database.db backend/database.db.backup

# Try to repair
sqlite3 backend/database.db "PRAGMA integrity_check;"

# If unrepairable, delete and recreate
rm backend/database.db
# Restart backend server
```

### Database Locked

**Error: "database is locked"**
```bash
# Close all connections
# Kill any running backend processes
pkill -f "node.*backend"

# Restart backend
cd backend && npm run dev
```

### Missing Tables

**Error: "no such table"**
```bash
# Delete database to recreate with schema
rm backend/database.db

# Restart backend
cd backend && npm run dev

# Should see: "Database initialized successfully"
```

## 🔍 Debug Mode

### Enable Detailed Logging

**Backend logging:**
```javascript
// Add to backend/src/index.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});
```

**Database logging:**
```javascript
// In backend/src/db.js
function runQuery(sql, params = []) {
  console.log('SQL:', sql, 'Params:', params);
  // ... rest of function
}
```

**Frontend logging:**
```javascript
// In frontend/src/App.jsx
const handleSSEEvent = useCallback((eventType, data) => {
  console.log('SSE Event:', eventType, data);
  // ... rest of function
});
```

## 🧪 Testing Tools

### Test Backend Endpoints

```bash
# Health check
curl http://localhost:3000/health

# Get conversations
curl http://localhost:3000/api/conversations

# Get settings
curl http://localhost:3000/api/settings

# Send test message (replace IDs)
curl -X POST http://localhost:3000/api/messages/send \
  -H "Content-Type: application/json" \
  -d '{"conversationId": 1, "content": "Test"}'
```

### Test Database

```bash
# Open database
sqlite3 backend/database.db

# List tables
.tables

# View conversations
SELECT * FROM conversations;

# View recent messages
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;

# View settings
SELECT * FROM settings;

# Exit
.quit
```

### Test SSE Connection

```bash
# Stream events
curl -N http://localhost:3000/api/events

# Should see heartbeat messages every 30 seconds
# Press Ctrl+C to stop
```

## 📞 Contact & Support

### Self-Help Resources
1. Check this troubleshooting guide
2. Review README.md for documentation
3. Check backend terminal logs
4. Check browser console (F12)
5. Review ARCHITECTURE.md for system design

### External Documentation
- [Twilio SMS Docs](https://www.twilio.com/docs/sms)
- [Claude API Docs](https://docs.anthropic.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Docs](https://react.dev/)

### Debug Checklist

Before asking for help, verify:
- [ ] All dependencies installed (`npm install`)
- [ ] .env file exists with all keys
- [ ] Backend server running (port 3000)
- [ ] Frontend server running (port 5173)
- [ ] ngrok running (if testing SMS)
- [ ] Twilio webhook configured
- [ ] Database file exists
- [ ] No port conflicts
- [ ] Browser console checked
- [ ] Backend logs reviewed

## 🔄 Reset Everything

If all else fails, complete reset:

```bash
# Stop all servers (Ctrl+C in each terminal)

# Backend reset
cd backend
rm -rf node_modules package-lock.json database.db
npm install

# Frontend reset
cd ../frontend
rm -rf node_modules package-lock.json
npm install

# Restart everything
# Terminal 1: cd backend && npm run dev
# Terminal 2: ngrok http 3000
# Terminal 3: cd frontend && npm run dev
```

## 🎯 Quick Diagnostics

Run this diagnostic script:

```bash
# Create diagnostic script
cat > check-system.sh << 'EOF'
#!/bin/bash
echo "=== SMS Dashboard Diagnostics ==="
echo ""

echo "1. Checking Node.js..."
node --version || echo "❌ Node.js not found"

echo "2. Checking backend dependencies..."
cd backend
test -d node_modules && echo "✓ Backend dependencies installed" || echo "❌ Run: npm install"

echo "3. Checking .env file..."
test -f .env && echo "✓ .env exists" || echo "❌ Copy .env.example to .env"

echo "4. Checking database..."
test -f database.db && echo "✓ Database exists" || echo "⚠️ Will be created on first run"

echo "5. Checking frontend dependencies..."
cd ../frontend
test -d node_modules && echo "✓ Frontend dependencies installed" || echo "❌ Run: npm install"

echo "6. Checking ports..."
lsof -i :3000 > /dev/null && echo "⚠️ Port 3000 in use" || echo "✓ Port 3000 available"
lsof -i :5173 > /dev/null && echo "⚠️ Port 5173 in use" || echo "✓ Port 5173 available"

echo ""
echo "=== Diagnostic Complete ==="
EOF

chmod +x check-system.sh
./check-system.sh
```

---

**Still having issues?**
1. Review backend terminal output carefully
2. Check browser DevTools console
3. Verify all API keys are correct
4. Ensure ngrok is pointing to correct port
5. Try the complete reset procedure above
