
  # Restaurant Management Software

  This is a code bundle for Restaurant Management Software. The original project is available at https://www.figma.com/design/e7OxRKLAyX8Z44PcnA1bvh/Restaurant-Management-Software.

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
  
