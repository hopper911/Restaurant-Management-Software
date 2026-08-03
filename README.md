
# Restaurant Management Software

This is a code bundle for Restaurant Management Software.

- Figma Make: https://www.figma.com/make/e7OxRKLAyX8Z44PcnA1bvh/Restaurant-Management-Software
- Published prototype: https://bliss-tuba-22915849.figma.site
- Design file: https://www.figma.com/design/e7OxRKLAyX8Z44PcnA1bvh/Restaurant-Management-Software

Seed data matches the Figma Make demo staff and sample orders:

| Name | Role | PIN |
|------|------|-----|
| Sarah Johnson | manager | 1234 |
| Mike Chen | counter | 2345 |
| Emma Davis | counter | 3456 |
| Carlos Rodriguez | kitchen | 4567 |
| Jessica Martinez | kitchen | 5678 |
| Admin User | admin | 0000 |

## Prerequisites

- Node.js 18 (recommended to manage via `nvm`; the repo ships with an `.nvmrc`)
- npm 10+ (bundled with Node 18)
- Docker (optional, but simplifies running the local Postgres instance defined in `docker-compose.yml`)

## Frontend (Vite React app)

1. `nvm use` (or `nvm install` the first time) to ensure you are on Node 18.
2. `npm install` in the project root.
3. `npm run dev` to launch Vite on <http://localhost:5173>. Copy the root `.env.example` to `.env` only if you need to tweak the dev host/port.

## API Server (Express + Postgres)

1. Copy `server/.env.example` to `server/.env` and adjust values if your database differs from the defaults (`postgres://postgres:postgres@localhost:5432/restaurant`).
2. From the repo root, run `docker compose up -d db` to bring up the Postgres container, or provide your own Postgres instance that matches the URL above.
3. `cd server && npm install`.
4. `npm run dev` inside `server/` to start the API (default port 4000). The server bootstraps the schema automatically the first time it connects.

With both servers running, the React app will be available on Vite’s port and can query the API under `http://localhost:4000/api`.

## Loading seed data

- Duplicate `server/seed-data.example.json` as `server/seed-data.json` (or point the seeding script at your own JSON file) and replace the example content with your real data. The top-level keys correspond to tables (`staff`, `inventoryItems`, `menuItems`, `orders`, etc.). `menuItems` can reference inventory by supplying either `inventoryItemIds` or `inventoryItemNames`.
- From the `server/` directory run `npm run seed`. By default it looks for `server/seed-data.json`. Pass `--file path/to/file.json` to use a different file.
- Add `--reset` if you want to wipe all existing records before inserting (the script truncates the tables in a single transaction).
- The script validates the JSON structure with Zod, wraps inserts in a transaction, and reuses the same Postgres connection string that the API server uses. Make sure your database is reachable before running it.
  
