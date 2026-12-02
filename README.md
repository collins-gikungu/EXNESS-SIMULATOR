# EXNESS-SIMULATOR

An Exness-inspired **demo broker** website. It creates and manages virtual trading accounts that a separate MT5-style trading platform logs into.

> Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.

## Layout

- `broker-frontend/` **the deliverable**: Next.js + TypeScript + Tailwind broker site (port 3001). Runs on mock data with no backend. See its README.
- `docs/INTEGRATION_CONTRACT.md` draft API contract to agree with the MT5 developer.
- `docs/FRONTEND_API_NEEDS.md` every endpoint the frontend uses, including ones beyond the brief.
- `backend/` an early **reference sketch** of broker logic (ledger, idempotency, funding). It defines its own models, so it is **not** to be run against the shared PostgreSQL database. It will be reconciled with the existing shared backend and Alembic migrations when the projects are merged.

## Run the frontend

```powershell
cd broker-frontend
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3001

## Status

Built: public site, registration/login, Personal Area (including profile and website password change), administrator dashboard (customers, accounts, suspend/reactivate, virtual funding, transactions, audit logs, account types, trading conditions). All on mock data.

Not yet: tests, real-API integration.
