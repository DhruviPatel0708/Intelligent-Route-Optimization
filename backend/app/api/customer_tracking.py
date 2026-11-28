
from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.core.dependencies import get_current_user

from backend.app.database.connection import (
    orders_collection,
    routes_collection,
    vehicles_collection,
)


router = APIRouter(
    prefix="/api/customer-tracking",
    tags=["Customer Tracking"],
)


def is_valid_coordinate(value, minimum: float, maximum: float) -> bool:
    """Check that a stored coordinate is a valid number."""
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and minimum <= value <= maximum
    )


@router.get("/{order_id}")
def get_customer_tracking(
    order_id: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Return tracking information for an order owned by the
    authenticated customer.

    This endpoint is read-only. It does not update orders,
    routes, vehicles, or driver GPS information.
    """

    if str(current_user.get("role", "")).upper() != "CUSTOMER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can access this tracking endpoint.",
        )

    customer_user_id = current_user.get("user_id")

    if not customer_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Customer identity could not be verified.",
        )

    # Find the order using both its ID and authenticated owner.
    # This prevents customers from accessing another customer's order.
    order = orders_collection.find_one(
        {
            "order_id": order_id,
            "customer_user_id": customer_user_id,
        },
        {"_id": 0},
    )

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    # Find an active saved route containing this order.
    route = routes_collection.find_one(
        {
            "stops.order_id": order_id,
            "status": {
                "$in": ["IN_PROGRESS", "PLANNED"],
            },
        },
        {"_id": 0},
    )

    # If no active route exists, look for a completed route.
    if route is None:
        route = routes_collection.find_one(
            {
                "stops.order_id": order_id,
                "status": "COMPLETED",
            },
            {"_id": 0},
        )

    vehicle = None
    target_stop = None
    route_stops = []

    if route:
        vehicle_id = route.get("vehicle_id")

        target_stop = next(
            (
                stop
                for stop in route.get("stops", [])
                if stop.get("order_id") == order_id
            ),
            None,
        )

        # Return only the route information needed by the customer.
        for stop in sorted(
            route.get("stops", []),
            key=lambda item: item.get("sequence", 0),
        ):
            route_stops.append(
                {
                    "order_id": stop.get("order_id"),
                    "latitude": stop.get("latitude"),
                    "longitude": stop.get("longitude"),
                    "sequence": stop.get("sequence"),
                    "arrival_time": stop.get("arrival_time"),
                    "service_start_time": stop.get("service_start_time"),
                    "departure_time": stop.get("departure_time"),
                    "status": (
                        "CURRENT"
                        if stop.get("order_id") == order_id
                        else "ROUTE_STOP"
                    ),
                }
            )

        # Read vehicle coordinates without exposing driver details.
        if vehicle_id:
            vehicle = vehicles_collection.find_one(
                {"vehicle_id": vehicle_id},
                {
                    "_id": 0,
                    "vehicle_id": 1,
                    "vehicle_number": 1,
                    "vehicle_type": 1,
                    "current_latitude": 1,
                    "current_longitude": 1,
                },
            )

    latitude = vehicle.get("current_latitude") if vehicle else None
    longitude = vehicle.get("current_longitude") if vehicle else None

    location_available = (
        is_valid_coordinate(latitude, -90, 90)
        and is_valid_coordinate(longitude, -180, 180)
    )

    vehicle_data = None

    if vehicle:
        vehicle_data = {
            "vehicle_id": vehicle.get("vehicle_id"),
            "vehicle_number": vehicle.get("vehicle_number"),
            "vehicle_type": vehicle.get("vehicle_type"),
            "current_latitude": latitude if location_available else None,
            "current_longitude": longitude if location_available else None,
            "location_available": location_available,
            "location_label": (
                "Latest stored driver location"
                if location_available
                else "Location coordinates unavailable"
            ),
        }

    safe_target_stop = None

    if target_stop:
        safe_target_stop = {
            "sequence": target_stop.get("sequence"),
            "arrival_time": target_stop.get("arrival_time"),
            "service_start_time": target_stop.get("service_start_time"),
            "departure_time": target_stop.get("departure_time"),
            "distance_from_previous_km": target_stop.get(
                "distance_from_previous_km"
            ),
            "travel_time_min": target_stop.get("travel_time_min"),
        }

    return {
        "order": order,
        "route": (
            {
                "route_id": route.get("route_id"),
                "status": route.get("status"),
                "total_stops": route.get("total_stops"),
                "total_distance_km": route.get("total_distance_km"),
                "stops": route_stops,
                "target_stop": safe_target_stop,
            }
            if route
            else None
        ),
        "vehicle": vehicle_data,
        "destination": {
            "latitude": order.get("latitude"),
            "longitude": order.get("longitude"),
            "address": order.get("address"),
            "city_or_district": order.get("city_or_district"),
            "state": order.get("state"),
            "pincode": order.get("pincode"),
        },
        "tracking_metrics": {
            "estimated_arrival": None,
            "distance_remaining_km": None,
            "time_remaining_min": None,
            "route_progress_percent": None,
        },
    }
