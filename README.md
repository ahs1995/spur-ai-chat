# Spur AI Chat Agent

AI-powered customer support chat widget for e-commerce. Built with Node.js, TypeScript, React, SQLite, and OpenAI.

## Local Setup

### Prerequisites

Node.js 20+
OpenAI API key

### Installation

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Configure environment
cd backend
cp .env.example .env
```

### Edit .env and add your OPENAI_API_KEY

```bash
# backend/.env:
OPENAI_API_KEY=sk-your-key-here
PORT=3001
```

### Run

```bash
# Terminal 1 - Backend (http://localhost:3001)
cd backend && npm run dev

# Terminal 2 - Frontend (http://localhost:5173)
cd frontend && npm run dev
```

**The database auto-initializes on first run at `backend/data/spur.db`.**

**Try asking:**

- "What's your return policy?"
- "Do you ship internationally?"
- "What are your support hours?"

## Backend Structure

src/
**routes/chat.ts** - API endpoints (POST /api/message, GET /api/:id/messages)
**services/llm.service.ts** - OpenAI integration
**db/init.ts** - SQLite database (conversations, messages)
**types/faqs.ts** - FAQ knowledge
**types/index.ts** - Shared interfaces
**index.ts** - Express API server entry point

**Layers: Routes → Services → Database**

### Key decisions:

- SQLite over Postgres for simplicity (fine for demo, would switch for production)
- better-sqlite3 for synchronous API (cleaner code than async)
- FAQ knowledge in DB (easy to update without code changes)
- Zod validation for type-safe input checking
- 10-message history limit sent to LLM (cost control)

### Frontend Structure

src/
**main.tsx** - React application entry point file
**app.tsx** - Main React UI layout component
**index.css** - Global CSS with Tailwind directives

src/types/
**index.css** - Shared interfaces

src/components/
**ChatWidget.tsx** - Session management, API calls
**MessageList.tsx** - Message display with auto-scroll
**ChatInput.tsx** - Input validation & submission

**_Session stored in localStorage for persistence_**

## LLM Integration

**Provider:** OpenAI
**Model:** gpt-4o-mini (fast, cost-effective for support tasks)
**Prompt Strategy:**
**typescriptSystem:** "You are a helpful support agent for E-Shop..."

- FAQ knowledge as JSON
- Last 10 messages for context
- User message

### Parameters:

**max_tokens:** 150 - Keep responses brief
**temperature:** 0.7 - Balanced creativity/consistency

### Error handling:

**Auth errors:** "Support temporarily unavailable, email us"
**Rate limits:** "Try again in a moment"
**Network errors:** "Refresh and try again"

## Trade-offs & Future Improvements

### Current Limitations

1. No caching - Every FAQ query hits OpenAI. Would add Redis to cache common questions.
2. SQLite concurrency - Fine for <50 users, but would migrate to Postgres for production.
3. No rate limiting - Users can spam requests. Would add express-rate-limit (20 msg/hour).
4. Client-side sessions - localStorage works but isn't cross-device. Would use server-side sessions with cookies for production.
5. No streaming - Responses appear all at once. Would implement SSE for token-by-token streaming.

### If I Had More Time

1. Redis caching for FAQ responses (~60% cost reduction)
2. Streaming responses with OpenAI streaming API
3. Switch to Postgres with migration script
4. Basic analytics dashboard

### 📦 Deployment

**Stack**: Render
**Production env vars:**
OPENAI_API_KEY=sk-prod-key
DATABASE_URL=postgres://... # If using Postgres
NODE_ENV=production
Update CORS in backend/src/index.ts to your frontend URL.

### 🌐 Live Demo

**Deployed App:** https://spur-ai-chat-ms21.onrender.com

**Note:** It may take 30 seconds for the first load (free tier cold start).
