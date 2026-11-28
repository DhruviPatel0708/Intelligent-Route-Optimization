
from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.core.dependencies import get_current_user

from backend.app.database.connection import (
    orders_collection,
    vehicles_collection,
)

from backend.app.database.repositories.route_repository import (
    route_repository,
)


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"],
)


def get_order_statistics(query: dict) -> dict:
    """Calculate order statistics for the supplied ownership filter."""

    return {
        "total": orders_collection.count_documents(query),
        "pending": orders_collection.count_documents(
            {**query, "status": "PENDING"}
        ),
        "assigned": orders_collection.count_documents(
            {**query, "status": "ASSIGNED"}
        ),
        "in_transit": orders_collection.count_documents(
            {**query, "status": "IN_TRANSIT"}
        ),
        "delivered": orders_collection.count_documents(
            {**query, "status": "DELIVERED"}
        ),
        "failed": orders_collection.count_documents(
            {**query, "status": "FAILED"}
        ),
        "cancelled": orders_collection.count_documents(
            {**query, "status": "CANCELLED"}
        ),
    }


def get_route_statistics(routes: list) -> dict:
    """Calculate statistics only from the supplied routes."""

    return {
        "total_distance_km": round(
            sum(float(route.get("total_distance_km", 0)) for route in routes),
            2,
        ),
        "total_duration_min": round(
            sum(float(route.get("total_duration_min", 0)) for route in routes),
            2,
        ),
        "total_load_kg": round(
            sum(float(route.get("total_load_kg", 0)) for route in routes),
            2,
        ),
        "total_estimated_cost": round(
            sum(float(route.get("estimated_cost", 0)) for route in routes),
            2,
        ),
    }


def get_route_counts(routes: list) -> dict:
    """Count routes by status."""

    return {
        "total": len(routes),
        "planned": sum(
            1 for route in routes if route.get("status") == "PLANNED"
        ),
        "in_progress": sum(
            1 for route in routes if route.get("status") == "IN_PROGRESS"
        ),
        "completed": sum(
            1 for route in routes if route.get("status") == "COMPLETED"
        ),
        "cancelled": sum(
            1 for route in routes if route.get("status") == "CANCELLED"
        ),
    }


@router.get("/summary")
def get_dashboard_summary(
    current_user=Depends(get_current_user),
):
    """Return dashboard statistics according to the authenticated user's role."""

    role = current_user.get("role")
    user_id = current_user.get("user_id")

    # CUSTOMER: Only their own order statistics.
    if role == "CUSTOMER":

        order_query = {
            "customer_user_id": user_id
        }

        return {
            "success": True,
            "data": {
                "orders": get_order_statistics(order_query)
            },
        }

    # DRIVER: Only assigned vehicles, routes and delivery orders.
    if role == "DRIVER":

        assigned_vehicles = list(
            vehicles_collection.find(
                {"driver_id": user_id},
                {"_id": 0, "vehicle_id": 1},
            )
        )

        vehicle_ids = [
            vehicle["vehicle_id"]
            for vehicle in assigned_vehicles
            if vehicle.get("vehicle_id")
        ]

        all_routes = route_repository.get_all_routes()

        driver_routes = [
            route
            for route in all_routes
            if route.get("vehicle_id") in vehicle_ids
        ]

        driver_order_ids = set()

        for route in driver_routes:
            for stop in route.get("stops", []):
                order_id = stop.get("order_id")

                if order_id:
                    driver_order_ids.add(order_id)

        driver_order_query = {
            "order_id": {"$in": list(driver_order_ids)}
        }

        return {
            "success": True,
            "data": {
                "orders": get_order_statistics(driver_order_query),
                "vehicles": {
                    "total": len(assigned_vehicles),
                    "vehicle_ids": vehicle_ids,
                },
                "routes": get_route_counts(driver_routes),
                "route_statistics": get_route_statistics(driver_routes),
            },
        }

    # ADMIN: Full fleet-wide dashboard.
    if role == "ADMIN":

        order_statistics = get_order_statistics({})

        vehicle_statistics = {
            "total": vehicles_collection.count_documents({}),
            "available": vehicles_collection.count_documents(
                {"status": "AVAILABLE"}
            ),
            "in_use": vehicles_collection.count_documents(
                {"status": "IN_USE"}
            ),
            "maintenance": vehicles_collection.count_documents(
                {"status": "MAINTENANCE"}
            ),
            "inactive": vehicles_collection.count_documents(
                {"status": "INACTIVE"}
            ),
        }

        routes = route_repository.get_all_routes()

        unassigned_order_ids = set()

        for route in routes:
            unassigned_order_ids.update(
                route.get("unassigned_order_ids", [])
            )

        return {
            "success": True,
            "data": {
                "orders": order_statistics,
                "vehicles": vehicle_statistics,
                "routes": get_route_counts(routes),
                "route_statistics": get_route_statistics(routes),
                "unassigned_orders": {
                    "count": len(unassigned_order_ids),
                    "order_ids": sorted(unassigned_order_ids),
                },
            },
        }

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You are not authorized to access dashboard information",
    )
