from decimal import Decimal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/exness_simulator"
    session_cookie_name: str = "exs_session"
    session_ttl_hours: int = 12
    mt5_session_ttl_hours: int = 12
    cookie_secure: bool = False
    cors_origins: list[str] = ["http://localhost:3001"]
    broker_name: str = "Exness Simulator"
    server_name: str = "Exness-MT5-Simulator"
    environment: str = "SIMULATED"
    default_starting_balance: Decimal = Decimal("10000.00")


settings = Settings()
