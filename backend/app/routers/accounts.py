import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import client_ip, get_current_user
from ..models import LedgerEntry, TradingAccount, User, utcnow
from ..schemas import AccountCreateIn, AccountOut, AccountPatchIn, LedgerEntryOut, account_out, ledger_out
from ..security import hash_password
from ..services import accounts as account_service
from ..services.audit import audit
from ..services.ledger import balances_for, get_balance

router = APIRouter(tags=["accounts"])


def _owned(db: Session, user: User, account_id: uuid.UUID) -> TradingAccount:
    acct = db.get(TradingAccount, account_id)
    # 404 (not 403) so other customers' account ids are not confirmed to exist
    if acct is None or acct.user_id != user.id:
        raise HTTPException(404, "Account not found")
    return acct


@router.post("/accounts", response_model=AccountOut, status_code=201)
def create_account(
    body: AccountCreateIn,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key", max_length=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        acct = account_service.create_account(
            db,
            user=user,
            account_type_slug=body.account_type,
            currency=body.currency,
            leverage=body.leverage,
            nickname=body.nickname,
            trading_password=body.trading_password,
            creation_key=idempotency_key,
            ip=client_ip(request),
        )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Conflict creating account, please retry")
    return account_out(acct, get_balance(db, acct.id))


@router.get("/accounts", response_model=list[AccountOut])
def list_accounts(include_archived: bool = False, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    q = select(TradingAccount).where(TradingAccount.user_id == user.id).order_by(TradingAccount.created_at.desc())
    if not include_archived:
        q = q.where(TradingAccount.status != "archived")
    accounts = list(db.scalars(q).unique())
    balances = balances_for(db, [a.id for a in accounts])
    return [account_out(a, balances[a.id]) for a in accounts]


@router.get("/accounts/{account_id}", response_model=AccountOut)
def get_account(account_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    acct = _owned(db, user, account_id)
    return account_out(acct, get_balance(db, acct.id))


@router.patch("/accounts/{account_id}", response_model=AccountOut)
def patch_account(
    account_id: uuid.UUID,
    body: AccountPatchIn,
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    acct = _owned(db, user, account_id)
    if acct.status == "archived":
        raise HTTPException(409, "Account is archived")
    changed: list[str] = []
    if body.nickname is not None:
        acct.nickname = body.nickname or None
        changed.append("nickname")
    if body.new_trading_password is not None:
        acct.trading_password_hash = hash_password(body.new_trading_password)
        changed.append("trading_password")  # value itself is never logged
    if changed:
        audit(db, actor_id=user.id, action="account.update", entity="trading_account", entity_id=str(acct.id), meta={"fields": changed}, ip=client_ip(request))
        db.commit()
    return account_out(acct, get_balance(db, acct.id))


@router.post("/accounts/{account_id}/archive", response_model=AccountOut)
def archive_account(account_id: uuid.UUID, request: Request, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    acct = _owned(db, user, account_id)
    if acct.status != "archived":
        acct.status = "archived"
        acct.archived_at = utcnow()
        audit(db, actor_id=user.id, action="account.archive", entity="trading_account", entity_id=str(acct.id), ip=client_ip(request))
        db.commit()
    return account_out(acct, get_balance(db, acct.id))


def _entries(db: Session, q, limit: int, offset: int) -> list[LedgerEntryOut]:
    rows = db.scalars(q.order_by(LedgerEntry.id.desc()).limit(limit).offset(offset))
    return [ledger_out(e) for e in rows]


@router.get("/accounts/{account_id}/transactions", response_model=list[LedgerEntryOut])
@router.get("/accounts/{account_id}/ledger", response_model=list[LedgerEntryOut])
def account_ledger(
    account_id: uuid.UUID,
    limit: int = 50,
    offset: int = 0,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    acct = _owned(db, user, account_id)
    limit = max(1, min(limit, 200))
    return _entries(db, select(LedgerEntry).where(LedgerEntry.account_id == acct.id), limit, max(0, offset))


@router.get("/transactions", response_model=list[LedgerEntryOut])
def all_transactions(limit: int = 50, offset: int = 0, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    limit = max(1, min(limit, 200))
    q = select(LedgerEntry).join(TradingAccount, TradingAccount.id == LedgerEntry.account_id).where(TradingAccount.user_id == user.id)
    return _entries(db, q, limit, max(0, offset))
