from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..db import get_db
from ..deps import client_ip, get_mt5_account
from ..models import Mt5Session, TradingAccount, utcnow
from ..schemas import AccountOut, BalanceOut, Mt5AuthIn, Mt5AuthOut, account_out
from ..security import burn_verify, hash_token, new_token, verify_password
from ..services.audit import audit
from ..services.ledger import get_balance

router = APIRouter(prefix="/mt5", tags=["mt5"])


def _fail() -> HTTPException:
    return HTTPException(401, "Invalid account credentials")


@router.post("/auth", response_model=Mt5AuthOut)
def mt5_auth(body: Mt5AuthIn, request: Request, db: Session = Depends(get_db)):
    """Authenticates an EXISTING account. Never creates one."""
    acct = db.scalar(select(TradingAccount).where(TradingAccount.login == body.login))
    if acct is None:
        burn_verify(body.password)
        raise _fail()
    ok = (
        verify_password(acct.trading_password_hash, body.password)
        and acct.broker.name == body.broker
        and acct.server.name == body.server
        and acct.status == "active"
    )
    if not ok:
        audit(db, actor_id=None, action="mt5.login_failed", entity="trading_account", entity_id=str(acct.id), ip=client_ip(request))
        db.commit()
        raise _fail()

    token = new_token()
    expires = utcnow() + timedelta(hours=settings.mt5_session_ttl_hours)
    db.add(Mt5Session(account_id=acct.id, token_hash=hash_token(token), expires_at=expires))
    audit(db, actor_id=None, action="mt5.login", entity="trading_account", entity_id=str(acct.id), ip=client_ip(request))
    db.commit()
    return Mt5AuthOut(token=token, expires_at=expires, account=account_out(acct, get_balance(db, acct.id)))


@router.get("/account", response_model=AccountOut)
def mt5_account(acct: TradingAccount = Depends(get_mt5_account), db: Session = Depends(get_db)):
    return account_out(acct, get_balance(db, acct.id))


@router.get("/account/balance", response_model=BalanceOut)
def mt5_balance(acct: TradingAccount = Depends(get_mt5_account), db: Session = Depends(get_db)):
    return BalanceOut(account_id=acct.id, currency=acct.currency, balance=get_balance(db, acct.id))
