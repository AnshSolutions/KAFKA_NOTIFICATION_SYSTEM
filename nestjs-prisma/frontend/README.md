# Frontend (React + Vite)

UI for the notification demo. Shows login flow, 6 demo alerts, live API activity, and DB-backed notification list.

## Dev

Backend must run on port **3000** first.

```bash
npm run dev
```

Open http://localhost:5173 — `/api` is proxied to the Nest server.

## Build

```bash
npm run build
```

Output: `frontend/dist/` — served by Nest at http://localhost:3000 when you run `npm run start:dev` from the parent folder.

## Main files

| File | Purpose |
|------|---------|
| `src/App.jsx` | Login state, polling, seed flow |
| `src/api.js` | `fetch` calls to `/api` |
| `src/components/FlowDiagram.jsx` | 6-step pipeline highlight |
| `src/components/ActivityLog.jsx` | Behind-the-scenes API log |
| `src/components/Dashboard.jsx` | Main layout after login |
