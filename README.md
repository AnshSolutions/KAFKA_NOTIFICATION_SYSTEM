# Notification System

Monorepo-style layout: **Docker infra** at root, **app** in `nestjs-prisma/`.

## Quick start

```powershell
# 1. Infrastructure
npm run infra

# 2. App + React (see nestjs-prisma/README.md for full steps)
cd nestjs-prisma
npm install
npm run setup
npm run frontend:install

# Terminal A
npm run start:dev

# Terminal B
npm run frontend:dev
```

Open **http://localhost:5173** for the React UI.

Full documentation: **[nestjs-prisma/README.md](./nestjs-prisma/README.md)**
