import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, EmailStr, Field

from .models import LedgerEntry, TradingAccount


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=120)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str


class AccountCreateIn(BaseModel):
    account_type: str
    currency: str = "USD"
    leverage: int = Field(ge=1)
    nickname: str | None = Field(default=None, max_length=60)
    trading_password: str = Field(min_length=8, max_length=64)


class AccountPatchIn(BaseModel):
    nickname: str | None = Field(default=None, max_length=60)
    new_trading_password: str | None = Field(default=None, min_length=8, max_length=64)


class AccountOut(BaseModel):
    id: uuid.UUID
    login: int
    nickname: str | None
    account_type: str
    currency: str
    leverage: int
    status: str
    broker: str
    server: str
    environment: str
    balance: Decimal
    created_at: datetime


def account_out(a: TradingAccount, balance: Decimal) -> AccountOut:
    return AccountOut(
        id=a.id,
        login=a.login,
        nickname=a.nickname,
        account_type=a.account_type.slug,
        currency=a.currency,
        leverage=a.leverage,
        status=a.status,
        broker=a.broker.name,
        server=a.server.name,
        environment=a.broker.environment,
        balance=balance,
        created_at=a.created_at,
    )


class LedgerEntryOut(BaseModel):
    id: int
    account_id: uuid.UUID
    entry_type: str
    amount: Decimal
    reason: str
    created_at: datetime


def ledger_out(e: LedgerEntry) -> LedgerEntryOut:
    return LedgerEntryOut(
        id=e.id, account_id=e.account_id, entry_type=e.entry_type, amount=e.amount, reason=e.reason, created_at=e.created_at
    )


class DashboardOut(BaseModel):
    total_balance: Decimal
    account_count: int
    accounts: list[AccountOut]


class Mt5AuthIn(BaseModel):
    broker: str
    server: str
    login: int
    password: str = Field(max_length=128)


class Mt5AuthOut(BaseModel):
    token: str
    expires_at: datetime
    account: AccountOut


class BalanceOut(BaseModel):
    account_id: uuid.UUID
    currency: str
    balance: Decimal
