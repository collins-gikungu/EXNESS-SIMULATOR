# Endpoints the broker frontend needs (for agreement with the MT5 developer)

The frontend calls the paths in `broker-frontend/src/lib/api.ts`. This lists everything it uses, marking what goes beyond the endpoint list in the brief. Nothing here is implemented in the shared backend by the broker side yet. Existing routes must be reused, not duplicated.

## In the brief

Customer: `POST /customer/register`, `POST /customer/login`, `POST /customer/logout`, `GET /customer/me`, `GET /customer/dashboard`.
Accounts: `POST /accounts`, `GET /accounts`, `GET /accounts/{id}`, `PATCH /accounts/{id}`, `POST /accounts/{id}/archive`, `GET /accounts/{id}/transactions`, `GET /accounts/{id}/ledger`, `GET /transactions`.
Admin: `GET /admin/dashboard`, `GET /admin/users`, `GET /admin/accounts`, `POST /admin/funding/credit`, `POST /admin/funding/debit`, `POST /admin/funding/adjust`, `GET /admin/audit-logs`.

## Additional (not in the brief list)

| Method | Path | Why |
|---|---|---|
| PATCH | `/customer/me` | Profile management. Body `{full_name}`. Email is not editable |
| POST | `/customer/password/change` | Website password change. Body `{current_password, new_password}`. 204 on success, 403 if the current password is wrong. Must not touch any trading-account password |
| POST | `/customer/password-reset/request` | Password reset workflow (brief section B). Always responds the same way so accounts cannot be enumerated |
| POST | `/customer/password-reset/confirm` | Same. Not used by the UI yet |
| GET | `/account-types` | Customer account-creation form needs active account types and limits |
| POST | `/admin/accounts/{id}/suspend` and `/reactivate` | Suspension and reactivation. Body `{reason}` |
| GET | `/admin/accounts/{id}/ledger` | Admin view of any account ledger |
| GET | `/admin/transactions` | Global transaction history for administrators |
| GET, PATCH | `/admin/account-types`, `/admin/account-types/{slug}` | Account type management |
| GET, PATCH | `/admin/trading-conditions`, `/admin/trading-conditions/{symbol}` | Trading conditions configuration |

## Shapes the UI assumes

- Money values are decimal **strings**.
- Funding body: `{account_id, amount, reason, idempotency_key}`. `reason` is mandatory (min 5 chars). Response: `{entry, balance, replayed}`.
- Account: `{id, login, nickname, account_type, currency, leverage, status, broker, server, environment, balance, created_at}`.
- Audit log: `{id, actor_id, actor_email?, action, entity, entity_id, meta, ip, created_at}`. Passwords and tokens must never appear in `meta`. Action names used by the filter: `customer.register`, `customer.login`, `customer.login_failed`, `customer.profile_update`, `customer.password_change`, `account.create`, `account.update`, `account.archive`, `account.suspend`, `account.reactivate`, `funding.admin_credit`, `funding.admin_debit`, `funding.admin_adjustment`, `account_type.update`, `trading_condition.update`.
- Errors: FastAPI style `{detail: string | [{msg}]}`.
- Auth: HttpOnly session cookie, `credentials: include`, CORS origin `http://localhost:3001`.

## Questions for the MT5 developer

1. Which of these already exist, and under what paths?
2. Where do account types and per-instrument trading conditions live today, and does the MT5 terminal already read them?
3. Is there already a role/permission field on users that admin routes can check?
