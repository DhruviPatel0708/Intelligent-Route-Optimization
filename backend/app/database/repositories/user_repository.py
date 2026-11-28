
from typing import Optional

from backend.app.database.connection import users_collection


# =========================================================
# FIND USER BY EMAIL
# =========================================================

def find_user_by_email(email: str) -> Optional[dict]:
    return users_collection.find_one(
        {
            "email": email.strip().lower()
        }
    )


# =========================================================
# FIND USER BY PHONE
# =========================================================

def find_user_by_phone(phone: str) -> Optional[dict]:
    return users_collection.find_one(
        {
            "phone": phone.strip()
        }
    )


# =========================================================
# CREATE USER
# =========================================================

def create_user(user_data: dict) -> dict:
    result = users_collection.insert_one(user_data)

    user_data["_id"] = result.inserted_id

    return user_data


# =========================================================
# UPDATE USER PROFILE
# =========================================================

def update_user_profile(
    user_id: str,
    profile_data: dict,
):
    """
    Update an existing user's profile.
    Returns MongoDB UpdateResult.
    """

    result = users_collection.update_one(
        {
            "user_id": user_id
        },
        {
            "$set": {
                "full_name": profile_data["full_name"],
                "email": profile_data["email"],
                "phone": profile_data["phone"],
            }
        },
    )

    return result


# =========================================================
# UPDATE USER PASSWORD
# =========================================================

def update_user_password(
    user_id: str,
    password_hash: str,
):
    """
    Update an existing user's password hash.
    Returns MongoDB UpdateResult.
    """

    result = users_collection.update_one(
        {
            "user_id": user_id
        },
        {
            "$set": {
                "password_hash": password_hash,
            }
        },
    )

    return result
