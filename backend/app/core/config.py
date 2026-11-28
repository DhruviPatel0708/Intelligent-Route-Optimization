import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[3]
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE, override=True)

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "intelligent_route_optimization"
)

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

APP_NAME = "Intelligent Route Optimization"
APP_VERSION = "1.0.0"
DEBUG = True

if not MONGODB_URI:
    raise ValueError(
        f"MONGODB_URI is not configured in {ENV_FILE}"
    )

if not JWT_SECRET_KEY:
    raise ValueError(
        f"JWT_SECRET_KEY is not configured in {ENV_FILE}"
    )