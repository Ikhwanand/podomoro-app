from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings."""

    # App Info
    APP_NAME: str = "PomoVision API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    # Vision Detection Settings
    FACE_DETECTION_CONFIDENCE: float = 0.5
    POSE_DETECTION_CONFIDENCE: float = 0.5
    PHONE_CONFIDENCE: float = 0.4  # Lower threshold for phone detection

    # Thresholds (in seconds)
    FACE_ABSENT_THRESHOLD: float = 3.0  # Warning after 3 seconds no face
    STANDING_THRESHOLD: float = 2.0  # Warning after 2 seconds standing

    class Config:
        env_file = ".env"
        extra = "allow"


settings = Settings()
