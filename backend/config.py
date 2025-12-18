from pydantic_settings import BaseSettings, SettingsConfigDict
from dataclasses import dataclass
from pathlib import Path

class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.
    """
    DATABASE_URL: str = "sqlite:///../database/traffic.db"
    UPLOAD_DIR: str = "../uploads"
    
    # SMTP Settings (Conceptual for now)
    SMTP_SERVER: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "your-email@gmail.com"
    SMTP_PASSWORD: str = "your-app-password"
    
    # Security
    SECRET_KEY: str = "your-secret-key-keep-it-safe"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # AI Agent
    OPENAI_API_KEY: str = "your-openai-api-key"
    
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

@dataclass(frozen=True)
class AppConfig:
    """
    Immutable application configuration object.
    """
    settings: Settings
    base_path: Path
    upload_path: Path

def get_config() -> AppConfig:
    """
    Initializes and returns the application configuration.
    """
    settings = Settings()
    base_path = Path(__file__).parent.parent
    upload_path = (base_path / "uploads").resolve()
    
    # Ensure upload directory exists
    upload_path.mkdir(parents=True, exist_ok=True)
    
    return AppConfig(
        settings=settings,
        base_path=base_path,
        upload_path=upload_path
    )

config = get_config()
