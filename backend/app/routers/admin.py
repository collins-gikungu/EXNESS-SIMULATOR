import uuid
from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, model_validator
from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import client_ip, require_admin
from ..models import AuditLog, LedgerEntry, TradingAccount, User
from ..schemas import AccountOut, LedgerEntryOut, account_out, ledger_out
from ..services import ledger
from ..services.audit import audit

router = APIRouter(prefix="/admin", tags=["admin"])


# ---------- schemas ----------
class FundingIn(BaseModel):
    account_id: uuid.UUID
    amount: Decimal = Field(gt=0, max_digits=20, decimal_places=8)
    reason: str = Field(min_length=5, max_length=500)
    idempotency_key: str = Field(min_length=8, max_length=100)


class AdjustIn(BaseModel):
    """Signed amount: positive adds, negative removes."""

    account_id: uuid.UUID
    amount: Decimal = Field(max_digits=20, decimal_places=8)
    reason: str = Field(min_length=5, max_length=500)
    idempotency_key: str = Field(min_length=8, max_length=100)

    @model_validator(mode="after")
    def _non_zero(self):
        if self.amount == 0:
            raise ValueError("amount must not be zero")
        return self


class FundingOut(BaseModel):
    entry: LedgerEntryOut
    balance: Decimal
    replayed: bool


class StatusChangeIn(BaseModel):
    reason: str = Field(min_length=5, max_length=500)


class AdminUserOut(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    status: str
    created_at: datetime


class AdminAccountOut(AccountOut):
    owner_id: uuid.UUID
    owner_email: str


class AuditOut(BaseModel):
    id: int
    actor_id: uuid.UUID | None
    action: str
    entity: str
    entity_id: str | None
    meta: dict
    ip: str | None
    created_at: datetime


class AdminDashboardOut(BaseModel):
    users: int
    accounts_by_status: dict[str, int]
    total_virtual_balance: Decimal
    ledger_entries: int


# ---------- helpers ----------
def _page(limit: int, offset: int) -> tuple[int, int]:
    return max(1, min(limit, 200)), max(0, offset)


def _fund(db: Session, admin: User, request: Request, body, entry_type: str, signed: Decimal) -> FundingOut:
    acct = db.get(TradingAccount, body.account_id)
    if acct is None:
        raise HTTPException(404, "Account not found")
    if acct.status == "archived":
        raise HTTPException(409, "Account is archived")
    try:
        entry, created = ledger.append_entry(
            db,
            account_id=acct.id,
            entry_type=entry_type,
            amount=signed,
            reason=body.reason,
            idempotency_key=body.idempotency_key,
            actor_id=admin.id,
        )
    except ledger.InsufficientFunds:
        db.rollback()
        raise HTTPException(409, "Operation would make the balance negative")
    if not created and (entry.amount != signed or entry.entry_type != entry_type):
        db.rollback()
        raise HTTPException(409, "Idempotency key already used for a different operation")
    if created:
        audit(
            db,
            actor_id=admin.id,
            action=f"funding.{entry_type.lower()}",
            entity="trading_account",
            entity_id=str(acct.id),
            meta={"amount": str(signed), "reason": body.reason, "ledger_entry_id": entry.id, "login": acct.login},
            ip=client_ip(request),
        )
    db.commit()
    return FundingOut(entry=ledger_out(entry), balance=ledger.get_balance(db, acct.id), replayed=not created)


# ---------- dashboard ----------
@router.get("/dashboard", response_model=AdminDashboardOut)
def dashboard(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    by_status = dict(db.execute(select(TradingAccount.status, func.count()).group_by(TradingAccount.status)).all())
    total = db.scalar(select(func.coalesce(func.sum(LedgerEntry.amount), 0)))
    return AdminDashboardOut(
        users=db.scalar(select(func.count()).select_from(User)),
        accounts_by_status=by_status,
        total_virtual_balance=Decimal(total),
        ledger_entries=db.scalar(select(func.count()).select_from(LedgerEntry)),
    )


# ---------- customers ----------
@router.get("/users", response_model=list[AdminUserOut])
def users(q: str | None = None, limit: int = 50, offset: int = 0, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    limit, offset = _page(limit, offset)
    stmt = select(User).order_by(User.created_at.desc())
    if q:
        like = f"%{q.lower()}%"
        stmt = stmt.where(or_(func.lower(User.email).like(like), func.lower(User.full_name).like(like)))
    return [
        AdminUserOut(id=u.id, email=u.email, full_name=u.full_name, role=u.role, status=u.status, created_at=u.created_at)
        for u in db.scalars(stmt.limit(limit).offset(offset))
    ]


# ---------- trading accounts ----------
@router.get("/accounts", response_model=list[AdminAccountOut])
def accounts(q: str | None = None, status: str | None = None, limit: int = 50, offset: int = 0, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    limit, offset = _page(limit, offset)
    stmt = select(TradingAccount, User).join(User, User.id == TradingAccount.user_id).order_by(TradingAccount.created_at.desc())
    if status:
        stmt = stmt.where(TradingAccount.status == status)
    if q:
        like = f"%{q.lower()}%"
        stmt = stmt.where(
            or_(
                cast(TradingAccount.login, String).like(f"%{q}%"),
                func.lower(func.coalesce(TradingAccount.nickname, "")).like(like),
                func.lower(User.email).like(like),
            )
        )
    rows = db.execute(stmt.limit(limit).offset(offset)).unique().all()
    balances = ledger.balances_for(db, [a.id for a, _u in rows])
    return [
        AdminAccountOut(**account_out(a, balances[a.id]).model_dump(), owner_id=u.id, owner_email=u.email) for a, u in rows
    ]


def _set_status(db: Session, admin: User, request: Request, account_id: uuid.UUID, new: str, reason: str) -> AccountOut:
    acct = db.get(TradingAccount, account_id)
    if acct is None:
        raise HTTPException(404, "Account not found")
    if acct.status == "archived":
        raise HTTPException(409, "Archived accounts cannot change status")
    old = acct.status
    if old != new:
        acct.status = new
        audit(
            db,
            actor_id=admin.id,
            action=f"account.{'suspend' if new == 'suspended' else 'reactivate'}",
            entity="trading_account",
            entity_id=str(acct.id),
            meta={"from": old, "to": new, "reason": reason},
            ip=client_ip(request),
        )
        db.commit()
    return account_out(acct, ledger.get_balance(db, acct.id))


@router.post("/accounts/{account_id}/suspend", response_model=AccountOut)
def suspend(account_id: uuid.UUID, body: StatusChangeIn, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return _set_status(db, admin, request, account_id, "suspended", body.reason)


@router.post("/accounts/{account_id}/reactivate", response_model=AccountOut)
def reactivate(account_id: uuid.UUID, body: StatusChangeIn, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return _set_status(db, admin, request, account_id, "active", body.reason)


@router.get("/accounts/{account_id}/ledger", response_model=list[LedgerEntryOut])
def account_ledger(account_id: uuid.UUID, limit: int = 50, offset: int = 0, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    limit, offset = _page(limit, offset)
    stmt = select(LedgerEntry).where(LedgerEntry.account_id == account_id).order_by(LedgerEntry.id.desc()).limit(limit).offset(offset)
    return [ledger_out(e) for e in db.scalars(stmt)]


# ---------- virtual funding (append-only ledger) ----------
@router.post("/funding/credit", response_model=FundingOut)
def credit(body: FundingIn, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return _fund(db, admin, request, body, ledger.ADMIN_CREDIT, body.amount)


@router.post("/funding/debit", response_model=FundingOut)
def debit(body: FundingIn, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return _fund(db, admin, request, body, ledger.ADMIN_DEBIT, -body.amount)


@router.post("/funding/adjust", response_model=FundingOut)
def adjust(body: AdjustIn, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return _fund(db, admin, request, body, ledger.ADMIN_ADJUSTMENT, body.amount)


# ---------- audit ----------
@router.get("/audit-logs", response_model=list[AuditOut])
def audit_logs(action: str | None = None, actor_id: uuid.UUID | None = None, limit: int = 50, offset: int = 0, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    limit, offset = _page(limit, offset)
    stmt = select(AuditLog).order_by(AuditLog.id.desc())
    if action:
        stmt = stmt.where(AuditLog.action == action)
    if actor_id:
        stmt = stmt.where(AuditLog.actor_id == actor_id)
    return [
        AuditOut(id=a.id, actor_id=a.actor_id, action=a.action, entity=a.entity, entity_id=a.entity_id, meta=a.meta, ip=a.ip, created_at=a.created_at)
        for a in db.scalars(stmt.limit(limit).offset(offset))
    ]
