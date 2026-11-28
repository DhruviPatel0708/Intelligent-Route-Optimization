
import logging
from uuid import uuid4
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.app.core.dependencies import (
    get_current_user,
    require_admin,
    require_driver,
)

from backend.app.database.connection import (
    client,
    orders_collection,
    vehicles_collection,
    routes_collection,
)

from backend.app.database.repositories.route_repository import (
    route_repository,
)

from backend.app.database.repositories.notification_repository import (
    create_notification,
)

from backend.services.osrm_service import osrm_service

from algorithm.greedy.multi_vehicle_router import (
    multi_vehicle_router,
)


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api/routes",
    tags=["Routes"],
)


# ============================================================
# CUSTOMER NOTIFICATION HELPERS
# ============================================================

def notify_customer(
    customer_user_id: str | None,
    title: str,
    message: str,
    category: str,
    order_id: str | None = None,
) -> None:
    """
    Create a customer notification.

    Notification failure must not interrupt route operations.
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
            "Failed to create notification for order %s",
            order_id,
        )


def notify_route_customers(
    route: dict,
    title: str,
    message: str,
) -> None:
    """
    Notify customers whose orders are included in a route.
    """

    for stop in route.get("stops", []):

        order_id = stop.get("order_id")

        if not order_id:
            continue

        try:
            order = orders_collection.find_one(
                {"order_id": order_id},
                {
                    "_id": 0,
                    "customer_user_id": 1,
                },
            )

            if not order:
                continue

            notify_customer(
                customer_user_id=order.get("customer_user_id"),
                title=title,
                message=message,
                category="ROUTE",
                order_id=order_id,
            )

        except Exception:
            logger.exception(
                "Failed to process route notification for order %s",
                order_id,
            )


# ============================================================
# REQUEST MODELS
# ============================================================

class RouteOptimizationRequest(BaseModel):
    """Request model for multi-vehicle route optimization."""

    vehicle_ids: list[str] | None = None
    order_ids: list[str] | None = None

    departure_time: str = Field(
        default="09:00",
        pattern=r"^\d{2}:\d{2}$",
    )


class RouteStatusUpdateRequest(BaseModel):
    """Request model for updating route status."""

    status: str = Field(
        ...,
        pattern=r"^(PLANNED|IN_PROGRESS|COMPLETED|CANCELLED)$",
    )


# ============================================================
# VEHICLE STATUS SYNCHRONIZATION
# ============================================================

def validate_vehicle_can_start_route(
    route: dict,
    session,
) -> dict:
    """
    Validate the assigned vehicle inside the transaction.

    Only AVAILABLE and IN_USE vehicles can start a route.
    MAINTENANCE and INACTIVE vehicles are preserved and rejected.
    """

    vehicle_id = route.get("vehicle_id")

    if not vehicle_id:
        raise HTTPException(
            status_code=400,
            detail="Route does not have an assigned vehicle.",
        )

    vehicle = vehicles_collection.find_one(
        {"vehicle_id": vehicle_id},
        {"_id": 0, "status": 1},
        session=session,
    )

    if vehicle is None:
        raise HTTPException(
            status_code=404,
            detail="Assigned vehicle not found.",
        )

    vehicle_status = vehicle.get("status")

    if vehicle_status not in {"AVAILABLE", "IN_USE"}:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot start this route because the vehicle "
                f"status is {vehicle_status}."
            ),
        )

    return vehicle


def synchronize_vehicle_status(
    route: dict,
    new_route_status: str,
    session,
) -> None:
    """
    Synchronize vehicle status inside the same MongoDB
    transaction as the route status update.

    IN_PROGRESS -> IN_USE

    COMPLETED/CANCELLED -> AVAILABLE,
    only when no other IN_PROGRESS route exists.

    MAINTENANCE and INACTIVE statuses are never overwritten.
    """

    vehicle_id = route.get("vehicle_id")
    route_id = route.get("route_id")

    if not vehicle_id:
        raise HTTPException(
            status_code=400,
            detail="Route does not have an assigned vehicle.",
        )

    vehicle = vehicles_collection.find_one(
        {"vehicle_id": vehicle_id},
        {"_id": 0, "status": 1},
        session=session,
    )

    if vehicle is None:
        raise HTTPException(
            status_code=404,
            detail="Assigned vehicle not found.",
        )

    current_vehicle_status = vehicle.get("status")
    now = datetime.now(timezone.utc)

    if new_route_status == "IN_PROGRESS":

        if current_vehicle_status not in {"AVAILABLE", "IN_USE"}:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"Vehicle status is {current_vehicle_status}. "
                    "It cannot be assigned to an active route."
                ),
            )

        result = vehicles_collection.update_one(
            {
                "vehicle_id": vehicle_id,
                "status": current_vehicle_status,
            },
            {
                "$set": {
                    "status": "IN_USE",
                    "updated_at": now,
                }
            },
            session=session,
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=409,
                detail="Vehicle status changed. Please retry.",
            )

        return

    if new_route_status in {"COMPLETED", "CANCELLED"}:

        # Exclude the route currently being completed/cancelled.
        another_active_route = routes_collection.find_one(
            {
                "vehicle_id": vehicle_id,
                "route_id": {"$ne": route_id},
                "status": "IN_PROGRESS",
            },
            {"_id": 0, "route_id": 1},
            session=session,
        )

        if another_active_route:

            # Another route is still active.
            # The vehicle must remain IN_USE.
            if current_vehicle_status in {"AVAILABLE", "IN_USE"}:

                result = vehicles_collection.update_one(
                    {
                        "vehicle_id": vehicle_id,
                        "status": current_vehicle_status,
                    },
                    {
                        "$set": {
                            "status": "IN_USE",
                            "updated_at": now,
                        }
                    },
                    session=session,
                )

                if result.matched_count == 0:
                    raise HTTPException(
                        status_code=409,
                        detail="Vehicle status changed. Please retry.",
                    )

            # Never overwrite MAINTENANCE or INACTIVE.
            return

        # No other active route exists.
        # Only IN_USE can be changed to AVAILABLE.
        if current_vehicle_status == "IN_USE":

            result = vehicles_collection.update_one(
                {
                    "vehicle_id": vehicle_id,
                    "status": "IN_USE",
                },
                {
                    "$set": {
                        "status": "AVAILABLE",
                        "updated_at": now,
                    }
                },
                session=session,
            )

            if result.matched_count == 0:
                raise HTTPException(
                    status_code=409,
                    detail="Vehicle status changed. Please retry.",
                )

        # AVAILABLE, MAINTENANCE and INACTIVE remain unchanged.


# ============================================================
# TRANSACTION-SAFE ROUTE STATUS UPDATE
# ============================================================

def update_route_and_vehicle_status(
    route_id: str,
    new_status: str,
    driver_id: str | None = None,
) -> dict:
    """
    Update route and vehicle status atomically.

    If either update fails, MongoDB aborts the transaction.

    Customer route-start notifications are sent only when
    the route genuinely changes from PLANNED to IN_PROGRESS.
    """

    def transaction_operation(session):

        existing_route = routes_collection.find_one(
            {"route_id": route_id},
            {"_id": 0},
            session=session,
        )

        if existing_route is None:
            raise HTTPException(
                status_code=404,
                detail=f"Route not found: {route_id}",
            )

        # Capture the route status before updating it.
        previous_status = str(
            existing_route.get("status", "")
        ).upper()

        vehicle_id = existing_route.get("vehicle_id")

        if not vehicle_id:
            raise HTTPException(
                status_code=400,
                detail="Route does not have an assigned vehicle.",
            )

        # Driver ownership is checked inside the transaction.
        if driver_id is not None:

            assigned_vehicle = vehicles_collection.find_one(
                {
                    "vehicle_id": vehicle_id,
                    "driver_id": driver_id,
                },
                {"_id": 0, "vehicle_id": 1},
                session=session,
            )

            if assigned_vehicle is None:
                raise HTTPException(
                    status_code=403,
                    detail="You are not authorized to update this route.",
                )

            if new_status not in {"IN_PROGRESS", "COMPLETED"}:
                raise HTTPException(
                    status_code=403,
                    detail=(
                        "Drivers can only start or complete "
                        "their assigned routes."
                    ),
                )

        # Validate the vehicle before attempting to start.
        if new_status == "IN_PROGRESS":
            validate_vehicle_can_start_route(
                existing_route,
                session,
            )

        # Update route inside the transaction.
        updated_route = route_repository.update_route_status(
            route_id=route_id,
            status=new_status,
            session=session,
        )

        if updated_route is None:
            raise HTTPException(
                status_code=404,
                detail=f"Route not found: {route_id}",
            )

        # Update vehicle inside the same transaction.
        synchronize_vehicle_status(
            route=updated_route,
            new_route_status=new_status,
            session=session,
        )

        # Return both values so the caller knows whether
        # this was a genuine PLANNED -> IN_PROGRESS transition.
        return updated_route, previous_status

    try:
        with client.start_session() as session:

            updated_route, previous_status = session.with_transaction(
                transaction_operation
            )

        # Notify customers only after the route and vehicle
        # transaction has successfully committed.
        #
        # Do not send another notification if the route
        # was already IN_PROGRESS.
        if (
            previous_status == "PLANNED"
            and new_status == "IN_PROGRESS"
        ):

            notify_route_customers(
                route=updated_route,
                title="Delivery Route Started",
                message=(
                    "The driver has started the delivery route "
                    "that includes your order."
                ),
            )

        return updated_route

    except HTTPException:
        raise

    except ValueError:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=(
                "Route and vehicle status transaction failed. "
                f"No partial status update was committed: {error}"
            ),
        )


# ============================================================
# DISTANCE API
# ============================================================

@router.get("/distance")
def get_distance(
    start_latitude: float,
    start_longitude: float,
    end_latitude: float,
    end_longitude: float,
    current_user=Depends(get_current_user),
):
    """Get road distance and estimated travel time using OSRM."""

    try:
        result = osrm_service.get_route(
            start_latitude=start_latitude,
            start_longitude=start_longitude,
            end_latitude=end_latitude,
            end_longitude=end_longitude,
        )

        return {
            "success": True,
            "data": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# ============================================================
# ROUTE OPTIMIZATION API - ADMIN ONLY
# ============================================================

@router.post("/optimize")
def optimize_routes(
    request: RouteOptimizationRequest,
    current_user=Depends(require_admin),
):
    """
    Generate and save multi-vehicle routes.

    Only ADMIN users can trigger fleet-wide optimization.

    Order eligibility rules:
    1. Only PENDING orders are eligible.
    2. Orders assigned to PLANNED routes cannot be reassigned.
    3. Orders assigned to IN_PROGRESS routes cannot be reassigned.
    4. IN_TRANSIT and DELIVERED orders are excluded.
    5. Orders from COMPLETED or CANCELLED routes can be reused
       only when their current order status is PENDING.
    """

    try:
        # STEP 1: LOAD VEHICLES

        vehicle_query = {}

        if request.vehicle_ids:
            vehicle_query = {
                "vehicle_id": {
                    "$in": request.vehicle_ids,
                }
            }

        vehicles = list(
            vehicles_collection.find(
                vehicle_query,
                {"_id": 0},
            )
        )

        if not vehicles:
            raise HTTPException(
                status_code=404,
                detail="No vehicles found for optimization.",
            )

        # STEP 2: LOAD REQUESTED ORDERS

        order_query = {}

        if request.order_ids:
            order_query = {
                "order_id": {
                    "$in": request.order_ids,
                }
            }

        all_requested_orders = list(
            orders_collection.find(
                order_query,
                {"_id": 0},
            )
        )

        if not all_requested_orders:
            raise HTTPException(
                status_code=404,
                detail="No orders found for optimization.",
            )

        # STEP 3: GET ORDERS ALREADY ASSIGNED TO ACTIVE ROUTES

        active_route_order_ids = (
            route_repository.get_active_route_order_ids()
        )

        # STEP 4: FILTER ORDERS

        eligible_orders = []
        excluded_orders = []

        for order in all_requested_orders:

            order_id = order.get("order_id")
            order_status = order.get("status")

            if not order_id:
                excluded_orders.append({
                    "order_id": None,
                    "reason": "Missing order ID.",
                })
                continue

            if order_status != "PENDING":
                excluded_orders.append({
                    "order_id": order_id,
                    "reason": (
                        f"Order status is {order_status}. "
                        "Only PENDING orders are eligible."
                    ),
                })
                continue

            if order_id in active_route_order_ids:
                excluded_orders.append({
                    "order_id": order_id,
                    "reason": (
                        "Order is already assigned to an "
                        "active route."
                    ),
                })
                continue

            eligible_orders.append(order)

        if not eligible_orders:
            raise HTTPException(
                status_code=409,
                detail={
                    "message": (
                        "No eligible orders available for "
                        "route optimization."
                    ),
                    "excluded_orders": excluded_orders,
                },
            )

        # STEP 5: RUN EXISTING GREEDY DSA ALGORITHM

        result = multi_vehicle_router.build_multi_vehicle_routes(
            vehicles=vehicles,
            orders=eligible_orders,
            departure_time=request.departure_time,
        )

        # STEP 6: SAVE GENERATED ROUTES

        saved_routes = []

        for route in result.get("routes", []):

            if not route.get("stops"):
                continue

            route_id = (
                f"ROUTE_{route['vehicle_id']}_"
                f"{uuid4().hex[:8].upper()}"
            )

            route["route_id"] = route_id
            route["status"] = "PLANNED"

            saved_route = route_repository.create_route(route)

            saved_routes.append(saved_route)

            # Update only orders included in this successfully saved route.
            for stop in saved_route.get("stops", []):

                order_id = stop.get("order_id")

                if not order_id:
                    continue

                now = datetime.now(timezone.utc)

                update_result = orders_collection.update_one(
                    {
                        "order_id": order_id,
                        "status": "PENDING",
                    },
                    {
                        "$set": {
                            "status": "ASSIGNED",
                            "updated_at": now,
                        }
                    },
                )

                # Notify only when the order was actually changed.
                if update_result.modified_count == 1:

                    order = orders_collection.find_one(
                        {"order_id": order_id},
                        {
                            "_id": 0,
                            "customer_user_id": 1,
                        },
                    )

                    if order:
                        notify_customer(
                            customer_user_id=order.get(
                                "customer_user_id"
                            ),
                            title="Delivery Route Assigned",
                            message=(
                                "Your order has been assigned to a "
                                "delivery route. You will receive "
                                "another notification when the "
                                "driver starts the route."
                            ),
                            category="ROUTE",
                            order_id=order_id,
                        )

        # STEP 7: RETURN OPTIMIZATION RESULTS

        return {
            "success": True,
            "message": "Route optimization completed successfully.",
            "data": result,
            "saved_routes_count": len(saved_routes),
            "saved_routes": saved_routes,
            "eligible_orders_count": len(eligible_orders),
            "excluded_orders_count": len(excluded_orders),
            "excluded_orders": excluded_orders,
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Route optimization failed: {error}",
        )


# ============================================================
# GET ALL ROUTES - ADMIN ONLY
# ============================================================

@router.get("")
def get_all_routes(
    current_user=Depends(require_admin),
):
    """Retrieve all saved routes. ADMIN only."""

    try:
        routes = route_repository.get_all_routes()

        return {
            "success": True,
            "count": len(routes),
            "data": routes,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve routes: {error}",
        )


# ============================================================
# GET MY ASSIGNED ROUTES - DRIVER ONLY
# ============================================================

@router.get("/my")
def get_my_routes(
    current_user=Depends(require_driver),
):
    """
    Retrieve only routes assigned to the authenticated driver.

    Driver -> Assigned Vehicle -> Saved Routes
    """

    try:
        driver_id = current_user["user_id"]

        vehicles = list(
            vehicles_collection.find(
                {"driver_id": driver_id},
                {"_id": 0, "vehicle_id": 1},
            )
        )

        vehicle_ids = [
            vehicle["vehicle_id"]
            for vehicle in vehicles
            if vehicle.get("vehicle_id")
        ]

        if not vehicle_ids:
            return {
                "success": True,
                "count": 0,
                "data": [],
            }

        routes = list(
            routes_collection.find(
                {
                    "vehicle_id": {
                        "$in": vehicle_ids,
                    }
                },
                {"_id": 0},
            )
        )

        return {
            "success": True,
            "count": len(routes),
            "data": routes,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve assigned routes: {error}",
        )


# ============================================================
# GET SINGLE ROUTE - ADMIN ONLY
# ============================================================

@router.get("/{route_id}")
def get_route(
    route_id: str,
    current_user=Depends(require_admin),
):
    """Retrieve one saved route. ADMIN only."""

    try:
        route = route_repository.get_route(route_id)

        if route is None:
            raise HTTPException(
                status_code=404,
                detail=f"Route not found: {route_id}",
            )

        return {
            "success": True,
            "data": route,
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve route: {error}",
        )


# ============================================================
# UPDATE ROUTE STATUS - ADMIN ONLY
# ============================================================

@router.patch("/{route_id}/status")
def update_route_status(
    route_id: str,
    request: RouteStatusUpdateRequest,
    current_user=Depends(require_admin),
):
    """Update a saved route's status. ADMIN only."""

    try:
        updated_route = update_route_and_vehicle_status(
            route_id=route_id,
            new_status=request.status,
        )

        return {
            "success": True,
            "message": "Route and vehicle status updated successfully.",
            "data": updated_route,
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update route status: {error}",
        )


# ============================================================
# UPDATE ASSIGNED ROUTE STATUS - DRIVER ONLY
# ============================================================

@router.patch("/{route_id}/driver-status")
def update_driver_route_status(
    route_id: str,
    request: RouteStatusUpdateRequest,
    current_user=Depends(require_driver),
):
    """
    Allow a DRIVER to update the status of their own assigned route.

    Driver permissions:
    - PLANNED -> IN_PROGRESS
    - IN_PROGRESS -> COMPLETED

    Drivers cannot cancel routes or update routes assigned
    to another driver.
    """

    try:
        driver_id = current_user["user_id"]

        updated_route = update_route_and_vehicle_status(
            route_id=route_id,
            new_status=request.status,
            driver_id=driver_id,
        )

        return {
            "success": True,
            "message": "Route and vehicle status updated successfully.",
            "data": updated_route,
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update driver route status: {error}",
        )
