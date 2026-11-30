from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import settings
from ..db import get_db
from ..deps import client_ip, get_current_user
from ..models import TradingAccount, User, UserSession, utcnow
from ..schemas import DashboardOut, LoginIn, RegisterIn, UserOut, account_out
from ..security import burn_verify, hash_password, hash_token, new_token, verify_password
from ..services.audit import audit
from ..services.ledger import balances_for

router = APIRouter(prefix="/customer", tags=["customer"])


def _user_out(u: User) -> UserOut:
    return UserOut(id=u.id, email=u.email, full_name=u.full_name, role=u.role)


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterIn, request: Request, db: Session = Depends(get_db)):
    exists = db.scalar(select(User.id).where(func.lower(User.email) == body.email.lower()))
    if exists:
        raise HTTPException(409, "An account with this email already exists")
    user = User(email=body.email.lower(), password_hash=hash_password(body.password), full_name=body.full_name)
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "An account with this email already exists")
    audit(db, actor_id=user.id, action="customer.register", entity="user", entity_id=str(user.id), ip=client_ip(request))
    db.commit()
    return _user_out(user)


@router.post("/login", response_model=UserOut)
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(func.lower(User.email) == body.email.lower()))
    if user is None:
        burn_verify(body.password)
        raise HTTPException(401, "Invalid email or password")
    if not verify_password(user.password_hash, body.password) or user.status != "active":
        audit(db, actor_id=user.id, action="customer.login_failed", entity="user", entity_id=str(user.id), ip=client_ip(request))
        db.commit()
        raise HTTPException(401, "Invalid email or password")

    token = new_token()
    ttl = timedelta(hours=settings.session_ttl_hours)
    db.add(UserSession(user_id=user.id, token_hash=hash_token(token), expires_at=utcnow() + ttl))
    audit(db, actor_id=user.id, action="customer.login", entity="user", entity_id=str(user.id), ip=client_ip(request))
    db.commit()
    response.set_cookie(
        settings.session_cookie_name,
        token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        max_age=int(ttl.total_seconds()),
        path="/",
    )
    return _user_out(user)


@router.post("/logout", status_code=204)
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(settings.session_cookie_name)
    if token:
        session = db.scalar(select(UserSession).where(UserSession.token_hash == hash_token(token)))
        if session and session.revoked_at is None:
            session.revoked_at = utcnow()
            db.commit()
    response.delete_cookie(settings.session_cookie_name, path="/")


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return _user_out(user)


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    accounts = list(
        db.scalars(
            select(TradingAccount)
            .where(TradingAccount.user_id == user.id, TradingAccount.status != "archived")
            .order_by(TradingAccount.created_at.desc())
        ).unique()
    )
    balances = balances_for(db, [a.id for a in accounts])
    outs = [account_out(a, balances[a.id]) for a in accounts]
    return DashboardOut(total_balance=sum((o.balance for o in outs), start=0), account_count=len(outs), accounts=outs)
