# 🧬 Prompt Wars — The Algorithm Knows You Too Well

> **"We don't recommend what you watched. We recommend where your curiosity is heading."**

An AI-powered Reel recommendation agent that analyzes student short-form video behavior to infer deeper interests and recommend the **next logical curiosity step** — not just the next similar video.

---

## The Problem

Students already spend hours watching short-form content (Reels, Shorts, TikTok). Most recommendation algorithms reinforce surface-level loops: watched a Java meme → get more Java memes.

We don't want to stop that scrolling. We want to make it **smarter**.

---

## The Solution — Interest DNA

The system asks: *"What does this collection of behavior reveal about the student's deeper interests?"*

**The Java Trap:** A student who watches Java memes, software engineer lifestyle content, coding interview jokes, and laptop comparisons isn't necessarily interested in "Java" — they're interested in **Software Engineering / Technology** as a whole. The system correctly identifies the underlying interest, not the surface keyword.

---

## Core Concepts

### 🧬 Interest DNA
Infers from a student's reel history:
- **Primary Interest** — the dominant underlying topic
- **Secondary Interests** — supporting signals
- **Interest Scores** — weighted evidence per topic
- **Surface vs Underlying** — what they watched vs what they're actually curious about
- **Confidence** — High/Medium/Low based on signal consistency
- **Technical Level** — inferred difficulty preference

### 🐇 Next Rabbit Hole
Recommends the student's **next logical curiosity step**:
- Adjacent but new (novelty-scored)
- Educationally valuable (hype-penalized)
- Appropriate difficulty
- Never repeats already-consumed topics

### 🚫 Anti-Hype Engine
Deterministic scoring layer **penalizes**:
- "10 AI tools that will get you hired"
- "Become an AI engineer in 7 days"
- "Guaranteed $100K developer job"

**Rewards:**
- "How RAG systems actually retrieve information"
- "Why databases slow down under load"
- "How Docker isolates applications"

---

## Architecture

```
/
├── frontend/          # React + TypeScript + Vite + Tailwind CSS
├── backend/           # Node.js + TypeScript + Fastify
│   └── src/
│       ├── index.ts       # API server (health, reels, recommend, admin)
│       ├── aiProvider.ts  # NVIDIA NIM provider (GLM-5.2 + Llama fallback)
│       ├── schemas.ts     # Zod validation schemas
│       ├── scorer.ts      # Deterministic scoring engine
│       ├── dataStore.ts   # JSON data store
│       ├── cache.ts       # In-memory cache + demo fixtures
│       └── admin.html     # Password-protected admin page
├── data/
│   └── reels.json     # 12 fictional sample reels (signals + noise)
├── tests/
│   └── recommendation.test.ts  # 12 tests across 9 scenarios (A-I)
├── .env.example
├── .gitignore
└── README.md
```

### AI Architecture
- **AI is the reasoning engine** (semantic understanding, interest inference, candidate generation)
- **Code is the control layer** (schema validation, hype scoring, repetition penalty, difficulty fit, confidence aggregation)
- One batched AI call per recommendation (not one call per reel)
- Results cached for 10 minutes

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, TypeScript, Fastify |
| Validation | Zod |
| Testing | Vitest (12 tests, 9 scenarios) |
| AI | NVIDIA NIM |
| Primary Model | `z-ai/glm-5.2` |
| Fallback Model | `nvidia/llama-3.3-nemotron-super-49b-v1.5` |
| Data | Local JSON (no external DB required) |

---

## Setup

### 1. Environment
```bash
cp .env.example .env
# Edit .env and add your NVIDIA API key:
# NVIDIA_API_KEY=nvapi-your-key-here
# ADMIN_PASSWORD=your-admin-password
```

### 2. Install
```bash
npm install           # installs root deps (concurrently)
npm install --workspace=backend
npm install --workspace=frontend
```

### 3. Run
```bash
# Terminal 1 — Backend (port 3001)
cd backend && npx tsx src/index.ts

# Terminal 2 — Frontend (port 5173)
cd frontend && npx vite
```

### 4. Open
- **Dashboard**: http://localhost:5173
- **Admin Panel**: http://localhost:5173/admin (password: `promptwars2024`)

---

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Backend health + mode (live/demo) |
| `/api/reels` | GET | All 12 sample reels |
| `/api/interests` | GET | Valid interest categories |
| `/api/recommend` | POST | AI recommendation (`{scenario, reelIds}`) |
| `/api/admin/health` | GET | Protected diagnostics (Bearer token) |
| `/admin` | GET | Admin HTML page |

**POST /api/recommend body:**
```json
{ "scenario": "java-trap" }   // "full" | "java-trap" | "ai-hype" | "mixed"
{ "reelIds": ["r001","r002","r003","r008"] }  // custom selection
```

---

## Testing

```bash
cd backend && npx vitest run --reporter=verbose
```

**12 tests across 9 scenarios:**
- **A — Java Trap**: Java signals → Software Engineering (not Java)
- **B — Hype Detection**: Flags "get hired in 30 days" content
- **C — AI/ML Interest**: Python + ML + GPU → AI/ML
- **D — Entertainment**: Gaming + comedy → Low tech confidence
- **E — Repetition**: Don't recommend same topic as history
- **F — Mixed**: Tech + entertainment → Medium/Low confidence
- **G — Difficulty**: Beginner signals → Beginner recommendation
- **H — Output Contract**: All 8 required fields valid
- **I — Hype Scoring**: High-hype scores below technical content

---

## The Java Trap Demo

Select **☕ Java Trap** scenario on the dashboard to see:

**Observed signals:**
1. "POV: Your Java code finally compiles" — Java meme, SWE culture
2. "Day in the life of a software engineer at FAANG" — SWE lifestyle
3. "Coding interview be like..." — Developer ecosystem
4. "MacBook vs ThinkPad for developers" — Developer tooling

**AI infers:**
- Surface: Java, Memes, Interview humor, Laptop specs
- Underlying: **Software Engineering / Technology**

**Recommendation:** Adjacent concept like "Understanding Big O Notation" or "How REST APIs Handle Traffic" — not another Java meme.

---

## Fallback / Demo Mode

If the NVIDIA API is unavailable:
1. Tries fallback model (`nvidia/llama-3.3-nemotron-super-49b-v1.5`)
2. Returns cached result if available
3. Falls back to deterministic fixture (Java trap fixture demonstrates correct intelligence)

The UI clearly shows **LIVE AI / CACHED / DEMO MODE** at all times.

---

## Security

- API keys live **only on the server** (read from `.env`)
- API keys are **never returned** by any endpoint
- API keys are **never in frontend bundles**
- Admin page uses **server-side password verification**
- `.env` is in `.gitignore`

---

## Limitations

- No real Instagram/Reel API (fictional dataset by design — zero scraping)
- No persistent storage (in-memory cache, JSON data)
- No MongoDB in MVP (extension point exists via DataStore abstraction)
- No user accounts or auth
- AI response time varies with NVIDIA free endpoint (~5–30s)

---

*Built for Prompt Wars competition — demonstrating semantic interest inference over keyword matching.*
