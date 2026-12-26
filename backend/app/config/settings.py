import os
from datetime import timedelta
from urllib.parse import quote_plus

from dotenv import load_dotenv

# Base directories
CONFIG_DIR = os.path.abspath(os.path.dirname(__file__))
APP_DIR = os.path.abspath(os.path.join(CONFIG_DIR, ".."))
BACKEND_DIR = os.path.abspath(os.path.join(APP_DIR, ".."))

# Load environment variables from backend/.env if present
load_dotenv(os.path.join(BACKEND_DIR, ".env"))


def _build_mysql_uri() -> str:
    """Build the SQLAlchemy MySQL connection URI from environment variables."""
    explicit_uri = os.getenv("DATABASE_URL")
    if explicit_uri:
        return explicit_uri

    db_host = os.getenv("DB_HOST", "127.0.0.1")
    db_port = os.getenv("DB_PORT", "3306")
    db_name = os.getenv("DB_NAME", "placement_prep_db")
    db_user = os.getenv("DB_USER", "root")
    db_password = quote_plus(os.getenv("DB_PASSWORD", ""))

    return f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}?charset=utf8mb4"


def _parse_cors_origins() -> list[str]:
    """Parse comma-separated CORS origins from the environment."""
    raw = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class BaseConfig:
    """Shared base configuration for the Flask backend."""

    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_HOURS", "24"))
    )
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

    SQLALCHEMY_DATABASE_URI = _build_mysql_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
    }

    UPLOAD_FOLDER = os.path.join(APP_DIR, "uploads")
    RESUME_UPLOAD_FOLDER = os.path.join(UPLOAD_FOLDER, "resumes")
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH_MB", "5")) * 1024 * 1024
    ALLOWED_RESUME_EXTENSIONS = {"pdf", "doc", "docx"}

    CORS_ORIGINS = _parse_cors_origins()
    JSON_SORT_KEYS = False

    READINESS_WEIGHTS = {
        "dsa": float(os.getenv("READINESS_WEIGHT_DSA", "30.0")),
        "projects": float(os.getenv("READINESS_WEIGHT_PROJECTS", "20.0")),
        "skills": float(os.getenv("READINESS_WEIGHT_SKILLS", "15.0")),
        "interviews": float(os.getenv("READINESS_WEIGHT_INTERVIEWS", "15.0")),
        "aptitude": float(os.getenv("READINESS_WEIGHT_APTITUDE", "10.0")),
        "goals": float(os.getenv("READINESS_WEIGHT_GOALS", "10.0")),
    }

    # Google Gemini AI Configuration (backend-only; never exposed to frontend)
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"
    GEMINI_TIMEOUT_SECONDS = int(os.getenv("GEMINI_TIMEOUT_SECONDS", "60"))

    # Weekly Aptitude Challenge & Optional AI Generator
    AI_PROVIDER = os.getenv("AI_PROVIDER", "auto").strip().lower()
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
    AI_API_KEY = os.getenv("AI_API_KEY", "").strip()
    AI_MODEL = os.getenv("AI_MODEL", "").strip()
    ENABLE_WEEKLY_CHALLENGE_SCHEDULER = (
        os.getenv("ENABLE_WEEKLY_CHALLENGE_SCHEDULER", "true").strip().lower() == "true"
    )


class DevelopmentConfig(BaseConfig):
    """Development environment configuration."""

    DEBUG = True
    TESTING = False


class ProductionConfig(BaseConfig):
    """Production environment configuration."""

    DEBUG = False
    TESTING = False


class TestingConfig(BaseConfig):
    """Testing environment configuration."""

    TESTING = True
    DEBUG = True
    SECRET_KEY = os.getenv("SECRET_KEY") or "test-flask-secret-key"
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or "test-jwt-secret-key"
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")
    SQLALCHEMY_ENGINE_OPTIONS = {}


CONFIG_MAP = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}


def get_config(config_name: str | None = None):
    """Return the configuration class matching the active environment."""
    env = (config_name or os.getenv("FLASK_ENV") or "development").lower()
    return CONFIG_MAP.get(env, DevelopmentConfig)
