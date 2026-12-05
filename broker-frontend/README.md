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

## Tests

```powershell
npm test          # run once
npm run test:watch
```

Vitest, no browser needed. Four suites in `tests/` (55 tests, all passing):

- `mock.customer.test.ts` registration, login/logout, profile, website password change, account creation (unique login/UUID, broker identity, initial ledger entry), validation, ownership isolation, archive rules, no plaintext passwords stored.
- `mock.admin.test.ts` role-based access (customers get 403, anonymous gets 401), credit/debit/adjust, mandatory reason, amount validation, no negative balances, idempotency (replay applies once, key reuse with a different operation is rejected), append-only ledger and derived balance, audit records (and that they never contain passwords), suspend/reactivate, search, account-type and trading-condition configuration.
- `api-client.test.ts` the real API client against a mocked `fetch`: URLs, methods, cookies, JSON bodies, error parsing, `Idempotency-Key` header, route paths.
- `content.test.ts` the required disclaimer text and broker identity (Exness Simulator / Exness-MT5-Simulator / SIMULATED).

These test the mock backend and the API client. They do **not** test the real FastAPI backend: the same business rules (funding, ledger, ownership, roles) must be re-tested there, and `api-client.test.ts` is where route changes agreed with the MT5 developer get locked in.

## Mock mode vs real API

- `NEXT_PUBLIC_USE_MOCK=true` (default): everything is stored in your browser (localStorage). Register any email, open accounts, see the initial 10,000.00 virtual balance in the ledger. No backend required.
- `NEXT_PUBLIC_USE_MOCK=false`: calls `NEXT_PUBLIC_API_URL` (default `http://localhost:8000/api/v1`) with cookies. Paths follow `docs/INTEGRATION_CONTRACT.md` and `docs/FRONTEND_API_NEEDS.md`.

All API access goes through `src/lib/api.ts`, so changing a route path after agreeing the contract with the MT5 developer is a one-file edit.

## Trying the administrator area (mock mode only)

Sign in at `/login` with the development admin account:

- Email: `admin@exness-sim.test`
- Password: `Admin#12345`

This account exists only in the browser mock. It is not a real credential. With the real backend, administrators are created by the backend setup.

The admin area has: overview statistics, customers, trading accounts (suspend / reactivate with a mandatory reason), virtual funding (credit, debit, adjustment with a mandatory reason and idempotency key), transactions, audit logs, account types and trading conditions.

To reset the mock data, clear this site's localStorage in your browser developer tools.

## Structure

- `src/app/(public)/` public site and login/register
- `src/app/personal-area/` customer dashboard (guarded), including profile and website password change
- `src/app/admin/` administrator dashboard (guarded, admin role only)
- `src/lib/` API client, mock, types, static content
- `tests/` Vitest suites

## Not built yet

Real-API integration testing, password-reset confirmation page (needs the backend route), component/browser tests.
