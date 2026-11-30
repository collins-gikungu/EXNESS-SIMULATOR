from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import accounts, admin, customer, mt5

app = FastAPI(
    title="Exness Simulator - Broker API",
    description="Independent trading simulator. Not affiliated with or endorsed by Exness or MetaQuotes. "
    "All accounts, trades and balances are simulated.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PREFIX = "/api/v1"
app.include_router(customer.router, prefix=PREFIX)
app.include_router(accounts.router, prefix=PREFIX)
app.include_router(admin.router, prefix=PREFIX)
app.include_router(mt5.router, prefix=PREFIX)


@app.get("/health")
def health():
    return {"status": "ok", "broker": settings.broker_name, "server": settings.server_name, "environment": settings.environment}
