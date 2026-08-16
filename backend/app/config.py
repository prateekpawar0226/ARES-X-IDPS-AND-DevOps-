"""ARES-X IDPS - Application Configuration"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load .env file
load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application settings driven by environment variables."""
    APP_ENV: str = "development"
    APP_NAME: str = "ARES-X IDPS"
    APP_VERSION: str = "1.0.0"

    # Database
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'data' / 'aresx.db'}"

    # JWT
    JWT_SECRET: str = "change-this-to-a-strong-random-secret"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Security
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    RATE_LIMIT: str = "100/minute"
    MAX_UPLOAD_SIZE_MB: int = 50

    # Features
    LITE_MODE: bool = True
    DEMO_MODE_ENABLED: bool = True
    DEMO_EVENT_INTERVAL_SECONDS: int = 3

    # Retention
    EVENT_RETENTION_DAYS: int = 7
    ALERT_RETENTION_DAYS: int = 30
    AUDIT_RETENTION_DAYS: int = 90

    # Server
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    DEBUG: bool = True

    # Default admin
    DEFAULT_ADMIN_USERNAME: str = "admin"
    DEFAULT_ADMIN_PASSWORD: str = "AresX@2024!Secure"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

# Ensure data directory exists
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

UPLOAD_DIR = BASE_DIR / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
