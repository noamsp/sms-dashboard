# 🏗️ System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Your Phone                               │
│                      (Send/Receive SMS)                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ SMS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Twilio Cloud                                │
│                   (SMS Gateway Service)                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Webhook (HTTP POST)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         ngrok                                    │
│              (Local Tunnel for Development)                      │
│                 https://abc123.ngrok.io                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Forwards to localhost:3000
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend Server (Node.js)                      │
│                      http://localhost:3000                       │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Express Routes                                          │   │
│  │  • POST /webhooks/sms    (Twilio webhook)              │   │
│  │  • GET  /api/conversations                             │   │
│  │  • GET  /api/conversations/:id/messages                │   │
│  │  • POST /api/messages/send                             │   │
│  │  • GET  /api/prompts                                   │   │
│  │  • POST /api/settings/auto-reply                       │   │
│  │  • GET  /api/events      (SSE)                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                     │
│  ┌──────────────────────────▼──────────────────────────────┐   │
│  │  Services Layer                                         │   │
│  │  • Twilio Service    (Send SMS)                        │   │
│  │  • Claude Service    (Generate AI responses)           │   │
│  │  • AI Responder      (Orchestration)                   │   │
│  │  • SSE Manager       (Real-time updates)               │   │
│  └──────────────────────────┬──────────────────────────────┘   │
│                             │                                     │
│  ┌──────────────────────────▼──────────────────────────────┐   │
│  │  SQLite Database (database.db)                          │   │
│  │  • conversations    (Phone numbers, contacts)           │   │
│  │  • messages         (All SMS history)                   │   │
│  │  • system_prompts   (AI personalities)                  │   │
│  │  • settings         (Auto-reply, config)                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────┬────────────────────────────┬─────────────────────┘
               │                            │
               │ REST API                   │ SSE Stream
               │                            │
┌──────────────▼────────────────────────────▼─────────────────────┐
│              Frontend Dashboard (React + Vite)                   │
│                   http://localhost:5173                          │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  App.jsx (Main Container)                               │   │
│  │  ├── ConversationList    (Left Panel)                   │   │
│  │  ├── ConversationView    (Center - Messages)            │   │
│  │  ├── MessageInput        (Center - Send Box)            │   │
│  │  └── Right Panel                                        │   │
│  │      ├── SettingsPanel   (Auto-reply toggle)           │   │
│  │      └── PromptEditor    (Manage AI prompts)           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Hooks & Services                                        │   │
│  │  • useSSE()          (Real-time event listener)         │   │
│  │  • API Client        (Fetch conversations/messages)     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
               │
               │ API Calls
               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Anthropic Claude API                          │
│                  https://api.anthropic.com                       │
│                  (AI Response Generation)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Message Flow Diagrams

### 1. Incoming SMS (Auto-Reply Enabled)

```
User Phone                Twilio              Backend             Database        Claude API
    │                        │                    │                   │                │
    │  Send SMS "Hello"      │                    │                   │                │
    ├───────────────────────>│                    │                   │                │
    │                        │                    │                   │                │
    │                        │  POST /webhooks/sms│                   │                │
    │                        ├───────────────────>│                   │                │
    │                        │                    │                   │                │
    │                        │                    │ Save conversation │                │
    │                        │                    ├──────────────────>│                │
    │                        │                    │                   │                │
    │                        │                    │ Save message      │                │
    │                        │                    ├──────────────────>│                │
    │                        │                    │                   │                │
    │                        │                    │ Get prompt & history               │
    │                        │                    │<──────────────────┤                │
    │                        │                    │                   │                │
    │                        │                    │ Generate response │                │
    │                        │                    ├──────────────────────────────────>│
    │                        │                    │                   │                │
    │                        │                    │<──────────────────────────────────┤
    │                        │                    │ "Hi! How can I help you today?"   │
    │                        │                    │                   │                │
    │                        │                    │ Save AI message   │                │
    │                        │                    ├──────────────────>│                │
    │                        │                    │                   │                │
    │                        │  Send SMS          │                   │                │
    │                        │<───────────────────┤                   │                │
    │                        │                    │                   │                │
    │  Receive SMS Response  │                    │                   │                │
    │<───────────────────────┤                    │                   │                │
    │                        │                    │                   │                │
    │                        │                    │ Broadcast SSE     │                │
    │                        │                    ├─────────────────> Dashboard        │
    │                        │                    │                   │                │
```

### 2. Manual Message Send

```
Dashboard              Backend              Database            Twilio          User Phone
    │                     │                      │                 │                 │
    │  Click Send Message │                      │                 │                 │
    ├────────────────────>│                      │                 │                 │
    │                     │                      │                 │                 │
    │                     │ Get conversation     │                 │                 │
    │                     ├─────────────────────>│                 │                 │
    │                     │<─────────────────────┤                 │                 │
    │                     │                      │                 │                 │
    │                     │ Send SMS             │                 │                 │
    │                     ├─────────────────────────────────────────>                │
    │                     │                      │                 │                 │
    │                     │                      │                 │  Deliver SMS    │
    │                     │                      │                 ├────────────────>│
    │                     │                      │                 │                 │
    │                     │ Save message         │                 │                 │
    │                     ├─────────────────────>│                 │                 │
    │                     │                      │                 │                 │
    │                     │ Broadcast SSE        │                 │                 │
    │<────────────────────┤                      │                 │                 │
    │                     │                      │                 │                 │
    │  Update UI          │                      │                 │                 │
    │                     │                      │                 │                 │
```

### 3. Real-Time Dashboard Updates (SSE)

```
Backend                     Dashboard (Browser 1)      Dashboard (Browser 2)
    │                              │                           │
    │  New message event           │                           │
    │                              │                           │
    │  Broadcast to all clients    │                           │
    ├─────────────────────────────>│                           │
    ├──────────────────────────────────────────────────────────>│
    │                              │                           │
    │                              │ Update conversation list  │
    │                              │ Add message to chat       │
    │                              │                           │
    │                              │                   Update conversation list
    │                              │                   Add message to chat
    │                              │                           │
```

## Component Interaction

### Backend Services

```
┌─────────────────────────────────────────────────────────────────┐
│                      Backend Architecture                        │
│                                                                   │
│  ┌───────────────┐     ┌───────────────┐     ┌───────────────┐ │
│  │   Express     │     │    Routes     │     │   Database    │ │
│  │   Server      │────>│   Layer       │────>│   Layer       │ │
│  │               │     │               │     │   (SQLite)    │ │
│  └───────────────┘     └───────────────┘     └───────────────┘ │
│         │                      │                                 │
│         │              ┌───────▼────────┐                        │
│         │              │   Services     │                        │
│         │              │   • Twilio     │                        │
│         │              │   • Claude     │                        │
│         │              │   • Responder  │                        │
│         │              └────────────────┘                        │
│         │                                                         │
│         └──────────────> SSE Manager ───────> Connected Clients  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Frontend Components

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend Architecture                        │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                       App.jsx                            │    │
│  │                 (Main Container & State)                 │    │
│  └───┬─────────────────┬─────────────────┬─────────────────┘    │
│      │                 │                 │                       │
│  ┌───▼──────────┐  ┌──▼──────────┐  ┌──▼──────────────┐        │
│  │Conversation  │  │Conversation  │  │  Right Panel    │        │
│  │    List      │  │    View      │  │  • Settings     │        │
│  │              │  │  + Message   │  │  • Prompts      │        │
│  │              │  │    Input     │  │                 │        │
│  └──────────────┘  └──────────────┘  └─────────────────┘        │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                     Hooks Layer                          │    │
│  │  • useSSE()        - Real-time events                    │    │
│  │  • useConversations - Fetch/manage conversations         │    │
│  │  • useMessages     - Fetch/send messages                 │    │
│  └─────────────────────────────────────────────────────────┘    │
│                             │                                     │
│  ┌──────────────────────────▼──────────────────────────────┐    │
│  │                    API Client                            │    │
│  │  • fetchConversations()                                  │    │
│  │  • fetchMessages()                                       │    │
│  │  • sendMessage()                                         │    │
│  │  • fetchPrompts()                                        │    │
│  │  • toggleAutoReply()                                     │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Database Schema

```
┌────────────────────────────────────────────────────────────────┐
│                       conversations                             │
├────────────────┬──────────────┬────────────────────────────────┤
│ id             │ INTEGER      │ PRIMARY KEY                     │
│ phone_number   │ TEXT         │ UNIQUE, NOT NULL                │
│ contact_name   │ TEXT         │                                 │
│ created_at     │ DATETIME     │ DEFAULT CURRENT_TIMESTAMP       │
│ updated_at     │ DATETIME     │ DEFAULT CURRENT_TIMESTAMP       │
│ is_archived    │ BOOLEAN      │ DEFAULT 0                       │
└────────────────┴──────────────┴────────────────────────────────┘
                        │
                        │ 1:N
                        │
┌────────────────────────▼───────────────────────────────────────┐
│                         messages                                │
├────────────────┬──────────────┬────────────────────────────────┤
│ id             │ INTEGER      │ PRIMARY KEY                     │
│ conversation_id│ INTEGER      │ FOREIGN KEY → conversations.id  │
│ content        │ TEXT         │ NOT NULL                        │
│ direction      │ TEXT         │ 'inbound' or 'outbound'         │
│ is_ai_generated│ BOOLEAN      │ DEFAULT 0                       │
│ twilio_sid     │ TEXT         │                                 │
│ status         │ TEXT         │ DEFAULT 'sent'                  │
│ created_at     │ DATETIME     │ DEFAULT CURRENT_TIMESTAMP       │
└────────────────┴──────────────┴────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                      system_prompts                             │
├────────────────┬──────────────┬────────────────────────────────┤
│ id             │ INTEGER      │ PRIMARY KEY                     │
│ name           │ TEXT         │ NOT NULL                        │
│ prompt_text    │ TEXT         │ NOT NULL                        │
│ is_active      │ BOOLEAN      │ DEFAULT 0 (only one active)     │
│ created_at     │ DATETIME     │ DEFAULT CURRENT_TIMESTAMP       │
│ updated_at     │ DATETIME     │ DEFAULT CURRENT_TIMESTAMP       │
└────────────────┴──────────────┴────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                          settings                               │
├────────────────┬──────────────┬────────────────────────────────┤
│ key            │ TEXT         │ PRIMARY KEY                     │
│ value          │ TEXT         │ NOT NULL                        │
└────────────────┴──────────────┴────────────────────────────────┘
Examples:
  • auto_reply_enabled: 'true'/'false'
  • default_model: 'claude-sonnet-4.5-20250929'
```

## Technology Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Database**: SQLite3
- **SMS Provider**: Twilio SDK
- **AI Provider**: Anthropic SDK (Claude)
- **Real-time**: Server-Sent Events (SSE)

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **HTTP Client**: Fetch API
- **Real-time**: EventSource (SSE)
- **Styling**: Inline styles (can be upgraded to Tailwind/MUI)

### Development Tools
- **Local Tunnel**: ngrok
- **Process Manager**: nodemon

## Security Considerations

### Current Implementation (Development)
- Webhook signature validation commented out
- No authentication on dashboard
- CORS allows localhost:5173
- API keys in .env file

### Production Requirements
- Enable Twilio webhook signature validation
- Add user authentication (JWT/sessions)
- Rate limiting on API endpoints
- HTTPS required
- Environment variable validation
- Input sanitization
- SQL injection protection (parameterized queries ✓)
- XSS protection

## Scalability Notes

### Current Limitations
- SQLite (single file database)
- Single server instance
- No message queue
- No caching layer
- Local file system storage

### Production Upgrades Needed
- Switch to PostgreSQL or MySQL
- Add Redis for caching
- Implement message queue (Bull/BullMQ)
- Load balancer for multiple instances
- CDN for frontend assets
- Separate API and webhook servers
- Database connection pooling
- Horizontal scaling strategy

## Deployment Architecture (Future)

```
┌──────────────────────────────────────────────────────────────┐
│                         Internet                              │
└────────────┬─────────────────────────┬──────────────────────┘
             │                         │
             │                         │
┌────────────▼─────────┐   ┌──────────▼──────────┐
│   CDN (Frontend)     │   │  Load Balancer      │
│   Vercel/Netlify     │   │                     │
└──────────────────────┘   └──────────┬──────────┘
                                      │
                           ┌──────────┴──────────┐
                           │                     │
                  ┌────────▼────────┐  ┌────────▼────────┐
                  │  Backend Node 1  │  │  Backend Node 2  │
                  │  (API + Webhooks)│  │  (API + Webhooks)│
                  └────────┬────────┘  └────────┬────────┘
                           │                     │
                           └──────────┬──────────┘
                                      │
                           ┌──────────▼──────────┐
                           │  PostgreSQL DB      │
                           │  (Managed Service)   │
                           └─────────────────────┘
```

This architecture document provides a complete view of how all the pieces fit together!
