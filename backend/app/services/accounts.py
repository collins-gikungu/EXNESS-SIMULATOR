import random
import uuid
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..models import AccountType, Broker, Server, TradingAccount, User
from ..security import hash_password
from . import ledger
from .audit import audit

_rng = random.SystemRandom()
ALLOWED_CURRENCIES = {"USD"}


def _unique_login(db: Session) -> int:
    for _ in range(50):
        login = _rng.randint(10_000_000, 99_999_999)
        if db.scalar(select(TradingAccount.id).where(TradingAccount.login == login)) is None:
            return login
    raise HTTPException(500, "Could not allocate an account number")


def create_account(
    db: Session,
    *,
    user: User,
    account_type_slug: str,
    currency: str,
    leverage: int,
    nickname: str | None,
    trading_password: str,
    creation_key: str | None,
    ip: str | None,
) -> TradingAccount:
    """Provision an account and its initial ledger entry in the caller's transaction (caller commits)."""
    if creation_key:
        existing = db.scalar(
            select(TradingAccount).where(TradingAccount.user_id == user.id, TradingAccount.creation_key == creation_key)
        )
        if existing:
            return existing

    if currency not in ALLOWED_CURRENCIES:
        raise HTTPException(422, "Unsupported currency")
    acct_type = db.scalar(select(AccountType).where(AccountType.slug == account_type_slug, AccountType.active.is_(True)))
    if acct_type is None:
        raise HTTPException(422, "Unknown account type")
    if leverage < 1 or leverage > acct_type.max_leverage:
        raise HTTPException(422, f"Leverage must be between 1 and {acct_type.max_leverage}")

    broker = db.scalar(select(Broker).where(Broker.name == settings.broker_name))
    server = db.scalar(select(Server).where(Server.name == settings.server_name))
    if broker is None or server is None:
        raise HTTPException(500, "Broker/server not configured. Run: python -m app.init_db")

    account = TradingAccount(
        id=uuid.uuid4(),
        login=_unique_login(db),
        user_id=user.id,
        broker_id=broker.id,
        server_id=server.id,
        account_type_id=acct_type.id,
        currency=currency,
        leverage=leverage,
        status="active",
        nickname=nickname,
        trading_password_hash=hash_password(trading_password),
        creation_key=creation_key,
    )
    db.add(account)
    db.flush()

    start: Decimal = acct_type.starting_balance
    if start > 0:
        ledger.append_entry(
            db,
            account_id=account.id,
            entry_type=ledger.INITIAL_FUNDING,
            amount=start,
            reason="Initial virtual funding",
            idempotency_key=f"init:{account.id}",
            actor_id=user.id,
        )

    audit(
        db,
        actor_id=user.id,
        action="account.create",
        entity="trading_account",
        entity_id=str(account.id),
        meta={"login": account.login, "type": acct_type.slug, "leverage": leverage, "initial": str(start)},
        ip=ip,
    )
    db.refresh(account)
    return account
