# BDRouteWise – Folder Structure

```
src/
├── app/
│   ├── api/                    # REST API routes (thin layer)
│   │   ├── vehicles/
│   │   ├── fuel-prices/
│   │   ├── settings/
│   │   ├── countries/
│   │   └── calculate-trip/
│   ├── layout.tsx
│   └── page.tsx
├── modules/
│   ├── vehicles/               # Vehicle module
│   │   ├── dto.ts
│   │   ├── service.ts
│   │   └── route-handlers.ts   # Optional: shared handler logic
│   ├── fuel-prices/
│   ├── pricing-engine/        # Trip calculation + formulas
│   ├── settings/
│   ├── countries/
│   └── calculation-logging/
├── services/                   # Shared server-only services (if any)
├── database/                   # Prisma client singleton
│   └── client.ts
├── types/                      # Shared TS types
├── utils/                      # Pure helpers (no pricing logic)
└── lib/                        # Validation schemas (Zod) reused across modules
prisma/
└── schema.prisma
```

- **app/api:** Next.js route handlers; validate input, call module services, return JSON.
- **modules:** Self-contained by feature; each has DTOs (Zod), service (DB + logic), and optionally shared route helpers.
- **database:** Single Prisma client instance for server use.
- **types / lib:** Shared types and Zod schemas to avoid duplication and keep API contracts consistent.
