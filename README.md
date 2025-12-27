# AI Support Agent 🤖💬

A mini AI support agent for live chat, built with Python (FastAPI) backend and Next.js frontend. Powered by Google's Gemini 2.0 Flash with Redis caching.

## Features

- **Real-time Chat** - Instant AI-powered responses
- **Conversation History** - Persisted in SQLite, cached in Redis
- **FAQ Knowledge** - Pre-configured with store policies
- **Beautiful UI** - Notion-inspired design
- **Error Handling** - Graceful fallbacks for API failures
- **Input Validation** - Empty message rejection, 5000 char limit

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Python + FastAPI |
| Database | SQLite |
| Cache | Redis |
| LLM | Gemini 2.0 Flash (google-genai) |
| Frontend | Next.js + TypeScript |
| Styling | Vanilla CSS |

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Redis (For Caching)
- Gemini API Key ([Get one here](https://aistudio.google.com/))

### Backend Setup

```bash
cd backend

cp .env.example .env

python app.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chat/message` | Send a message, receive AI reply |
| GET | `/chat/history/{session_id}` | Get conversation history |
| GET | `/chat/health` | Health check |

## Project Structure

```
support-agent/
├── backend/
│   ├── main.py
│   ├── routes.py
│   ├── database.py
│   ├── cache.py
│   ├── models.py
│   ├── llm_service.py
│   ├── faq.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   └── package.json
└── README.md
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| GEMINI_API_KEY | Google AI Studio API key | Required |
| REDIS_URL | Redis connection URL | redis://localhost:6379/0 |

## Store Knowledge

The AI agent is configured with knowledge about Gamestop Store:

- Shipping: Free over $50, 3-5 business days
- Returns: 30-day return window, full refund
- Support Hours: Mon-Fri 9AM-6PM EST
- Warranty: 1 year manufacturer warranty

## License

MIT
