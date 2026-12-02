"""Configuración (pydantic-settings): se lee de variables de entorno o del archivo .env."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Orígenes que pueden llamar a la API desde el navegador, separados por comas
    cors_origins: str = "http://localhost:5173"
    max_file_mb: int = 20
    pbkdf2_iterations: int = 600_000
    # Peticiones permitidas por IP (sintaxis de slowapi: "30/minute", "100/hour"...)
    rate_limit: str = "30/minute"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def max_file_bytes(self) -> int:
        return self.max_file_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
