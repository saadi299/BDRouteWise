# BDRouteWise

Global route-based pricing engine for ride-sharing platforms. Calculates trip fares server-side using configurable distance, time, and fuel components. Pricing logic is **never** exposed to clients.

## Tech stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Validation:** Zod
- **API:** REST

## Quick start

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Database**
   - Copy `.env.example` to `.env` and set `DATABASE_URL` (e.g. local PostgreSQL or `docker compose up -d db` then `postgresql://bdroutewise:bdroutewise@localhost:5432/bdroutewise`).
   - Run migrations: `npx prisma migrate dev` (or `npx prisma db push` for dev).

3. **Run**
   ```bash
   npm run dev
   ```
   API base: `http://localhost:3000`.

4. **Seed (optional)**  
   Create a global default settings row if none exists: call `GET /api/settings` once; the handler ensures a default. Then create a country, vehicle, and optionally fuel prices and regions. See `docs/sample-requests.http` and `docs/API.md`.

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

- **DB only:** `docker compose up -d db` then use `DATABASE_URL` in `.env`.
- **Full app:** Build with `docker build -t bdroutewise .`. Run with `DATABASE_URL` set to your Postgres. For standalone Next.js output, run migrations before starting (e.g. in an entrypoint script or CI).

## Security

- All pricing formulas and configuration live in server-side services only.
- Clients receive only: `distanceCost`, `timeCost`, `fuelCost`, `totalFare`, `currency`, and a high-level `breakdown`.
- Inputs validated with Zod; env vars for secrets.

## License

Private / internal use.
