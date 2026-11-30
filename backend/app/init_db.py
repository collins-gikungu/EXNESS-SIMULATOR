"""Create tables, enforce ledger immutability, seed broker/server/account types.

Usage (from backend/):
    python -m app.init_db                    # idempotent setup
    python -m app.init_db --admin you@x.com  # create or promote an administrator (prompts for password)

Non-destructive: never drops or truncates anything.
"""
import argparse
import getpass
from decimal import Decimal

from sqlalchemy import func, select, text

from . import models
from .config import settings
from .db import Base, SessionLocal, engine
from .security import hash_password

LEDGER_GUARD = [
    """
    CREATE OR REPLACE FUNCTION ledger_entries_append_only() RETURNS trigger AS $$
    BEGIN
        RAISE EXCEPTION 'ledger_entries is append-only';
    END;
    $$ LANGUAGE plpgsql;
    """,
    "DROP TRIGGER IF EXISTS trg_ledger_no_update_delete ON ledger_entries;",
    """
    CREATE TRIGGER trg_ledger_no_update_delete
    BEFORE UPDATE OR DELETE ON ledger_entries
    FOR EACH ROW EXECUTE FUNCTION ledger_entries_append_only();
    """,
    "DROP TRIGGER IF EXISTS trg_ledger_no_truncate ON ledger_entries;",
    """
    CREATE TRIGGER trg_ledger_no_truncate
    BEFORE TRUNCATE ON ledger_entries
    FOR EACH STATEMENT EXECUTE FUNCTION ledger_entries_append_only();
    """,
]

ACCOUNT_TYPES = [
    ("standard", "Standard", "Everyday trading with no commission.", 2000, "0.2", "0"),
    ("pro", "Pro", "Tighter spreads, no commission.", 2000, "0.1", "0"),
    ("raw_spread", "Raw Spread", "Raw spreads plus a per-lot commission.", 2000, "0.0", "3.5"),
    ("zero", "Zero", "Zero spread on top instruments plus commission.", 2000, "0.0", "0.2"),
]


def init() -> None:
    Base.metadata.create_all(engine)
    with engine.begin() as conn:
        for stmt in LEDGER_GUARD:
            conn.execute(text(stmt))
    with SessionLocal() as db:
        broker = db.scalar(select(models.Broker).where(models.Broker.name == settings.broker_name))
        if broker is None:
            broker = models.Broker(name=settings.broker_name, environment=settings.environment)
            db.add(broker)
            db.flush()
        if db.scalar(select(models.Server).where(models.Server.name == settings.server_name)) is None:
            db.add(models.Server(broker_id=broker.id, name=settings.server_name))
        for slug, name, desc, lev, spread, comm in ACCOUNT_TYPES:
            if db.scalar(select(models.AccountType).where(models.AccountType.slug == slug)) is None:
                db.add(
                    models.AccountType(
                        slug=slug,
                        name=name,
                        description=desc,
                        max_leverage=lev,
                        starting_balance=settings.default_starting_balance,
                        spread_from=Decimal(spread),
                        commission_per_lot=Decimal(comm),
                    )
                )
        db.commit()
    print("Database ready.")


def make_admin(email: str) -> None:
    email = email.lower()
    with SessionLocal() as db:
        user = db.scalar(select(models.User).where(func.lower(models.User.email) == email))
        if user is None:
            password = getpass.getpass("Admin password (min 12 chars): ")
            if len(password) < 12:
                raise SystemExit("Password too short")
            user = models.User(email=email, password_hash=hash_password(password), full_name="Administrator", role="admin")
            db.add(user)
        else:
            user.role = "admin"
        db.commit()
    print(f"{email} is now an administrator.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--admin", help="email to create/promote as administrator")
    args = parser.parse_args()
    init()
    if args.admin:
        make_admin(args.admin)
