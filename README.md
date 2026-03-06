# BDRouteWise

Global route-based pricing engine for ride-sharing platforms. Calculates trip fares server-side using configurable distance, time, and fuel components. Pricing logic is **never** exposed to clients.

---

## Run locally (easy setup)

**Prerequisites:** Node.js 18+, Docker (for the database).

**1. Install dependencies**
```bash
npm install
```

**2. Use the example env**
```bash
cp .env.example .env
```
Edit `.env` and set `DATABASE_URL`. For Docker Postgres (recommended), use port **5433** (Compose maps 5433→5432 to avoid conflict with local Postgres):
```env
DATABASE_URL="postgresql://bdroutewise:bdroutewise@localhost:5433/bdroutewise?schema=public"
```

**3. Start PostgreSQL and Adminer (Docker)**
```bash
docker compose up -d db adminer
```
- **Adminer** (DB UI): open **http://localhost:8080**. Log in with:
  - **System:** PostgreSQL  
  - **Server:** `db`  
  - **Username:** `bdroutewise`  
  - **Password:** `bdroutewise`  
  - **Database:** `bdroutewise`  

**4. Create database tables**
```bash
npx prisma db push
```

**5. Start the app**
```bash
npm run dev
```
Open **http://localhost:3000**. API base: **http://localhost:3000/api**.

**6. Try the API**
- `GET http://localhost:3000/api/settings` – ensure default settings exist
- `POST http://localhost:3000/api/countries` with body `{"code":"BD","name":"Bangladesh","currency":"BDT"}`
- See `docs/sample-requests.http` for more examples

**Restart tip:** If you change `.env`, restart the dev server (`Ctrl+C`, then `npm run dev` again).

---

## Tech stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Validation:** Zod
- **API:** REST

## Quick start (summary)

Same as [Run locally](#run-locally-easy-setup) above: `npm install` → `cp .env.example .env` → `docker compose up -d db` → `npx prisma db push` → `npm run dev`. Call `GET /api/settings` once to create default settings; then use `docs/sample-requests.http` or `docs/API.md` to create countries, vehicles, and run calculations.

## Project layout

- `docs/` – Architecture, API, folder structure, sample requests
- `prisma/` – Schema and migrations
- `src/app/api/` – REST route handlers (thin; validation + service calls)
- `src/modules/` – Vehicles, countries, fuel-prices, settings, pricing-engine, calculation-logging (DTOs + services)
- `src/database/` – Prisma client
- `src/types/`, `src/utils/` – Shared types and helpers

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST   | /api/vehicles | Create vehicle |
| GET    | /api/vehicles | List vehicles |
| GET    | /api/vehicles/:id | Get vehicle |
| POST   | /api/fuel-prices | Create fuel price |
| GET    | /api/fuel-prices/latest?country=&region= | Latest fuel prices |
| GET    | /api/settings?country= | Get pricing settings |
| PUT    | /api/settings | Update settings |
| POST   | /api/countries | Create country |
| GET    | /api/countries | List countries |
| POST   | /api/regions | Create region |
| POST   | /api/calculate-trip | Calculate trip fare |

See `docs/API.md` for request/response shapes.

## Pricing modes

Controlled by **database settings** (no code change):

- **Distance only** – enableDistancePricing=true, others false
- **Time only** – enableTimePricing=true, others false
- **Fuel only** – enableFuelPricing=true, others false
- **Any combination** – e.g. distance + time, or distance + time + fuel

## Docker

- **DB + Adminer:** `docker compose up -d db adminer`. Postgres is on host port **5433**; **Adminer** is at **http://localhost:8080**. Log in with System: **PostgreSQL**, Server: **db**, Username: **bdroutewise**, Password: **bdroutewise**, Database: **bdroutewise**.
- **Full app:** Build with `docker build -t bdroutewise .`. Run with `DATABASE_URL` set to your Postgres. For standalone Next.js output, run migrations before starting (e.g. in an entrypoint script or CI).

## Security

- All pricing formulas and configuration live in server-side services only.
- Clients receive only: `distanceCost`, `timeCost`, `fuelCost`, `totalFare`, `currency`, and a high-level `breakdown`.
- Inputs validated with Zod; env vars for secrets.

## License

Private / internal use.
