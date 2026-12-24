# Krikbuzz Live — System Architecture

## 1. System Architecture Diagram

```mermaid
flowchart LR
    Client["React 19 + Vite Frontend"]
    REST["Express REST API (/api/*)"]
    WS["Native WebSocket Server (/ws)"]
    Sim["Ball Simulator (3s loop)"]
    AI["Gemini AI Service + Fallbacks"]
    DB[("MongoDB / Atlas")]

    Client <-->|"HTTPS / JSON + JWT"| REST
    Client <-->|"WSS /seq Replay + Live"| WS
    REST <--> DB
    WS -->|"Replay missed balls"| DB
    Sim -->|"Persist ball + score"| DB
    Sim -->|"Immediate broadcast"| WS
    Sim -.->|"Async commentary"| AI
    AI -.->|"commentary_update"| WS
    REST <-->|"Moderation & Ask AI"| AI
```

---

## 2. Database Data Model (MongoDB / Mongoose)

- **User (`server/models/User.js`)**
  - `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`fan` | `admin`), `profileImage`, `favoriteTeam`, `timestamps`
- **Match (`server/models/Match.js`)**
  - `matchId` (unique, indexed), `series`, `format`, `team1`, `team2`, `team1Logo`, `team2Logo`, `venue`, `status` (`live` | `upcoming` | `completed`), `currentInnings`, `currentOver`, `currentScore`, `wickets`, `legalBalls`, `extras`, `target`, `striker`, `nonStriker`, `currentBowler`, `lastSeq`, `simulatorRunning`
- **Ball (`server/models/Ball.js`)**
  - `matchId`, `seq` (unique compound index `{ matchId: 1, seq: 1 }`), `innings`, `over`, `ball`, `batsman`, `bowler`, `runs`, `extras`, `extraType`, `wicket`, `legalDelivery`, `commentary`, `scoreSnapshot`, `wicketsSnapshot`, `oversSnapshot`, `runRateSnapshot`
- **Prediction (`server/models/Prediction.js`)**
  - `userId`, `matchId`, `innings`, `over`, `bucket` (`0-5` | `6-10` | `11+`), `actualRuns`, `points`, `status` (`pending` | `settled` | `void`)
  - Unique compound index `{ userId: 1, matchId: 1, innings: 1, over: 1 }`
- **Chat (`server/models/Chat.js`)**
  - `userId`, `matchId`, `username`, `profileImage`, `text`, `timestamps` (indexed `{ matchId: 1, createdAt: -1 }`)

---

## 3. API & WebSocket Architecture

### REST Endpoints
- `GET /api/health` — Health check (`{ status: "ok" }`)
- `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/matches`, `GET /api/matches/:id`, `GET /api/matches/:id/balls?since=<seq>`
- `POST /api/matches/:id/predictions`, `GET /api/matches/:id/leaderboard`
- `GET /api/matches/:id/chat`, `POST /api/matches/:id/chat`
- `POST /api/matches/:id/ask`
- `POST /api/matches/:id/simulate` (Admin only)

### WebSocket (`/ws?matchId=demo&since=<seq>`)
1. Client connects with its last received `seq` (`since`).
2. Server marks the client `replaying = true`, queries `Ball.find({ matchId, seq: { $gt: since } }).sort({ seq: 1 })`, and streams missed balls in order.
3. Any live balls generated during the replay window are queued in `client.buffer`.
4. Once replay finishes, `client.replaying` flips to `false` and buffered balls with `seq > client.lastSentSeq` are flushed—guaranteeing zero missed or duplicate balls.

---

## 4. Technical Trade-offs

1. **Non-blocking AI Commentary:** Generating LLM commentary synchronously would delay live ball delivery by 1–3 seconds. Instead, the simulator persists and broadcasts the ball immediately with deterministic commentary, then asynchronously updates MongoDB and pushes a `commentary_update` event.
2. **Single-Origin Production Serving:** Express serves the built `dist/` frontend alongside `/api` and `/ws` on port `5000`, eliminating CORS issues in cloud deployments like Replit while still supporting separate Vite dev servers locally.
3. **Graceful Offline Demo Fallback:** The React frontend (`src/data/demoState.jsx`) connects to the backend and WebSocket automatically when reachable, while preserving local demo state if opened without a running backend.
