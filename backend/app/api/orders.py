
import logging

from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.core.dependencies import get_current_user
from backend.app.core.database import get_database

from backend.app.database.connection import (
    orders_collection,
    vehicles_collection,
    routes_collection,
)

from backend.app.database.repositories.order_repository import (
    create_order,
    find_order_by_id,
    get_all_orders,
    get_orders_for_customer,
    update_order,
    delete_order,
)

from backend.app.database.repositories.notification_repository import (
    create_notification,
)

from backend.app.schemas.order import OrderCreate, OrderUpdate


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/orders", tags=["Orders"])


# ============================================================
# CUSTOMER NOTIFICATION HELPER
# ============================================================

def notify_customer(
    customer_user_id: str | None,
    title: str,
    message: str,
    category: str,
    order_id: str,
) -> None:
    """
    Create a notification for the customer who owns the order.

    Notification failures are logged without interrupting
    the original order operation.
    """

    if not customer_user_id:
        return

    try:
        create_notification(
            user_id=customer_user_id,
            title=title,
            message=message,
            category=category,
            related_order_id=order_id,
        )

    except Exception:
        logger.exception(
            "Failed to create customer notification for order %s",
            order_id,
        )


# ============================================================
# ORDER STATUS NOTIFICATION MESSAGES
# ============================================================

ORDER_STATUS_NOTIFICATIONS = {
    "ASSIGNED": {
        "title": "Driver Assigned",
        "message": "A driver has been assigned to your order.",
        "category": "DELIVERY",
    },

    "IN_TRANSIT": {
        "title": "Order Dispatched",
        "message": "Your order is on its way.",
        "category": "DELIVERY",
    },

    "DELIVERED": {
        "title": "Order Delivered",
        "message": "Your order has been delivered successfully.",
        "category": "DELIVERY",
    },

    "FAILED": {
        "title": "Delivery Attempt Failed",
        "message": "We could not complete your delivery.",
        "category": "DELIVERY",
    },

    "CANCELLED": {
        "title": "Order Cancelled",
        "message": "Your order has been cancelled.",
        "category": "ORDER",
    },
}


# ============================================================
# DRIVER ORDER ACCESS
# ============================================================

def get_driver_order_ids(user_id: str) -> set[str]:
    """Return order IDs from routes assigned to this driver."""

    vehicles = vehicles_collection.find(
        {"driver_id": user_id},
        {"_id": 0, "vehicle_id": 1},
    )

    vehicle_ids = [
        vehicle["vehicle_id"]
        for vehicle in vehicles
        if vehicle.get("vehicle_id")
    ]

    if not vehicle_ids:
        return set()

    assigned_routes = routes_collection.find(
        {"vehicle_id": {"$in": vehicle_ids}},
        {"_id": 0, "stops.order_id": 1},
    )

    order_ids = set()

    for route in assigned_routes:
        for stop in route.get("stops", []):
            order_id = stop.get("order_id")

            if order_id:
                order_ids.add(order_id)

    return order_ids


# ============================================================
# ORDER AUTHORIZATION
# ============================================================

def ensure_order_access(order: dict, current_user: dict) -> None:
    """Verify that the user is allowed to access this order."""

    role = current_user.get("role")

    if role == "ADMIN":
        return

    if role == "CUSTOMER":
        if order.get("customer_user_id") != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        return

    if role == "DRIVER":
        assigned_order_ids = get_driver_order_ids(
            current_user["user_id"]
        )

        if order.get("order_id") not in assigned_order_ids:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You are not authorized to access orders",
    )


# ============================================================
# ORDER STATUS
# ============================================================

@router.get("/status")
def orders_status():
    return {
        "module": "orders",
        "status": "ready",
    }


# ============================================================
# CREATE ORDER
# ============================================================

@router.post("", status_code=status.HTTP_201_CREATED)
def create_new_order(
    data: OrderCreate,
    current_user: dict = Depends(get_current_user),
):
    role = current_user.get("role")

    if role not in ["ADMIN", "CUSTOMER"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators and customers can create orders",
        )

    # Check whether the order ID already exists.
    existing_order = find_order_by_id(data.order_id)

    if existing_order:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Order already exists",
        )

    order_data = data.model_dump()

    # CUSTOMER ORDER CREATION
    if role == "CUSTOMER":

        # Assign the authenticated customer as the order owner.
        order_data["customer_user_id"] = current_user["user_id"]

        # Use the customer's registered name.
        order_data["customer_name"] = current_user.get(
            "full_name",
            order_data["customer_name"],
        )

        # Customers cannot choose delivery status or attempts.
        order_data["status"] = "PENDING"
        order_data["delivery_attempts"] = 0

    # ADMIN ORDER CREATION
    elif role == "ADMIN":

        owner_id = order_data.get("customer_user_id")

        if owner_id:

            db = get_database()

            customer = db.users.find_one(
                {
                    "user_id": owner_id,
                    "role": "CUSTOMER",
                    "is_active": {"$ne": False},
                },
                {"_id": 0, "user_id": 1},
            )

            if not customer:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="The specified customer account was not found",
                )

    # Insert order and handle duplicate IDs safely.
    try:

        created_order = create_order(order_data)

    except ValueError:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Order with this ID already exists",
        )

    created_order.pop("_id", None)

    # ========================================================
    # AUTOMATIC CUSTOMER NOTIFICATION
    # ========================================================

    customer_user_id = created_order.get("customer_user_id")

    if customer_user_id:

        if role == "CUSTOMER":

            notification_title = "Order Placed Successfully"

            notification_message = (
                "Your order has been placed successfully."
            )

        else:

            notification_title = "New Order Created"

            notification_message = (
                "A new order has been created for you."
            )

        notify_customer(
            customer_user_id=customer_user_id,
            title=notification_title,
            message=notification_message,
            category="ORDER",
            order_id=created_order["order_id"],
        )

    return {
        "message": "Order created successfully",
        "order": created_order,
    }


# ============================================================
# GET ORDERS
# ============================================================

@router.get("")
def get_orders(
    current_user: dict = Depends(get_current_user),
):

    role = current_user.get("role")

    if role == "ADMIN":

        orders = get_all_orders()

    elif role == "CUSTOMER":

        # Customers can only see their own orders.
        orders = get_orders_for_customer(
            current_user["user_id"]
        )

    elif role == "DRIVER":

        assigned_order_ids = list(
            get_driver_order_ids(current_user["user_id"])
        )

        orders = list(
            orders_collection.find(
                {"order_id": {"$in": assigned_order_ids}},
                {"_id": 0},
            )
        )

    else:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access orders",
        )

    return {
        "count": len(orders),
        "orders": orders,
    }


# ============================================================
# GET ORDER BY ID
# ============================================================

@router.get("/{order_id}")
def get_order(
    order_id: str,
    current_user: dict = Depends(get_current_user),
):

    order = find_order_by_id(order_id)

    if not order:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    ensure_order_access(order, current_user)

    order.pop("_id", None)

    return order


# ============================================================
# UPDATE ORDER
# ============================================================

@router.patch("/{order_id}")
def update_existing_order(
    order_id: str,
    data: OrderUpdate,
    current_user: dict = Depends(get_current_user),
):

    role = current_user.get("role")

    # Customers cannot modify orders.
    if role == "CUSTOMER":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customers cannot modify orders",
        )

    if role not in ["ADMIN", "DRIVER"]:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update orders",
        )

    existing_order = find_order_by_id(order_id)

    if not existing_order:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Verify order ownership or driver assignment.
    ensure_order_access(existing_order, current_user)

    # Include only fields explicitly provided in the request.
    update_data = data.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    if not update_data:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided",
        )

    # DRIVER PERMISSIONS
    if role == "DRIVER":

        # Drivers may only update delivery status.
        if set(update_data.keys()) != {"status"}:

            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Drivers can only update delivery status",
            )

        allowed_driver_statuses = {
            "IN_TRANSIT",
            "DELIVERED",
            "FAILED",
        }

        if update_data["status"] not in allowed_driver_statuses:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid delivery status for driver",
            )

    # Capture previous status before updating.
    previous_status = str(
        existing_order.get("status", "")
    ).upper()

    requested_status = update_data.get("status")

    # Update the actual order.
    updated_order = update_order(
        order_id,
        update_data,
    )

    if not updated_order:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order could not be updated",
        )

    # ========================================================
    # AUTOMATIC STATUS CHANGE NOTIFICATION
    # ========================================================

    if requested_status is not None:

        new_status = str(requested_status).upper()

        # Generate a notification only when the status changes.
        if new_status != previous_status:

            notification_details = ORDER_STATUS_NOTIFICATIONS.get(
                new_status
            )

            if notification_details:

                notify_customer(
                    customer_user_id=existing_order.get(
                        "customer_user_id"
                    ),
                    title=notification_details["title"],
                    message=notification_details["message"],
                    category=notification_details["category"],
                    order_id=order_id,
                )

    updated_order.pop("_id", None)

    return {
        "message": "Order updated successfully",
        "order": updated_order,
    }


# ============================================================
# DELETE ORDER
# ============================================================

@router.delete("/{order_id}")
def remove_order(
    order_id: str,
    current_user: dict = Depends(get_current_user),
):

    if current_user.get("role") != "ADMIN":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can delete orders",
        )

    existing_order = find_order_by_id(order_id)

    if not existing_order:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    deleted = delete_order(order_id)

    if not deleted:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order could not be deleted",
        )

    return {
        "message": "Order deleted successfully",
        "order_id": order_id,
    }
