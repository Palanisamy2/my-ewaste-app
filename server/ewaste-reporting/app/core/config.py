from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "eWasteCare API"
    app_version: str = "2.0.0"

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/ewaste_project"

    jwt_secret: str = "dev-insecure-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60

    roboflow_api_key: str = ""
    roboflow_model_url: str = "https://detect.roboflow.com/ewaste-detection-2kxmr/1"
    opencage_api_key: str = ""

    cors_origins: str = "http://localhost:5173,https://my-ewaste-app.vercel.app"
    vercel_preview_regex: str = r"^https://my-ewaste-.*-palanisamy2s-projects\.vercel\.app$"

    upload_dir: Path = Path("uploads")
    max_upload_mb: int = 10

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def normalized_database_url(self) -> str:
        """Ensure postgres:// or postgresql:// URLs use the psycopg3 SQLAlchemy driver."""
        url = self.database_url
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        if url.startswith("postgresql://") and "+psycopg" not in url:
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
