# Krikbuzz Live — Real-Time Cricket Match Centre with AI

A full-stack, real-time cricket match centre featuring an automatic ball-by-ball simulator, WebSocket live streaming with missed-ball replay, over-by-over predictions, live leaderboard, moderated fan chat, and Gemini AI-powered commentary and match Q&A.

---

## 1. Project Overview

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Framer Motion, React Router 7
- **Backend:** Node.js, Express.js, Mongoose (MongoDB), native WebSocket (`ws`), JWT + bcrypt
- **AI:** Google Gemini API (`gemini-1.5-flash`) with deterministic fallbacks when `GEMINI_API_KEY` is omitted
- **Testing:** Jest + Supertest + `ws` integration tests

---

## 2. Setup Instructions

### Option A: Cloud Deployment (Replit — No Local Installation Required)
1. Import this repository into **Replit**.
2. Add your secrets in **Tools → Secrets** (`MONGODB_URI`, `JWT_SECRET`, and optional `GEMINI_API_KEY`).
3. Click **Run** — `.replit` automatically runs `npm run install:all && npm run build:all && npm test && npm start`.

### Option B: Local Development
```powershell
# 1. Install root (frontend) and server (backend) dependencies
npm run install:all

# 2. Configure environment files
copy .env.example .env
copy server\.env.example server\.env
# Edit server\.env with your MONGODB_URI and JWT_SECRET

# 3. Seed the initial admin account (idempotent)
npm --prefix server run seed:admin

# 4. Start backend (with automatic demo simulator) and frontend
npm --prefix server run dev
npm run dev
```

---

## 3. Environment Variables (`.env.example`)

### Backend (`server/.env.example`)
| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default `5000`) |
| `MONGODB_URI` | **Yes** | MongoDB / MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | Secret key for signing JWTs |
| `GEMINI_API_KEY` | Optional | Google Gemini API key (deterministic fallbacks run if omitted) |
| `SIMULATOR_INTERVAL_MS` | No | Ball generation interval in ms (default `3000`) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional | Seeded admin credentials |

### Frontend (`.env.example`)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Backend REST base URL (defaults to `/api` in production, `http://localhost:5000/api` in dev) |
| `VITE_WS_URL` | No | Backend WebSocket URL (defaults to `wss://<host>/ws` in production, `ws://localhost:5000/ws` in dev) |

---

## 4. Test Login Instructions

- **Fan Account:** Register any new account on `/signup` (or `POST /api/auth/signup`). Public signup always assigns `role: "fan"`.
- **Admin Account:** Seeded automatically on server boot using `ADMIN_EMAIL` and `ADMIN_PASSWORD` (defaults in `server/.env.example`: `admin@krikbuzz.live` / `ChangeMe123!`).

---

## 5. Feature Status

| Feature | Status | Notes |
|---|---|---|
| Fan & Admin Auth (JWT + bcrypt + RBAC) | Complete | Server-side role enforcement (`403` for non-admins) |
| Automatic `demo` Ball Simulator | Complete | Runs every 3s, prevents duplicate loops, persists to MongoDB |
| Live Scoreboard & Ball Feed | Complete | Shared `scoreService` for REST & WebSocket consistency |
| WebSocket Live Stream & Replay | Complete | `/ws?matchId=demo&since=<seq>` replays missed balls without duplicates |
| Over Predictions & Leaderboard | Complete | `0-5`, `6-10`, `11+` buckets; locks when over starts; 10/3/0 scoring |
| Fan Chat (Rate Limit + Moderation) | Complete | 5 msgs / 10s (`429`); Gemini + profanity moderation (`422`) |
| Non-Blocking AI Commentary | Complete | Broadcasts ball immediately, updates commentary asynchronously |
| Ask the Match AI | Complete | Grounded in stored MongoDB match & player stats |

---

## 6. AI Usage Log

- **Live Ball Commentary (`server/services/aiService.js`):** Uses `gemini-1.5-flash` with a 3.5s timeout to generate 1-sentence commentary from exact ball facts (`batsman`, `bowler`, `runs`, `extras`, `wicket`), falling back to `fallbackCommentary()` if unavailable.
- **Chat Moderation (`server/services/aiService.js`):** Combines a fast profanity filter with a Gemini `ALLOW` / `BLOCK` check before saving or broadcasting chat messages.
- **Ask the Match (`server/controllers/aiController.js`):** Aggregates actual batting and bowling stats from MongoDB `Ball` records and instructs Gemini to answer strictly from the supplied JSON facts.

---

## 7. Running Automated Tests
```powershell
npm test
```
Runs Jest + Supertest + WebSocket integration tests (`server/tests/api.test.js` and `server/tests/integration.test.js`).
