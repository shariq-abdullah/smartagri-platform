# SmartAgri

SmartAgri is a responsive farm management app for crop records, daily field activities, local weather and practical agricultural guidance.

## Features

- Email/password registration and login with bcrypt password hashing and signed, HTTP-only sessions.
- Private farmer dashboard with real crop/activity counts, upcoming harvests and latest field notes.
- Crop create, edit and delete with planting and harvest dates.
- Activity logging for irrigation, fertilization, spraying, planting and harvest.
- Location search and live current conditions from Open-Meteo, with manual refresh and graceful errors.
- Built-in rule-based farm guidance for irrigation, sowing, crop rotation, symptoms, soil and harvest records.
- Responsive layout, validation, empty/loading/error states and accessible form controls.

## Stack

Next.js App Router, TypeScript, React, Tailwind CSS, PostgreSQL through postgres.js for production, Node's built-in SQLite API for local development, bcryptjs and Open-Meteo.

## Run locally

1. Install Node.js 24 and pnpm 11 (the app uses Node's built-in SQLite module).
2. `pnpm install`
3. Copy `.env.example` to `.env.local`; set `SESSION_SECRET` to a random secret.
4. `pnpm dev` and visit http://localhost:3000.

When `DATABASE_URL` is unset, SQLite initializes automatically at `DATABASE_PATH` (default `./data/smartagri.db`). When `DATABASE_URL` is set, SmartAgri connects to Postgres and initializes its tables automatically. Open-Meteo is used without an API key. The guidance endpoint runs entirely in the app. No AI account, model or API key is required.

## Project links

- Public GitHub repository: https://github.com/shariq-abdullah/smartagri-platform
- Live application: https://smartagri-platform.vercel.app

## Production notes

For Vercel, set `DATABASE_URL` to a managed PostgreSQL connection string and configure `SESSION_SECRET`. The app selects Postgres automatically; SQLite is for local development only because Vercel's serverless filesystem is ephemeral.

## API integrations

- Open-Meteo geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Open-Meteo forecast/current weather: `https://api.open-meteo.com/v1/forecast`

## Verification

Run `pnpm run typecheck`, `pnpm run build` and `node --test test/smoke.mjs` with Node 24. GitHub Actions runs the same checks on changes. The test starts the production server on 127.0.0.1:3175 with a temporary SQLite database. It covers sign-up, sessions, crop changes, field logs, guidance and invalid weather queries. Live weather requires network access.
 
## Security

Passwords are bcrypt hashed; sessions are signed and stored in HTTP-only, same-site cookies. Set `SESSION_SECRET` in every environment. The demo app is intended for a single Node instance; add rate limiting, CSRF controls and managed database operations before public production use.

## Browser workspace

Run `pnpm run build:pages` and serve the contents of `dist/` to use the standalone GitHub Pages version. The Next.js app offers the same mode at `/local`. Crops and activity logs stay in browser storage per site and browser profile. Clearing site data removes them. There is no account, password protection or sync in this mode. Use a private device. The browser contacts Open-Meteo for city and forecast requests. Topic guidance runs locally.

The hosted account version requires a persistent PostgreSQL database (`DATABASE_URL` or `POSTGRES_URL`) and `SESSION_SECRET` on Vercel. The `/api/health` endpoint checks whether the account service can open its database. The GitHub workflow verifies the account routes separately with SQLite and a disposable PostgreSQL service, then publishes only the browser workspace.
