# 🚀 Agentic AI Ride Booking App

> **AI-powered ride comparison & booking across Uber, Ola, and Rapido** — built with Claude AI, FastAPI, React, and React Native.

![Tech Stack](https://img.shields.io/badge/AI-Claude_3.5_Sonnet-blueviolet?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/Frontend-React_+_Vite-61DAFB?style=for-the-badge&logo=react)
![React Native](https://img.shields.io/badge/Mobile-Expo-000020?style=for-the-badge&logo=expo)

---

## ✨ What It Does

This app uses an **AI Agent (RideBot)** to compare real-time prices across three major Indian ride-hailing platforms and automatically book the best ride for you.

### Core Features
- 🤖 **RideBot AI** — Conversational AI agent powered by Claude 3.5 Sonnet with tool use
- ⚡ **Real-time Price Comparison** — Fetches estimates from Uber, Ola & Rapido simultaneously
- 📊 **Smart Ranking** — Sorts by cheapest, fastest, or most comfortable
- 🎯 **One-Tap Booking** — Book directly from the comparison screen
- 📍 **Live Tracking** — WebSocket-based real-time ride tracking with map visualization
- 📱 **Cross-Platform** — Web (React + Vite) and Mobile (Expo React Native)
- 💰 **Savings Calculator** — Shows how much you save vs. the most expensive option

---

## 📸 Screenshots

### 🏠 Home Page
![Home Page](docs/screenshots/home.png)

### 📊 Price Comparison
![Price Comparison](docs/screenshots/compare.png)

### 📍 Live Ride Tracking
![Live Tracking](docs/screenshots/tracking.png)

### 🤖 RideBot AI Chat
![AI Chat](docs/screenshots/ai_chat.png)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │   Home   │  │ Compare  │  │ Tracking │  │ AI Chat │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       └──────────────┴──────────────┴─────────────┘     │
│                         │ REST + WebSocket               │
├─────────────────────────┼───────────────────────────────┤
│                    Backend (FastAPI)                      │
│  ┌──────────────────────┴───────────────────────────┐   │
│  │              AI Agent (Claude 3.5 Sonnet)         │   │
│  │     ┌────────────┬────────────┬────────────┐      │   │
│  │     │ Uber Tool  │ Ola Tool   │ Rapido Tool│      │   │
│  │     └────────────┴────────────┴────────────┘      │   │
│  └───────────────────────────────────────────────────┘   │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Uber   │  │   Ola   │  │  Rapido  │  │ WebSocket│  │
│  │ Service │  │ Service │  │  Service │  │  Server  │  │
│  └─────────┘  └─────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
├── apps/
│   ├── web/                 # React + Vite + TailwindCSS
│   │   ├── src/
│   │   │   ├── components/  # Navbar, PriceCompare, AIAgentChat, etc.
│   │   │   ├── pages/       # Home, Compare, Tracking, History, Settings
│   │   │   ├── lib/         # API client, utilities
│   │   │   └── types/       # TypeScript interfaces
│   │   └── vite.config.ts
│   │
│   └── mobile/              # Expo React Native
│       └── src/
│           └── screens/     # HomeScreen, CompareScreen, TrackingScreen
│
├── backend/
│   ├── agent/               # Claude AI agent with tool definitions
│   │   └── claude_agent.py  # Agentic loop with parallel tool execution
│   ├── api/
│   │   └── routes.py        # FastAPI REST endpoints
│   ├── services/            # Platform integrations (mock + real API ready)
│   │   ├── base.py          # Abstract base class & data models
│   │   ├── uber_service.py
│   │   ├── ola_service.py
│   │   └── rapido_service.py
│   ├── websocket/
│   │   └── tracking.py      # Real-time ride tracking via WebSocket
│   └── main.py              # FastAPI app entry point
│
├── packages/
│   └── shared/              # Shared types & utilities
│
├── pnpm-workspace.yaml
└── package.json
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **AI Agent** | Anthropic Claude 3.5 Sonnet (tool use) |
| **Backend** | Python FastAPI, Uvicorn |
| **Web Frontend** | React 19, Vite 5, TailwindCSS 4 |
| **Mobile** | React Native (Expo) |
| **Real-time** | FastAPI WebSocket |
| **Styling** | TailwindCSS + Glassmorphism design system |
| **Animation** | Framer Motion |
| **Package Manager** | pnpm (monorepo workspaces) |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **pnpm** (`npm install -g pnpm`)

### 1. Clone the repo
```bash
git clone https://github.com/Janvris/Agentic-AI-for-OLA-Uber-Rapido.git
cd Agentic-AI-for-OLA-Uber-Rapido
```

### 2. Install dependencies
```bash
# Frontend (web + mobile + shared)
pnpm install

# Backend
cd backend
python -m venv venv
.\venv\Scripts\activate    # Windows
pip install -r requirements.txt
```

### 3. Configure environment
```bash
# Copy the example .env
cp backend/.env.example backend/.env

# Add your API keys (optional — app works without them using mock data)
# ANTHROPIC_API_KEY=your_key_here
```

### 4. Start the servers
```bash
# Terminal 1 — Backend
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload

# Terminal 2 — Web frontend
cd apps/web
npx vite

# Terminal 3 — Mobile (optional)
cd apps/mobile
npx expo start
```

### 5. Open the app
- **Web:** http://localhost:5173
- **Mobile:** Scan QR code with Expo Go app

---

## 🤖 AI Agent (RideBot)

RideBot is a conversational AI agent that uses **Claude's tool-use** capability to:

1. **Fetch prices** from all 3 platforms in parallel
2. **Compare and rank** by your preference (cheapest/fastest/comfort)
3. **Explain its reasoning** with specific prices and ETAs
4. **Book rides** after confirmation
5. **Track and cancel** active rides

### Example Conversation
```
You: Book me the cheapest ride from Koramangala to Indiranagar

RideBot: I've checked prices across all three platforms for you!
    🟡 Rapido Bike — ₹45–52 | ETA: 3 min ⚡ CHEAPEST
    🟢 Ola Auto — ₹68–78 | ETA: 4 min
    ⚫ Uber Go — ₹120–144 | ETA: 6 min
    
    My recommendation: Rapido Bike saves you ₹75 vs Uber Go — 62% cheaper!
    Want me to book the Rapido Bike?

You: Yes, book it

RideBot: ✅ Booking confirmed!
    Booking ID: RPD-A7F3B2E1
    Driver: Ravi Kumar ⭐ 4.6
    ETA: 3 minutes
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/agent/chat` | Chat with RideBot AI |
| `POST` | `/api/rides/estimate` | Get price estimates from all platforms |
| `POST` | `/api/rides/book` | Book a ride |
| `POST` | `/api/rides/{id}/cancel` | Cancel a ride |
| `GET` | `/api/rides/history` | Get ride history |
| `GET` | `/api/rides/{id}` | Get ride details |
| `GET` | `/api/user/preferences` | Get user preferences |
| `POST` | `/api/user/preferences` | Save user preferences |
| `WS` | `/ws/{ride_id}` | Real-time ride tracking |

---

## 📝 Notes

- **Mock Data Mode:** The app works fully without any API keys using intelligent mock data that calculates realistic prices based on distance (Haversine formula), simulated surge pricing, and platform-specific rate cards.
- **Production Ready:** The service layer is architected with abstract base classes. When you obtain enterprise API keys from Uber/Ola/Rapido, simply add them to `.env` and the app automatically switches from mock to real data.
- **AI Agent:** Works with Anthropic API key. Without it, RideBot uses a smart rule-based mock that simulates the full conversational experience.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ using Claude AI, FastAPI, React & Expo
</p>
