# 🏛️ AI Parliament

> **A multi-agent AI decision platform where specialized AI agents debate complex questions from different perspectives and produce a synthesized final verdict.**

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.162-009688?style=flat&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=flat&logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=flat&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat&logo=docker&logoColor=white)

---

## 🎯 What is AI Parliament?

Traditional AI gives one answer from one perspective. **AI Parliament** assembles four specialized agents that independently analyze your question, debate each other, and synthesize a balanced verdict — all streamed live to your browser.

Submit a question like:

> *"Should a city build a metro system or expand its bus network?"*

Four agents argue from their domain. A moderator weighs the arguments. You get a structured decision — not a single opinion.

---

## ✨ Features

| Feature | Detail |
|---|---|
| 🤖 Multi-Agent Debate | 4 specialized agents + 1 moderator analyze every question |
| ⚡ Live Streaming | Arguments stream token-by-token via Server-Sent Events (SSE) |
| 🔑 User-Provided API Keys | Each user brings their own LLM key — encrypted at rest with Fernet |
| 🔌 Multi-Provider LLM | Groq, OpenRouter, Google Gemini, or Mock mode (no key needed) |
| 🔐 Authentication | JWT-based signup/login with bcrypt password hashing |
| 📊 Debate Graph | SVG influence graph showing how agents affect each other |
| 📜 Debate History | Full history persisted in MongoDB per user |
| 🐳 Docker Ready | One command spins up frontend + backend + MongoDB |
| 📱 Responsive UI | Professional dark theme, works on desktop and mobile |

---

## 🤖 The Agents

| Agent | Perspective | Focus |
|---|---|---|
| 📈 **Economy** | Economic | GDP, jobs, markets, long-term growth |
| 🌿 **Environment** | Environmental | Sustainability, emissions, ecological impact |
| 👥 **Citizens** | Social | Public welfare, accessibility, quality of life |
| 💰 **Cost** | Financial | Budget, ROI, fiscal risk |
| ⚖️ **Moderator** | Synthesis | Weighs all perspectives, produces the final verdict |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + TypeScript | UI |
| Vite 5 | Build tool and dev server |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| React Router 6 | Client-side routing |
| Radix UI | Accessible primitives |
| Lucide React | Icons |
| Axios | HTTP client |

### Backend
| Technology | Purpose |
|---|---|
| **Python 3.13** | Runtime |
| **FastAPI** | REST API + SSE streaming |
| **uvicorn** | ASGI server |
| **Motor** | Async MongoDB driver |
| **PyJWT + bcrypt** | Authentication |
| **cryptography (Fernet)** | Encrypting user API keys at rest |
| **httpx** | Async LLM API calls |
| **python-dotenv** | Environment configuration |

### Infrastructure
| Technology | Purpose |
|---|---|
| MongoDB 7 | Persistent storage |
| Docker + Docker Compose | Containerization |
| nginx | Static file serving + API proxy |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│              BROWSER (localhost:3000)            │
│                                                  │
│    React + TypeScript + Tailwind                 │
│    Home → Debate Form → Live Debate → History    │
└──────────────┬──────────────────────────────────┘
               │  REST + SSE  (via nginx proxy)
               ▼
┌─────────────────────────────────────────────────┐
│           nginx (port 80 inside Docker)          │
│   /          → serves dist/ (static files)       │
│   /api/*     → proxy to backend:8000             │
└──────────────┬──────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────┐
│          FastAPI Backend (port 8000)             │
│                                                  │
│   /api/auth/*          JWT authentication        │
│   /api/user/llm-settings  API key management     │
│   /api/debate/*        Debate engine + SSE       │
└──────────┬──────────────────────┬───────────────┘
           │                      │
           ▼                      ▼
  ┌─────────────────┐   ┌──────────────────────┐
  │    MongoDB 7    │   │    LLM Provider       │
  │  (port 27017)   │   │  Groq / OpenRouter /  │
  │  Debates, Users │   │  Gemini / Mock        │
  └─────────────────┘   └──────────────────────┘
```

---

## 🚀 Quick Start (Docker — Recommended)

The fastest way to run the full stack. Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

### 1. Clone

```bash
git clone https://github.com/yourusername/ai-parliament.git
cd ai-parliament
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set:

```env
JWT_SECRET=your-random-secret-here        # any long random string
APP_ENCRYPTION_KEY=your-fernet-key-here   # see below
```

Generate the Fernet key:

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

### 3. Run

```bash
docker compose up --build
```

Open **http://localhost:3000** — sign up, add your LLM API key in Settings, and start debating.

> **Second run onwards:** `docker compose up` (no `--build`) — uses cached layers, starts in seconds.

---

## 💻 Local Development (without Docker)

### Prerequisites

- Python 3.13+
- Node.js 20+
- MongoDB running locally on port 27017

### 1. Clone and configure

```bash
git clone https://github.com/yourusername/ai-parliament.git
cd ai-parliament
cp .env.example .env
# edit .env — set JWT_SECRET and APP_ENCRYPTION_KEY
```

### 2. Backend — Python virtual environment

```bash
# Create venv
python -m venv venv

# Activate (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Activate (macOS / Linux)
source venv/bin/activate

# Install dependencies
pip install -r server/requirements.txt
```

### 3. Run the backend

```bash
cd server
uvicorn main:app --reload --port 8000
```

You should see:
```
[DB] Connected to MongoDB: mongodb://localhost:27017/ai-parliament
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 4. Frontend (new terminal)

```bash
npm install
npm run dev
```

Open **http://localhost:5173**

The Vite dev server proxies all `/api` requests to `http://localhost:8000` automatically.

---

## 🔑 LLM API Keys

API keys are **not stored in `.env`**. Each user provides their own key through the app UI after signing up.

Supported providers:

| Provider | Free Tier | Get Key |
|---|---|---|
| **Groq** | Yes | https://console.groq.com/keys |
| **OpenRouter** | Yes | https://openrouter.ai/keys |
| **Google Gemini** | Yes | https://aistudio.google.com/apikey |
| **Mock Mode** | No key needed | Built-in pre-scripted responses |

Keys are encrypted with Fernet symmetric encryption before being stored in MongoDB. They are never exposed in API responses.

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Create account |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/auth/logout` | Logout |
| `GET` | `/api/auth/me` | Current user |

### LLM Settings
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/user/llm-settings` | Get current provider/model |
| `POST` | `/api/user/llm-settings` | Save API key + provider |
| `DELETE` | `/api/user/llm-settings` | Remove API key |

### Debates
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/debate` | Create a new debate |
| `GET` | `/api/debate/history` | List past debates |
| `GET` | `/api/debate/{id}` | Get debate details |
| `GET` | `/api/debate/{id}/stream` | SSE stream of live debate |

### Health
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server + DB status |

---

## ⚡ SSE Streaming Events

The debate streams token-by-token. Event types:

```
agent_start       → an agent begins analyzing
agent_token       → one token of the agent's response
agent_done        → agent finished, full opinion attached
cross_exam_start  → cross-examination phase begins
cross_exam_done   → cross-examination complete
moderator_start   → moderator begins synthesizing
moderator_token   → one token of the verdict
verdict           → full verdict text
debate_complete   → debate finished
error             → something went wrong (rate_limited / invalid_key / general)
```

---

## 📁 Project Structure

```
TechFusion/
├── src/                          # React frontend
│   ├── components/
│   │   ├── ui/
│   │   │   ├── debate-chat.tsx   # Question input view
│   │   │   ├── debate-live.tsx   # Live streaming debate view
│   │   │   ├── robot-hero.tsx    # Landing page hero
│   │   │   ├── modern-login-signup.tsx
│   │   │   └── ...
│   │   ├── AgentCard.tsx
│   │   ├── DebateGraph.tsx
│   │   ├── SettingsDrawer.tsx    # Slide-in API key settings
│   │   └── ...
│   ├── contexts/
│   │   └── AuthContext.tsx       # Auth + LLM settings state
│   ├── hooks/
│   │   ├── useDebateStream.ts    # SSE hook
│   │   └── useMockDebateStream.ts
│   ├── pages/
│   │   ├── Home.tsx              # Main SPA (hero → form → live)
│   │   ├── History.tsx
│   │   ├── Settings.tsx
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   └── types/debate.ts
│
├── server/                       # FastAPI backend
│   ├── main.py                   # App entry point, CORS, exception handlers
│   ├── config.py                 # Env vars, provider configs
│   ├── database.py               # Motor MongoDB connection
│   ├── requirements.txt          # Pinned Python dependencies
│   ├── Dockerfile
│   ├── routes/
│   │   ├── auth.py               # /api/auth/*
│   │   ├── debate.py             # /api/debate/*
│   │   └── settings.py           # /api/user/llm-settings
│   ├── services/
│   │   ├── llm.py                # LLM provider calls, rate-limit handling
│   │   ├── debate_engine.py      # Debate orchestration + SSE generator
│   │   └── encryption.py        # Fernet encrypt/decrypt
│   ├── models/
│   │   ├── user.py
│   │   └── debate.py
│   └── middleware/
│       └── auth.py               # JWT cookie middleware
│
├── venv/                         # Python virtual environment (not committed)
├── Dockerfile                    # Frontend multi-stage build
├── nginx.conf                    # nginx static + proxy config
├── docker-compose.yml            # Orchestrates all 3 services
├── .env                          # Secrets (not committed)
├── .env.example                  # Template — copy to .env
├── package.json
├── tailwind.config.ts
├── vite.config.ts
└── tsconfig.json
```

---

## 🔒 Security Notes

- Passwords hashed with **bcrypt**
- Sessions via **HTTP-only JWT cookies**
- User API keys encrypted with **Fernet** before MongoDB storage
- Keys never returned in API responses
- `.env` is in `.gitignore` — never commit it
- MongoDB has no external port exposed in Docker (internal network only)

---

## 🗺️ Roadmap

- [ ] Shareable debate URLs
- [ ] Parallel agent execution (faster debates)
- [ ] Export debates as PDF / Markdown
- [ ] Additional agent perspectives (Legal, Healthcare)
- [ ] MongoDB Atlas support for cloud deployments
- [ ] Rate limiting per user

---

## 📄 License

MIT License

---

<p align="center">
  <strong>🏛️ AI Parliament</strong><br>
  One question. Multiple perspectives. Better decisions.
</p>
