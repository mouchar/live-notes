"""Application configuration module."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Application
    secret_key: str = "dev-secret-key-change-in-production-min-32-chars"
    database_url: str = "sqlite:///./data/notes.db"

    # JWT
    jwt_algorithm: str = "HS256"
    jwt_expire_days: int = 7  # 1 week per FR-004

    # OAuth - GitHub
    github_client_id: str | None = None
    github_client_secret: str | None = None

    # OAuth - Google
    google_client_id: str | None = None
    google_client_secret: str | None = None

    # URLs
    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:3000"

    @property
    def github_enabled(self) -> bool:
        """Check if GitHub OAuth is configured."""
        return bool(self.github_client_id and self.github_client_secret)

    @property
    def google_enabled(self) -> bool:
        """Check if Google OAuth is configured."""
        return bool(self.google_client_id and self.google_client_secret)


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
