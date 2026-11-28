
from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.core.dependencies import get_current_user

from backend.app.database.repositories.notification_repository import (
    get_notifications_for_customer,
    get_unread_notification_count,
    mark_notification_as_read,
    mark_all_notifications_as_read,
    delete_notification,
    delete_all_customer_notifications,
)


router = APIRouter(
    prefix="/api/notifications",
    tags=["Customer Notifications"],
)


# ============================================================
# CUSTOMER AUTHORIZATION
# ============================================================

def get_customer_user_id(current_user: dict) -> str:
    """
    Allow notification access only to authenticated customers.
    """

    if str(current_user.get("role", "")).upper() != "CUSTOMER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can access notifications.",
        )

    user_id = current_user.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Customer identity could not be verified.",
        )

    return user_id


# ============================================================
# GET CUSTOMER NOTIFICATIONS
# ============================================================

@router.get("")
def get_customer_notifications(
    unread_only: bool = Query(
        default=False,
        description="Return only unread notifications when true.",
    ),
    current_user: dict = Depends(get_current_user),
):
    """
    Return notifications belonging only to the authenticated customer.
    """

    user_id = get_customer_user_id(current_user)

    notifications = get_notifications_for_customer(
        user_id=user_id,
        unread_only=unread_only,
    )

    unread_count = get_unread_notification_count(user_id)

    return {
        "success": True,
        "count": len(notifications),
        "unread_count": unread_count,
        "notifications": notifications,
    }


# ============================================================
# GET UNREAD NOTIFICATION COUNT
# ============================================================

@router.get("/unread-count")
def get_customer_unread_count(
    current_user: dict = Depends(get_current_user),
):
    """
    Return the unread notification count for the customer.
    """

    user_id = get_customer_user_id(current_user)

    unread_count = get_unread_notification_count(user_id)

    return {
        "success": True,
        "unread_count": unread_count,
    }


# ============================================================
# MARK ALL NOTIFICATIONS AS READ
# ============================================================

@router.patch("/read-all")
def mark_all_customer_notifications_as_read(
    current_user: dict = Depends(get_current_user),
):
    """
    Mark all notifications belonging to the customer as read.
    """

    user_id = get_customer_user_id(current_user)

    updated_count = mark_all_notifications_as_read(user_id)

    return {
        "success": True,
        "message": "All notifications marked as read.",
        "updated_count": updated_count,
    }


# ============================================================
# MARK ONE NOTIFICATION AS READ
# ============================================================

@router.patch("/{notification_id}/read")
def mark_customer_notification_as_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Mark one notification as read if it belongs to the customer.
    """

    user_id = get_customer_user_id(current_user)

    updated = mark_notification_as_read(
        notification_id=notification_id,
        user_id=user_id,
    )

    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )

    return {
        "success": True,
        "message": "Notification marked as read.",
    }


# ============================================================
# DELETE ALL CUSTOMER NOTIFICATIONS
# ============================================================

@router.delete("")
def delete_all_customer_notifications_endpoint(
    current_user: dict = Depends(get_current_user),
):
    """
    Delete all notifications belonging to the customer.
    """

    user_id = get_customer_user_id(current_user)

    deleted_count = delete_all_customer_notifications(user_id)

    return {
        "success": True,
        "message": "All notifications deleted.",
        "deleted_count": deleted_count,
    }


# ============================================================
# DELETE ONE CUSTOMER NOTIFICATION
# ============================================================

@router.delete("/{notification_id}")
def delete_customer_notification(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Delete one notification only if it belongs to the customer.
    """

    user_id = get_customer_user_id(current_user)

    deleted = delete_notification(
        notification_id=notification_id,
        user_id=user_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )

    return {
        "success": True,
        "message": "Notification deleted successfully.",
    }
