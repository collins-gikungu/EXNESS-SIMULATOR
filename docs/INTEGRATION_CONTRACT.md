# Broker ↔ MT5 Integration Contract (DRAFT v0.1)

Status: **proposal, pending agreement with the MT5 developer and inspection of the existing backend** (`C:\TradingSimulator`).
Nothing here is implemented yet. Final route paths and any schema change must be agreed before code is written.

> Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.

## 1. Ownership

| Area | Owner |
|---|---|
| Broker website, customer auth, Personal Area, admin dashboard | Broker dev (`broker-frontend`, broker API modules) |
| Account provisioning, virtual funding, account ledger writes for funding | Broker dev |
| MT5 terminal, trading engine, trade-driven ledger entries (P/L, commission, swap) | MT5 dev |
| Shared FastAPI app, PostgreSQL, Alembic history | Shared. Changes via branch + agreed contract |

No second backend, database, account table or ledger. Broker code lives as new modules inside the existing FastAPI app.

## 2. Identity constants

- Broker display name: `Exness Simulator`
- Server: `Exness-MT5-Simulator`
- Environment: `SIMULATED`

## 3. Authentication separation

Two independent credential systems, never interchangeable:

1. **Customer website auth** (email + Argon2 password). Server-side session via an HttpOnly, Secure, SameSite=Lax cookie. Used only by `/api/v1/customer/*`, `/api/v1/accounts/*` and the Personal Area.
2. **Trading-account auth** (numeric login + trading password, Argon2-hashed). Used only by the MT5 terminal via `/api/v1/mt5/auth`. A trading login cannot call customer or admin endpoints, and a customer session cannot trade.

Roles: `customer`, `admin` (optionally `support` read-only). Enforced by dependency checks on every admin route.

## 4. Customer endpoints

| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/customer/register` | email, password, full_name |
| POST | `/api/v1/customer/login` | sets session cookie |
| POST | `/api/v1/customer/logout` | invalidates session |
| GET | `/api/v1/customer/me` | profile + role |
| GET | `/api/v1/customer/dashboard` | total virtual balance, account list summary |
| POST | `/api/v1/customer/password-reset/request` | proposed addition |
| POST | `/api/v1/customer/password-reset/confirm` | proposed addition |

## 5. Trading account endpoints (customer-owned)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/accounts` | body: account_type, currency, leverage, nickname, trading_password, Idempotency-Key header |
| GET | `/api/v1/accounts` | only the caller's accounts |
| GET | `/api/v1/accounts/{account_id}` | ownership validated |
| PATCH | `/api/v1/accounts/{account_id}` | nickname, trading password reset |
| POST | `/api/v1/accounts/{account_id}/archive` | blocked if open positions exist (MT5 dev to expose a check) |
| GET | `/api/v1/accounts/{account_id}/transactions` | customer-visible ledger view |
| GET | `/api/v1/accounts/{account_id}/ledger` | full ledger (paginated) |
| GET | `/api/v1/transactions` | all of the caller's transactions |

`POST /api/v1/accounts` runs in **one DB transaction**:
1. Generate unique numeric login (random 8-digit, retry on unique violation).
2. Insert account row (UUID, login, broker_id, server_id, type, currency, leverage, status=`active`, Argon2 hash of trading password).
3. Insert initial ledger entry `INITIAL_FUNDING` for the configured starting balance (e.g. `10000.00`).
4. Insert audit log entry.

The plaintext trading password is never stored or logged.

## 6. MT5-facing endpoints (to agree with MT5 dev)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/mt5/auth` | body `{broker, server, login, password}`. Authenticates an **existing** account only, never creates one. Returns short-lived MT5 session token + `account_id` (same UUID), login, account type, currency, leverage, status |
| GET | `/api/v1/mt5/account` | identity + trading configuration for the authenticated session |
| GET | `/api/v1/mt5/account/balance` | authoritative balance, derived from the ledger |

Rules: rejects suspended or archived accounts, rate-limits failed attempts per login, generic error message on failure (no account enumeration).

If the existing backend already has an account-auth route, reuse it and document it here instead of adding a new one.

## 7. Admin endpoints

All require `role=admin`.

| Method | Path |
|---|---|
| GET | `/api/v1/admin/dashboard` |
| GET | `/api/v1/admin/users` (search, pagination) |
| GET | `/api/v1/admin/accounts` (search, pagination) |
| POST | `/api/v1/admin/accounts/{id}/suspend` and `/reactivate` (proposed) |
| POST | `/api/v1/admin/funding/credit` |
| POST | `/api/v1/admin/funding/debit` |
| POST | `/api/v1/admin/funding/adjust` |
| GET | `/api/v1/admin/audit-logs` |
| CRUD | `/api/v1/admin/account-types`, `/api/v1/admin/trading-conditions` (proposed) |

Funding request body: `{account_id, amount (decimal string), reason (required, min length), idempotency_key}`.

## 8. Ledger and financial integrity

- All money values: PostgreSQL `NUMERIC(20,8)` (or existing precision) and Python `Decimal`. Amounts travel over JSON as **strings**.
- Balance is `SUM(ledger.amount)` for the account. Any cached balance column must be maintained **only** by a DB trigger, never by application updates.
- Ledger is **append-only**, enforced in the database: `BEFORE UPDATE OR DELETE` trigger raising an exception, plus `REVOKE UPDATE, DELETE` for the app role.
- Corrections are new compensating entries, never edits.
- Idempotency: unique constraint on `(account_id, idempotency_key)` (or a global key table). Replays return the original result.
- Debits lock the account row (`SELECT ... FOR UPDATE`) to avoid races. Policy for negative balances: **to decide** with MT5 dev.
- Entry types (proposed): `INITIAL_FUNDING`, `ADMIN_CREDIT`, `ADMIN_DEBIT`, `ADMIN_ADJUSTMENT`, plus MT5-owned types (`TRADE_PNL`, `COMMISSION`, `SWAP`).
- Every funding action also writes an audit log row (actor, target, amount, reason, request id, timestamp).
- No real deposits, withdrawals or payment gateways.

## 9. Proposed database changes (to confirm after inspecting the existing schema)

Only if the existing models lack them. No existing table is dropped or rewritten, no data is reset.

- `users`: ensure `role`, `status`, `email` unique (case-insensitive).
- `trading_accounts`: ensure `login` unique numeric, `nickname`, `archived_at`, `currency`, `leverage`, `account_type_id`.
- `account_types`: name, min_deposit, spread model, commission, max leverage, active flag.
- `trading_conditions`: per-instrument configuration (proposed, optional for v1).
- `audit_logs`: actor_id, action, entity, entity_id, metadata JSONB, ip, created_at.
- `password_reset_tokens`: hashed token, expires_at, used_at.
- Ledger: add idempotency key + immutability trigger if missing.
- Every change ships as an Alembic migration on its own branch, agreed with the MT5 dev before merge.

## 10. Open questions for the MT5 developer

1. Which of these routes already exist in the backend and under what paths?
2. How does the MT5 terminal currently authenticate (JWT? session?) and can `/mt5/auth` reuse it?
3. Which ledger entry types and columns does the trading engine already write?
4. Negative-balance policy, and how should archive/suspend interact with open positions?
5. Is the current ledger already immutable at the DB level?
6. Shared dev database name and migration branching convention.
