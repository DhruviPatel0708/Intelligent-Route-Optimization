import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]

load_dotenv(PROJECT_ROOT / ".env")

MONGODB_URI = os.getenv("MONGODB_URI")

DATABASE_NAME = os.getenv(
    "DATABASE_NAME",
    "intelligent_route_optimization",
)

if not MONGODB_URI:
    raise ValueError(
        "MONGODB_URI is not configured in the .env file."
    )


# ============================================================
# MONGODB CLIENT
# ============================================================

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=10000,
)

database = client[DATABASE_NAME]


# ============================================================
# DATABASE GETTER
# ============================================================

def get_database():
    """
    Return the MongoDB database instance.
    """
    return database


# ============================================================
# DATABASE CONNECTION TEST
# ============================================================

def test_database_connection() -> bool:
    """
    Test whether MongoDB Atlas is reachable.
    """
    try:
        client.admin.command("ping")
        return True

    except PyMongoError as error:
        print(
            f"MongoDB connection failed: {error}"
        )
        return False


# ============================================================
# DATABASE CONNECTION CHECK
# ============================================================

def check_database_connection() -> bool:
    """
    Check whether MongoDB Atlas is reachable.

    This function is used by main.py
    for the /health endpoint.
    """
    return test_database_connection()


# ============================================================
# CLOSE DATABASE CONNECTION
# ============================================================

def close_database_connection() -> None:
    """
    Close MongoDB connection.
    """
    client.close()