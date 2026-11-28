
import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError


# ============================================================
# MONGODB DATABASE CONNECTION
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[3]

ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE, override=True)


# ============================================================
# ENVIRONMENT VARIABLES
# ============================================================

MONGODB_URI = os.getenv("MONGODB_URI")

DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "intelligent_route_optimization",
)


# ============================================================
# VALIDATE CONFIGURATION
# ============================================================

if not MONGODB_URI:
    raise ValueError(
        f"MONGODB_URI is not configured in {ENV_FILE}"
    )


# ============================================================
# MONGODB CLIENT
# ============================================================

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=30000,
    connectTimeoutMS=30000,
    socketTimeoutMS=30000,
)


# ============================================================
# DATABASE
# ============================================================

db = client[DATABASE_NAME]


# ============================================================
# COLLECTIONS
# ============================================================

users_collection = db["users"]

orders_collection = db["orders"]

vehicles_collection = db["vehicles"]

routes_collection = db["routes"]

notifications_collection = db["notifications"]

# Help & Support
support_tickets_collection = db["support_tickets"]

# Emergency Management
emergency_reports_collection = db["emergency_reports"]


# ============================================================
# CONNECTION TEST
# ============================================================

def test_database_connection():

    try:
        client.admin.command("ping")

        print(
            "✅ MongoDB Atlas connection successful"
        )

        print(
            f"✅ Database: {DATABASE_NAME}"
        )

        return True

    except PyMongoError as error:

        print(
            "❌ MongoDB Atlas connection failed"
        )

        print(
            f"Error: {error}"
        )

        return False
