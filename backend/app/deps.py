from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .db import get_db
from .models import Mt5Session, TradingAccount, User, UserSession, utcnow
from .security import hash_token

_bearer = HTTPBearer(auto_error=False)


def client_ip(request: Request) -> str | None:
    return request.client.host if request.client else None


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(settings.session_cookie_name)
    if not token:
        raise HTTPException(401, "Not authenticated")
    session = db.scalar(
        select(UserSession).where(
            UserSession.token_hash == hash_token(token),
            UserSession.expires_at > utcnow(),
            UserSession.revoked_at.is_(None),
        )
    )
    if session is None:
        raise HTTPException(401, "Not authenticated")
    user = db.get(User, session.user_id)
    if user is None or user.status != "active":
        raise HTTPException(401, "Not authenticated")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Administrator access required")
    return user


def get_mt5_account(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer), db: Session = Depends(get_db)
) -> TradingAccount:
    if creds is None:
        raise HTTPException(401, "Not authenticated")
    session = db.scalar(
        select(Mt5Session).where(
            Mt5Session.token_hash == hash_token(creds.credentials),
            Mt5Session.expires_at > utcnow(),
            Mt5Session.revoked_at.is_(None),
        )
    )
    if session is None:
        raise HTTPException(401, "Not authenticated")
    account = db.get(TradingAccount, session.account_id)
    if account is None or account.status != "active":
        raise HTTPException(401, "Not authenticated")
    return account
