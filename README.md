# 🏛️ AI Parliament

> **A multi-agent AI decision ecosystem where specialized AI agents debate complex questions from different perspectives and collaboratively produce a final verdict.**

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.19-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=flat&logo=mongodb&logoColor=white)

---

## 🎯 What is AI Parliament?

Traditional AI assistants usually provide a single answer from a single perspective.

**AI Parliament takes a different approach.**

When a user submits a complex decision or policy question, four specialized AI agents independently analyze it:

- 📈 **Economy** — Economic growth, jobs, markets and financial viability
- 🌿 **Environment** — Sustainability, emissions and ecological impact
- 👥 **Citizens** — Public welfare, accessibility and quality of life
- 💰 **Cost** — Budget, ROI and fiscal risk

The agents present their arguments and participate in a structured deliberation.

Finally, a **⚖️ Moderator Agent** evaluates the competing perspectives and synthesizes them into a balanced final verdict.

### Example

> **Should a city build a metro system or improve its existing bus network?**

Instead of receiving one generic AI response, AI Parliament examines the decision through economic, environmental, social and financial perspectives before reaching a conclusion.

---

## ✨ Features

- 🤖 **Multi-Agent AI Debate** — Four specialized AI agents independently analyze the same question
- ⚡ **Real-Time AI Streaming** — Watch arguments appear live using Server-Sent Events (SSE)
- ⚖️ **AI Moderator** — Synthesizes competing arguments into a final recommendation
- 🔄 **Cross-Examination** — Agents' perspectives are compared to identify agreements and conflicts
- 📊 **Influence Visualization** — Interactive D3 visualization showing relationships between agents
- 🎭 **Stance & Confidence Analysis** — Agents return structured positions with confidence scores
- 📜 **Debate History** — Persistent debate history stored in MongoDB
- 🔌 **Multi-Provider LLM Support** — Supports Groq, OpenRouter and Google Gemini
- 📱 **Responsive UI** — Designed for desktop and mobile
- ✨ **Dynamic Product Experience** — Scroll-based storytelling and interactive debate states
- 💾 **Persistent Storage** — All debates saved to MongoDB, survive server restarts

---

## 🧠 How It Works

```text
                         USER QUESTION
                              │
                              ▼
                    ┌───────────────────┐
                    │   AI PARLIAMENT   │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
        📈 Economy      🌿 Environment    👥 Citizens
              │               │               │
              └──────────┐    │    ┌──────────┘
                         ▼    ▼
                       💰 Cost
                          │
                          ▼
                 CROSS-EXAMINATION
                          │
                          ▼
                    ⚖️ MODERATOR
                          │
                          ▼
                    FINAL VERDICT
                          │
                          ▼
                    💾 MongoDB
```

### Debate Pipeline

**1. Question Submission**

The user submits a complex policy or decision-making question.

**2. Independent Analysis**

Each specialized agent evaluates the question from its own perspective.

**3. Cross-Examination**

The system identifies conflicts, agreements and possible compromises between the agents.

**4. Moderator Deliberation**

The Moderator reviews all perspectives and weighs their arguments.

**5. Final Verdict**

A synthesized recommendation is streamed back to the user.

**6. Persistent Storage**

The complete debate is saved to MongoDB for future reference.

---

## 🤖 The AI Parliament

| Agent | Perspective | Focus |
|------|-------------|-------|
| 📈 **Economy** | Economic | GDP, jobs, markets, investment and long-term growth |
| 🌿 **Environment** | Environmental | Sustainability, emissions, resources and ecological impact |
| 👥 **Citizens** | Social | Public welfare, accessibility, equity and quality of life |
| 💰 **Cost** | Financial | Budget, ROI, maintenance costs and fiscal risk |
| ⚖️ **Moderator** | Synthesis | Compares arguments and produces the final verdict |

Each agent produces a structured opinion containing:

- Stance — `For`, `Against` or `Neutral`
- Summary
- Supporting arguments
- Confidence score
- Influence information

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| **React 18** | Component-based user interface |
| **TypeScript** | Type-safe frontend development |
| **Vite** | Development server and build tool |
| **Tailwind CSS** | UI styling |
| **React Router** | Client-side routing |
| **Radix UI** | Accessible UI primitives |
| **Lucide React** | Icon system |
| **D3.js** | Agent influence visualization |
| **Axios** | HTTP requests |
| **Framer Motion** | Animations and transitions |

### Backend

| Technology | Purpose |
|------------|---------|
| **Node.js** | Backend runtime |
| **Express** | REST API and SSE server |
| **TypeScript** | Type-safe server development |
| **MongoDB** | Persistent debate storage |
| **Mongoose** | MongoDB ODM |
| **dotenv** | Environment configuration |
| **CORS** | Frontend/backend communication |

### AI Providers

The backend supports multiple LLM providers:

- **Groq** — Fast inference, free tier available
- **OpenRouter** — Access to multiple models
- **Google Gemini** — Google's AI models

The active provider can be changed through environment configuration without changing the frontend.

---

## 🏗️ Architecture

```text
┌──────────────────────────────────────────────┐
│                  FRONTEND                    │
│                                              │
│     React + TypeScript + Tailwind CSS        │
│                                              │
│   QuestionForm      Debate UI      History   │
│        │                 ▲                    │
└────────┼─────────────────┼────────────────────┘
         │ REST            │ SSE
         ▼                 │
┌──────────────────────────────────────────────┐
│                  BACKEND                     │
│                                              │
│            Express + TypeScript              │
│                                              │
│   REST API  ── Debate Engine ── SSE Stream   │
│                       │                      │
└───────────────────────┼──────────────────────┘
                        │
              ┌─────────┴─────────┐
              ▼                   ▼
    ┌──────────────────┐  ┌──────────────────┐
    │   LLM Provider   │  │     MongoDB      │
    │                  │  │                  │
    │ Groq             │  │ Debate storage   │
    │ Gemini           │  │ History          │
    │ OpenRouter       │  │                  │
    └──────────────────┘  └──────────────────┘
```

The frontend creates a debate through the REST API and then establishes an **SSE connection** to receive the debate in real time. All debate data is persisted in MongoDB.

---

## ⚡ Real-Time Streaming

AI Parliament uses **Server-Sent Events (SSE)** instead of waiting for the entire debate to finish.

The frontend receives events such as:

```text
agent_start
     ↓
agent_token
     ↓
agent_done
     ↓
cross_exam_start
     ↓
cross_exam_done
     ↓
moderator_start
     ↓
moderator_token
     ↓
verdict
     ↓
debate_complete
```

This allows the interface to show each AI agent reasoning and completing its analysis progressively.

---

## 🚀 Getting Started

### Prerequisites

Make sure you have:

- **Node.js 18+**
- **npm 9+**
- **MongoDB** running locally (default port 27017)
- An API key from at least one supported LLM provider

---

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ai-parliament.git
cd ai-parliament
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### 4. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Then configure your preferred provider and MongoDB connection.

### Full .env Example

```env
# Server
PORT=8000

# MongoDB
MONGO_URI=mongodb://localhost:27017/ai-parliament

# LLM Provider (openrouter, groq, gemini, mock)
ACTIVE_PROVIDER=openrouter

# OpenRouter
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_MODEL=nvidia/nemotron-3.5-content-safety:free

# Groq
GROQ_API_KEY=your_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Google Gemini
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

> Never commit your `.env` file or API keys to GitHub.

---

## ▶️ Running the Application

### 1. Start MongoDB

Make sure MongoDB is running locally:

```bash
# If using MongoDB Community Edition
mongod

# Or use MongoDB Compass to connect to mongodb://localhost:27017
```

### 2. Start the Backend

```bash
cd server
npm run dev
```

Backend output:

```text
📦 Connected to MongoDB: mongodb://localhost:27017/ai-parliament
🏛️  AI Parliament backend running on http://localhost:8000
📡 Active provider: OpenRouter (openrouter)
🔑 API key loaded: yes (sk-or-v1-...)
🤖 Model: nvidia/nemotron-3.5-content-safety:free
🤖 LLM enabled: true
```

### 3. Start the Frontend

Open another terminal:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Now open the frontend in your browser and create a debate.

> After changing `ACTIVE_PROVIDER`, an API key, or another backend environment variable, restart the backend server so the new configuration is loaded.

---

## 🧪 Mock Mode

You can also explore the application without using an API key.

```env
ACTIVE_PROVIDER=mock
```

Mock mode uses predefined responses for supported example questions. No API key or MongoDB required.

---

## 🔄 Switching LLM Providers

To switch providers, update your `.env` file and restart the backend:

### Switch to Groq

```env
ACTIVE_PROVIDER=groq
GROQ_API_KEY=your_groq_key_here
```

### Switch to OpenRouter

```env
ACTIVE_PROVIDER=openrouter
OPENROUTER_API_KEY=your_openrouter_key_here
```

### Switch to Gemini

```env
ACTIVE_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_key_here
```

---

## 📡 API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/debate` | Create a new debate |
| `GET` | `/api/debate/:id` | Retrieve debate information |
| `GET` | `/api/debate/:id/stream` | Stream the debate using SSE |
| `GET` | `/api/debate/history` | Retrieve previous debates |

### Create Debate

```http
POST /api/debate
```

Request:

```json
{
  "question": "Should a city build a metro or improve its bus network?"
}
```

Response:

```json
{
  "debate_id": "64f1a2b3c4d5e6f7a8b9c0d1"
}
```

---

## 📁 Project Structure

```text
TechFusion/
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── debate-chat.tsx      # Tab 2: Question input
│   │   │   ├── debate-live.tsx      # Tab 3: Live debate view
│   │   │   ├── robot-hero.tsx       # Tab 1: 3D landing page
│   │   │   ├── bento-grid.tsx       # Parliament perspectives grid
│   │   │   ├── button.tsx           # shadcn Button
│   │   │   └── ...
│   │   ├── AgentCard.tsx
│   │   ├── DebateGraph.tsx
│   │   ├── DebateStatusBar.tsx
│   │   ├── QuestionForm.tsx
│   │   └── VerdictCard.tsx
│   │
│   ├── hooks/
│   │   ├── useDebateHistory.ts
│   │   ├── useDebateStream.ts
│   │   └── useMockDebateStream.ts
│   │
│   ├── pages/
│   │   ├── Home.tsx                 # 3-tab SPA (Hero → Form → Live)
│   │   ├── Debate.tsx               # Route-based debate view
│   │   └── History.tsx              # Debate archives
│   │
│   ├── types/
│   ├── lib/
│   ├── App.tsx
│   └── main.tsx
│
├── server/
│   ├── index.ts                     # Express + MongoDB + LLM integration
│   └── package.json
│
├── .env.example
├── .env
├── package.json
├── tailwind.config.ts
└── vite.config.ts
```

---

## 🔒 Security & Current Limitations

- API keys are stored in environment variables (`.env`)
- `.env` is listed in `.gitignore` — never commit it
- MongoDB stores all debate data locally
- Authentication is not currently implemented
- Production deployments should configure CORS appropriately
- Production deployments should add API rate limiting
- Production deployments should use a managed MongoDB instance (e.g., MongoDB Atlas)

---

## 🗺️ Future Improvements

Potential improvements include:

- User authentication and user-specific debate history
- Saved/shareable debates via unique URLs
- Additional specialized AI agents
- Parallel agent execution for faster debates
- Improved agent-to-agent interaction
- Exportable debate reports (PDF, markdown)
- Production-level rate limiting and abuse prevention
- More advanced debate analytics and insights
- MongoDB Atlas for cloud-hosted persistent storage

---

## 📸 Screenshots

> Add screenshots or a short GIF of the finished AI Parliament interface here.

Recommended screenshots:

1. Landing page with 3D robot
2. Question input form
3. Live multi-agent debate streaming
4. Moderator verdict
5. Debate history with MongoDB persistence

---

## 📄 License

This project is licensed under the **MIT License**.

---

<p align="center">
  <strong>🏛️ AI Parliament</strong><br>
  One question. Multiple perspectives. Better decisions.
</p>
