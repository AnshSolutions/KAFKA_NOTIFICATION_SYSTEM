# Notification System (NestJS + Prisma + Kafka + React)

Event-driven notification microservice with a **React frontend** that shows what happens behind each click (API calls, Kafka, database).

## Project structure

```
Notification_system/
├── docker-compose.yml      # Postgres + Zookeeper + Kafka
├── package.json            # infra scripts (docker)
└── nestjs-prisma/
    ├── frontend/           # React UI (Vite) — open this for UI work
    │   ├── src/
    │   │   ├── App.jsx
    │   │   ├── api.js
    │   │   ├── components/
    │   │   └── index.css
    │   └── package.json
    ├── src/                # NestJS backend
    │   ├── main.ts         # HTTP + Kafka + serves React build
    │   ├── app.controller.ts       # Kafka consumer
    │   ├── notifications.controller.ts  # REST API
    │   └── notification.service.ts
    ├── prisma/
    │   └── schema.prisma   # NotificationLog table
    └── .env
```

## How it works (full flow)

```
┌─────────────┐   POST /api/demo/seed    ┌──────────────┐   publish    ┌───────┐
│ React UI    │ ───────────────────────► │ NestJS API   │ ───────────► │ Kafka │
│ (frontend)  │                          │              │            └───────┘
└─────────────┘                          └──────────────┘                 │
       ▲                                        ▲                           │
       │ GET /api/notifications                 │ @EventPattern consume       │
       │                                        └───────────────────────────┘
       │                                                   │
       │                                        ┌──────────▼──────────┐
       └────────────────────────────────────────│ PostgreSQL (Prisma) │
                                                └─────────────────────┘
```

1. **React** — Login (demo), click **Send 6 demo alerts**, see **Live activity** panel (every API call).
2. **API** — `NotificationService` publishes 6 JSON events to topic `notification-triggers`.
3. **Kafka** — Broker holds messages (`localhost:9092`).
4. **Consumer** — `AppController` `@EventPattern` receives event, builds text, saves via Prisma.
5. **Postgres** — Table `NotificationLog` stores rows.
6. **React** — Polls `GET /api/notifications` every 3s and updates the list.

### 6 demo notification types

| Type | UI label |
|------|----------|
| `signup` | Account created |
| `login` | New login |
| `login_otp` | OTP sent |
| `password_reset` | Password reset |
| `payment_success` | Payment done |
| `security_alert` | Security alert |

---

## Prerequisites

- **Node.js** 18+
- **Docker Desktop** (Postgres + Kafka)

---

## Setup (first time)

### Step 1 — Start Docker (repo root)

```powershell
cd "d:\System Design\Notification_system"
npm run infra
```

Wait **20–30 seconds** for Kafka. If Kafka fails after restart:

```powershell
npm run infra:reset
```

### Step 2 — Backend setup (`nestjs-prisma`)

```powershell
cd nestjs-prisma
npm install
copy .env.example .env
npm run setup
```

### Step 3 — Frontend setup

```powershell
npm run frontend:install
```

---

## Run the app

### Option A — Development (recommended): 2 terminals

**Terminal 1 — Backend**

```powershell
cd nestjs-prisma
npm run start:dev
```

**Terminal 2 — React (hot reload)**

```powershell
cd nestjs-prisma
npm run frontend:dev
```

Open: **http://localhost:5173**  
(Vite proxies `/api` → `http://localhost:3000`)

Also watch **Terminal 1** for `Received Event` / `Notification Saved` logs.

### Option B — Single port (production-like)

Build React, then only run Nest:

```powershell
cd nestjs-prisma
npm run frontend:build
npm run start:dev
```

Open: **http://localhost:3000**

---

## Using the React UI

1. Open the UI (5173 dev or 3000 after build).
2. Click **Login** (demo only — no real auth).
3. Click **Send 6 demo alerts (Kafka)**.
4. Watch:
   - **What happens behind the UI** — steps 1–6 highlight as the flow runs.
   - **Live activity** — `GET` / `POST` requests and JSON responses.
   - **Notifications** — rows loaded from Postgres.
5. Optional: **Refresh** or wait for auto-poll every 3 seconds.
6. **Bell icon** — side drawer with same list.

---

## API reference

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/notifications` | List saved notifications (newest first) |
| `POST` | `/api/demo/seed` | Send 6 demo events to Kafka. Body: `{ "recipientId": "demo_user" }` |
| `POST` | `/api/demo/trigger` | Send one event. Body: `{ "type": "login", "recipientId": "demo_user" }` |

---

## npm scripts

### Repo root

| Script | Description |
|--------|-------------|
| `npm run infra` | Start Postgres + Kafka + Zookeeper |
| `npm run infra:reset` | Wipe volumes and restart (fixes Kafka stuck) |
| `npm run infra:down` | Stop containers |

### `nestjs-prisma/`

| Script | Description |
|--------|-------------|
| `npm run setup` | `prisma generate` + `prisma db push` |
| `npm run start:dev` | Nest backend (port 3000) |
| `npm run frontend:install` | Install React deps |
| `npm run frontend:dev` | Vite dev server (port 5173) |
| `npm run frontend:build` | Build React → `frontend/dist` |
| `npm run build:all` | Build frontend + Nest |
| `npm run producer` | CLI Kafka test (no UI) |
| `npm run db:push` | Sync DB schema |

---

## Environment (`.env`)

Copy from `.env.example`:

```env
DATABASE_URL="postgresql://admin:secretpassword@localhost:5432/notification_db?schema=public"
KAFKA_BROKERS="localhost:9092"
KAFKA_GROUP_ID="notification-group"
PORT=3000
```

---

## View data elsewhere

| Where | How |
|-------|-----|
| **React UI** | http://localhost:5173 or :3000 |
| **Nest logs** | Terminal running `start:dev` |
| **Database UI** | `npx prisma studio` → http://localhost:5555 |
| **Kafka CLI test** | `npm run producer` |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| UI blank on :3000 | Run `npm run frontend:build` or use :5173 with `frontend:dev` |
| API failed / CORS | Dev: use port **5173** (proxy). Don't open `index.html` as file. |
| `DATABASE_URL is not set` | Create `.env` from `.env.example` |
| DB connection error | `npm run infra` from repo root |
| Kafka errors | `npm run infra:reset`, wait 30s, restart backend |
| Port 3000 in use | Stop old Node process or change `PORT` in `.env` |
| Prisma errors | `npm run setup` |

---

## Tech stack

- **Backend:** NestJS 11, Prisma 7, PostgreSQL, Kafka (KafkaJS)
- **Frontend:** React 19, Vite 6
- **Infra:** Docker Compose (Confluent Kafka 7.4, Postgres 15)
