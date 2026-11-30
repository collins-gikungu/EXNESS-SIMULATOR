# EXNESS-SIMULATOR

An Exness-inspired **demo broker** website. It creates and manages virtual trading accounts that a separate MT5-style trading platform logs into.

> Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. All accounts, trades and balances are simulated.

## Layout

- `backend/` FastAPI + SQLAlchemy + PostgreSQL broker API (this commit: foundation)
- `docs/INTEGRATION_CONTRACT.md` draft contract with the MT5 developer
- `broker-frontend/` Next.js site (coming next)

## Run the backend (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # set DATABASE_URL (create the empty database first)
python -m app.init_db --admin you@example.com
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs for the interactive API.

## Status

Implemented: customer register/login/logout/me/dashboard, multi-account creation with initial ledger funding, account list/detail/rename/password reset/archive, ledger views, MT5 auth + balance endpoints, DB-enforced append-only ledger, audit logging.

Not yet: admin endpoints (funding, users, audit), password reset by email, Alembic migrations, tests, frontend.
