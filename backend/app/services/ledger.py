import uuid
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models import LedgerEntry, TradingAccount

INITIAL_FUNDING = "INITIAL_FUNDING"
ADMIN_CREDIT = "ADMIN_CREDIT"
ADMIN_DEBIT = "ADMIN_DEBIT"
ADMIN_ADJUSTMENT = "ADMIN_ADJUSTMENT"


class InsufficientFunds(Exception):
    pass


def get_balance(db: Session, account_id: uuid.UUID) -> Decimal:
    total = db.scalar(select(func.coalesce(func.sum(LedgerEntry.amount), 0)).where(LedgerEntry.account_id == account_id))
    return Decimal(total)


def balances_for(db: Session, account_ids: list[uuid.UUID]) -> dict[uuid.UUID, Decimal]:
    if not account_ids:
        return {}
    rows = db.execute(
        select(LedgerEntry.account_id, func.sum(LedgerEntry.amount))
        .where(LedgerEntry.account_id.in_(account_ids))
        .group_by(LedgerEntry.account_id)
    ).all()
    result = {aid: Decimal(0) for aid in account_ids}
    result.update({aid: Decimal(total) for aid, total in rows})
    return result


def append_entry(
    db: Session,
    *,
    account_id: uuid.UUID,
    entry_type: str,
    amount: Decimal,
    reason: str,
    idempotency_key: str,
    actor_id: uuid.UUID | None = None,
    allow_negative_balance: bool = False,
) -> tuple[LedgerEntry, bool]:
    """Append one ledger row. Returns (entry, created). Replays with the same key return the original.

    Locks the account row so concurrent debits cannot overdraw. The caller commits.
    """
    db.execute(select(TradingAccount.id).where(TradingAccount.id == account_id).with_for_update())

    existing = db.scalar(
        select(LedgerEntry).where(LedgerEntry.account_id == account_id, LedgerEntry.idempotency_key == idempotency_key)
    )
    if existing is not None:
        return existing, False

    if amount < 0 and not allow_negative_balance:
        if get_balance(db, account_id) + amount < 0:
            raise InsufficientFunds("Debit would make the balance negative")

    entry = LedgerEntry(
        account_id=account_id,
        entry_type=entry_type,
        amount=amount,
        reason=reason,
        idempotency_key=idempotency_key,
        actor_id=actor_id,
    )
    db.add(entry)
    db.flush()
    return entry, True
