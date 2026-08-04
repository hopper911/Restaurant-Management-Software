# Restaurant Management Software

Staff portal for takeout orders, menu, inventory, scheduling, and reports.

- Figma Make: https://www.figma.com/make/e7OxRKLAyX8Z44PcnA1bvh/Restaurant-Management-Software
- Published prototype: https://bliss-tuba-22915849.figma.site
- Design file: https://www.figma.com/design/e7OxRKLAyX8Z44PcnA1bvh/Restaurant-Management-Software

## Demo staff (after seeding)

| Name | Role | PIN |
|------|------|-----|
| Sarah Johnson | manager | 1234 |
| Mike Chen | counter | 2345 |
| Emma Davis | counter | 3456 |
| Carlos Rodriguez | kitchen | 4567 |
| Jessica Martinez | kitchen | 5678 |
| Admin User | admin | 0000 |

## Prerequisites

- Node.js 18+ (`nvm use` with the shipped `.nvmrc`)
- npm 10+
- Postgres 16 (Docker via `docker-compose.yml`, or any local Postgres)

## Quick start

### 1. Database

**Option A — Docker (recommended):**

```bash
docker compose up -d db
```

This exposes Postgres on host port **5433**.

**Option B — Local Postgres:** create a `restaurant` database, then in `server/.env` set:

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/restaurant
```

### 2. API server

```bash
cp server/.env.example server/.env   # edit DATABASE_URL if needed
cd server
npm install
npm run seed -- --reset              # loads Make demo data
npm run dev                          # http://localhost:4000
```

Health check: `GET http://localhost:4000/health`

### 3. Frontend

```bash
cp .env.example .env                 # optional
npm install
npm run dev                          # http://localhost:5173
```

Sign in with PIN `1234` (Sarah / manager) or use Quick Access on the login screen.

## MVP features

- Staff PIN login (role-gated tabs)
- Dashboard KPIs + recent orders
- Takeout order create / status / cancel
- Menu CRUD + availability toggle
- Inventory CRUD (managers)
- Staff list + scheduling + time-off (managers)
- Reports (managers)

## Seed data

`server/seed-data.json` matches the Figma Make demo. From `server/`:

```bash
npm run seed -- --reset
```

Use `--file path/to/file.json` for a custom dataset. Top-level keys: `staff`, `inventoryItems`, `menuItems`, `orders`, `scheduledShifts`, `shiftLogs`, `timeOffRequests`, `activityLogs`.
