
from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from backend.app.database.connection import (
    notifications_collection,
)


# ============================================================
# CREATE NOTIFICATION
# ============================================================

def create_notification(
    user_id: str,
    title: str,
    message: str,
    category: str,
    related_order_id: Optional[str] = None,
) -> dict:
    """
    Create a notification for a specific customer.
    """

    notification_data = {
        "notification_id": str(uuid4()),
        "user_id": user_id,
        "title": title.strip(),
        "message": message.strip(),
        "category": category.upper(),
        "related_order_id": related_order_id,
        "is_read": False,
        "created_at": datetime.now(timezone.utc),
    }

    notifications_collection.insert_one(
        notification_data
    )

    notification_data.pop("_id", None)

    return notification_data


# ============================================================
# GET CUSTOMER NOTIFICATIONS
# ============================================================

def get_notifications_for_customer(
    user_id: str,
    unread_only: bool = False,
) -> list[dict]:
    """
    Retrieve notifications belonging to one customer.
    """

    query = {
        "user_id": user_id,
    }

    if unread_only:
        query["is_read"] = False

    notifications = list(
        notifications_collection.find(
            query,
            {"_id": 0},
        ).sort("created_at", -1)
    )

    return notifications


# ============================================================
# COUNT UNREAD NOTIFICATIONS
# ============================================================

def get_unread_notification_count(
    user_id: str,
) -> int:
    """
    Return unread notification count for one customer.
    """

    return notifications_collection.count_documents(
        {
            "user_id": user_id,
            "is_read": False,
        }
    )


# ============================================================
# MARK SINGLE NOTIFICATION AS READ
# ============================================================

def mark_notification_as_read(
    notification_id: str,
    user_id: str,
) -> bool:
    """
    Mark a notification as read only if it belongs
    to the authenticated customer.
    """

    result = notifications_collection.update_one(
        {
            "notification_id": notification_id,
            "user_id": user_id,
        },
        {
            "$set": {
                "is_read": True,
            }
        },
    )

    return result.matched_count == 1


# ============================================================
# MARK ALL NOTIFICATIONS AS READ
# ============================================================

def mark_all_notifications_as_read(
    user_id: str,
) -> int:
    """
    Mark all unread notifications belonging to
    one customer as read.
    """

    result = notifications_collection.update_many(
        {
            "user_id": user_id,
            "is_read": False,
        },
        {
            "$set": {
                "is_read": True,
            }
        },
    )

    return result.modified_count


# ============================================================
# DELETE SINGLE NOTIFICATION
# ============================================================

def delete_notification(
    notification_id: str,
    user_id: str,
) -> bool:
    """
    Delete a notification only if it belongs
    to the authenticated customer.
    """

    result = notifications_collection.delete_one(
        {
            "notification_id": notification_id,
            "user_id": user_id,
        }
    )

    return result.deleted_count == 1


# ============================================================
# DELETE ALL CUSTOMER NOTIFICATIONS
# ============================================================

def delete_all_customer_notifications(
    user_id: str,
) -> int:
    """
    Delete all notifications belonging to one customer.
    """

    result = notifications_collection.delete_many(
        {
            "user_id": user_id,
        }
    )

    return result.deleted_count
