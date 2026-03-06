# BDRouteWise – System Architecture

## 1. Mission & Principles

BDRouteWise is a **server-only pricing engine** for ride-sharing. All fare logic runs on the backend; clients receive only computed results and a high-level breakdown. No formulas, config, or schema are exposed.

**Design principles:**
- **Security first:** Pricing logic and configuration live only in server services.
- **Database-driven config:** Enable/disable distance, time, and fuel pricing via `PricingSettings`; no code deploys for mode changes.
- **Multi-country:** Countries own currency, regions, fuel types, and pricing rules; adding a country is a data/settings change.
- **Modular:** Clear boundaries between Vehicle, Fuel, Settings, Countries, Trip Pricing Engine, and Calculation Logging.

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Clients (mobile, dashboards, external)           │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Next.js App Router – API Routes (REST)                                  │
│  • Input validation (Zod) • Auth/rate-limit hooks • Response shaping     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Module Services (server-only)                                            │
│  • vehicles • fuel-prices • settings • countries • pricing-engine • logs  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Prisma → PostgreSQL                                                     │
│  Countries, Regions, Vehicles, FuelPrices, PricingSettings, TripCalcs   │
└─────────────────────────────────────────────────────────────────────────┘
```

- **API layer:** Thin; validates input, calls services, returns DTOs. No business logic.
- **Service layer:** All pricing formulas, config resolution, and logging live here.
- **Database:** Single PostgreSQL instance; schema supports multi-country and future scaling (e.g. read replicas, connection pooling).

---

## 3. Module Responsibilities

| Module | Responsibility | Exposed via |
|--------|----------------|-------------|
| **Countries** | Country/region CRUD, currency, supported fuel types | Settings resolution, fuel lookup |
| **Vehicles** | Vehicle CRUD, fuel type, consumption (L/100km or kWh/100km) | Trip calculation |
| **Fuel Prices** | Latest fuel/energy prices per country/region | Fuel cost in pricing engine |
| **Pricing Settings** | Enable/disable distance/time/fuel, rates, currency (per country or global) | All pricing components |
| **Pricing Engine** | Compute distance/time/fuel and total fare; server-only | POST /api/calculate-trip |
| **Calculation Logging** | Persist trip inputs + breakdown + total for audit/analytics | Called by pricing engine after success |

---

## 4. Pricing Model (Server-Only)

- **Chargeable distance:** `chargeableKm = tripKm + pickupKm`
- **Distance:** `distanceCost = distanceKm × pricePerKm` (if enabled)
- **Time:** `timeCost = durationMinutes × pricePerMinute` (if enabled)
- **Fuel (petrol/diesel/hybrid):** `fuelCost = chargeableKm × (officialLPer100Km / 100) × fuelPrice` (if enabled)
- **Electric:** `energyCost = chargeableKm × (officialKwhPer100Km / 100) × electricityRate` (if enabled)
- **Total:** `totalFare = sum(enabled components)`; currency from settings/country.

All of the above are implemented only in server services; never in client or public utilities.

---

## 5. Security Posture

- **No formula leakage:** APIs return only numeric results and a generic breakdown (e.g. `distanceCost`, `timeCost`, `fuelCost`, `totalFare`, `currency`). No `pricePerKm`, `officialLPer100Km`, or raw config.
- **Validation:** All inputs validated with Zod; invalid or out-of-range requests rejected with 400.
- **Environment:** Secrets and DB URL in env vars; not committed.
- **API design:** REST, predictable status codes. Rate limiting and auth (e.g. API keys, JWT) can be added at route or Next.js middleware level without changing module services.

---

## 6. Scalability & Multi-Country

- **Country configuration:** Each country has currency, regions, and supported fuel types. Pricing settings can be scoped by country (or default global).
- **Adding a country:** Add rows to `Country` and `Region`, configure `PricingSettings` and `FuelPrices`; no schema or code change required.
- **Deployment:** Stateless API and services; horizontal scaling behind a load balancer. Database: single primary; optional read replicas and PgBouncer for connection pooling. Docker-ready for consistent dev and production images.

---

## 7. Technology Choices

| Concern | Choice | Rationale |
|--------|--------|-----------|
| Framework | Next.js (App Router) | API routes, server components, and future dashboard in one codebase. |
| Language | TypeScript | Type safety across API, services, and DB layer. |
| Database | PostgreSQL | ACID, JSON if needed, strong ecosystem. |
| ORM | Prisma | Type-safe schema, migrations, multi-country and relations. |
| Validation | Zod | Single source of truth for request/response shapes; reuse in types. |
| API | REST | Simple, tooling-friendly, easy to protect and rate-limit. |

---

## 8. Design Decisions Summary

1. **Settings in DB:** Modes (distance-only, time+fuel, etc.) are toggles and rates in `PricingSettings`; no feature flags or code paths for “modes”.
2. **One pricing engine service:** Single place that reads settings, vehicle, and fuel data and computes all components; logging module records the result.
3. **Regions optional:** Fuel and settings can be region-specific or country-level; design supports both.
4. **Idempotent calculation:** POST /api/calculate-trip is pure computation + log; no side effects on booking state (that would live in a separate system).

This document is the single source of truth for the system’s architecture; implementation follows it and the folder/module layout below.
