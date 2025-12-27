# GameStop Support Agent 🎮

A mini AI support agent for live chat, built with Python FastAPI backend and Next.js frontend. Powered by Google's Gemini 2.0 Flash with Redis caching for conversation memory.

![Demo](https://img.shields.io/badge/Demo-Live-green) ![Python](https://img.shields.io/badge/Python-3.11+-blue) ![Next.js](https://img.shields.io/badge/Next.js-15-black)

---

## 📋 Table of Contents

- [Features](#features)
- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Architecture Overview](#-architecture-overview)
- [LLM Integration](#-llm-integration)
- [Trade-offs & Future Improvements](#-trade-offs--future-improvements)

---

## Features

- **Real-time AI Chat** - Instant responses powered by Gemini 2.0 Flash
- **Conversation Memory** - Full history persisted in SQLite, cached in Redis
- **Session Persistence** - Continue conversations after page refresh
- **Knowledge Base** - Pre-configured with GameStop store policies
- **Modern UI** - Notion-inspired design with animations
- **Input Validation** - 5000 char limit, empty message rejection

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Redis (optional, for caching)
- [Gemini API Key](https://aistudio.google.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/ayam04/support-agent.git
cd support-agent
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the server
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 🔐 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Required - Get from https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here

# Optional - Redis for caching (defaults to localhost)
REDIS_URL=redis://localhost:6379/0
```

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `GEMINI_API_KEY` | ✅ Yes | Google AI Studio API key | - |
| `REDIS_URL` | ❌ No | Redis connection URL | `redis://localhost:6379/0` |

---

## 🗄️ Database Setup

### SQLite (Auto-initialized)

The app uses SQLite for persistence. **No manual setup required** - the database is automatically created on first run.

**Schema:**

```sql
-- Conversations table
CREATE TABLE conversations (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table
CREATE TABLE messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    sender TEXT NOT NULL CHECK(sender IN ('user', 'ai')),
    text TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

**Database file location:** `backend/chat.db`

### Redis (Optional)

Redis is used for caching conversation history to reduce database reads.

```bash
# Install Redis (Ubuntu/Debian)
sudo apt install redis-server

# Install Redis (macOS)
brew install redis

# Start Redis
redis-server
```

If Redis is not available, the app gracefully falls back to SQLite-only mode.

---

## 🏗️ Architecture Overview

### Backend Structure

```
backend/
├── app.py           # FastAPI entry point, CORS, lifespan
├── routes.py        # API endpoints (/chat/message, /chat/history)
├── database.py      # SQLite operations (CRUD)
├── cache.py         # Redis caching layer
├── llm_service.py   # Gemini API integration
├── models.py        # Pydantic request/response models
├── faq.py           # Store knowledge base & system prompt
└── requirements.txt
```

### Layered Architecture

```
┌─────────────────────────────────────┐
│           API Layer (routes.py)     │  ← HTTP endpoints
├─────────────────────────────────────┤
│       Business Logic Layer          │  ← Message processing
├──────────────┬──────────────────────┤
│ Cache Layer  │   LLM Service Layer  │  ← Redis / Gemini
│ (cache.py)   │   (llm_service.py)   │
├──────────────┴──────────────────────┤
│      Data Layer (database.py)       │  ← SQLite persistence
└─────────────────────────────────────┘
```

### Key Design Decisions

1. **Cache-First Pattern**: History is fetched from Redis first, falling back to SQLite. New messages are appended to both cache and DB.

2. **Session UUIDs**: Generated client-side and stored in `localStorage`. Enables conversation persistence without authentication.

3. **Embedded Knowledge Base**: FAQ content is hardcoded in `faq.py` and injected into the LLM's system prompt. Simple but effective for static content.

4. **Graceful Degradation**: If Redis fails, caching is disabled silently. If LLM fails, user-friendly error messages are returned.

### Frontend Structure

```
frontend/src/
├── app/
│   ├── page.tsx        # Main page with state management
│   ├── layout.tsx      # HTML layout, metadata
│   └── globals.css     # Notion-inspired design system
├── components/
│   ├── ChatWidget.tsx  # Chat interface
│   ├── FAQPanel.tsx    # Knowledge base sidebar
│   ├── MessageBubble.tsx
│   └── TypingIndicator.tsx
└── lib/
    └── api.ts          # Backend API client
```

---

## 🤖 LLM Integration

### Provider

**Google Gemini 2.0 Flash** via the `google-genai` Python SDK (v1.39.1)

### Why Gemini?

- Fast inference (~1-2s responses)
- Generous free tier
- Native conversation history support
- Easy-to-use Python SDK

### Prompting Strategy

The LLM is prompted with:

1. **System Prompt** - Defines the agent's persona (friendly, professional, helpful)
2. **Knowledge Base** - Full store FAQ injected as context
3. **Conversation History** - All previous messages for context continuity
4. **Current Message** - User's latest question

**System prompt structure:**
```
You are a helpful customer support agent for GameStop.

Your role is to:
- Answer questions clearly and concisely
- Be polite, professional, and empathetic
- Provide accurate information based on store policies

Store Knowledge:
[FAQ content here]

Guidelines:
- Keep responses brief (2-4 sentences)
- Never make up information
- Redirect to support for order-specific questions
```

### Configuration

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Model | `gemini-2.0-flash-exp` | Latest, fastest model |
| Temperature | `0.7` | Balanced creativity/accuracy |
| Max Tokens | `250` | Keeps responses concise |

---

## ⚖️ Trade-offs & Future Improvements

### Current Trade-offs

| Decision | Trade-off |
|----------|-----------|
| SQLite | Simple setup, but not horizontally scalable |
| Hardcoded FAQ | Easy to modify, but requires code changes |
| No auth | Simple UX, but no user-specific features |
| Client-side session | Works offline, but sessions are device-bound |

### If I Had More Time...

1. **Vector Search for FAQ** - Use embeddings to find relevant FAQ sections instead of injecting everything

2. **Streaming Responses** - Implement SSE for real-time token streaming

3. **Admin Dashboard** - UI for managing FAQ content without code changes

4. **Multi-tenant Support** - Allow different stores with their own knowledge bases

5. **Analytics** - Track common questions, response quality, user satisfaction

6. **Rate Limiting** - Protect against abuse with per-session limits

7. **Conversation Summarization** - Compress long histories to fit context window

8. **WebSocket Support** - Replace polling with real-time bidirectional communication

---

## 📦 Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Python 3.11 + FastAPI |
| Database | SQLite |
| Cache | Redis |
| LLM | Gemini 2.0 Flash |
| Frontend | Next.js 15 + TypeScript |
| Styling | Vanilla CSS (Notion-inspired) |

---

## 📄 License

MIT
