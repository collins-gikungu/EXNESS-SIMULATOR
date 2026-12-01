# Broker frontend (Exness Simulator)

Next.js (App Router) + TypeScript + Tailwind. Runs on port **3001**.

> Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.

## Run (Windows PowerShell)

Requires Node.js 18.18+ (https://nodejs.org).

```powershell
cd broker-frontend
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3001

## Mock mode vs real API

- `NEXT_PUBLIC_USE_MOCK=true` (default): everything is stored in your browser (localStorage). Register any email, open accounts, see the initial 10,000.00 virtual balance in the ledger. No backend required.
- `NEXT_PUBLIC_USE_MOCK=false`: calls `NEXT_PUBLIC_API_URL` (default `http://localhost:8000/api/v1`) with cookies. Paths follow `docs/INTEGRATION_CONTRACT.md`.

All API access goes through `src/lib/api.ts`, so changing a route path after agreeing the contract with the MT5 developer is a one-file edit.

## Structure

- `src/app/(public)/` public site and login/register
- `src/app/personal-area/` customer dashboard (guarded)
- `src/lib/` API client, mock, types, static content

## Not built yet

Admin dashboard, profile editing and password change (need contract additions), password reset (needs the backend route), tests.
