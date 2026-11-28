
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException

from backend.app.core.dependencies import (
    get_current_user,
    require_admin,
)
from backend.app.database.connection import (
    orders_collection,
    vehicles_collection,
)
from backend.app.database.repositories.route_repository import (
    route_repository,
)
from backend.app.schemas.route import (
    RouteOptimizationRequest,
    RouteStatusUpdateRequest,
)
from backend.services.osrm_service import osrm_service

from algorithm.greedy.multi_vehicle_router import (
    multi_vehicle_router,
)


router = APIRouter(
    prefix="/api/routes",
    tags=["Routes"],
)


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


@router.post("/optimize")
def optimize_routes(
    request: RouteOptimizationRequest,
    current_user=Depends(require_admin),
):
    """
    Generate and save multi-vehicle routes.

    Only ADMIN users can trigger fleet-wide optimization.
    """

    try:
        # Step 1: Load vehicles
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

        # Step 2: Load orders
        order_query = {}

        if request.order_ids:
            order_query = {
                "order_id": {
                    "$in": request.order_ids,
                }
            }

        orders = list(
            orders_collection.find(
                order_query,
                {"_id": 0},
            )
        )

        if not orders:
            raise HTTPException(
                status_code=404,
                detail="No orders found for optimization.",
            )

        # Step 3: Run the existing Greedy DSA algorithm
        result = multi_vehicle_router.build_multi_vehicle_routes(
            vehicles=vehicles,
            orders=orders,
            departure_time=request.departure_time,
        )

        # Step 4: Save generated routes
        for route in result.get("routes", []):
            route_id = (
                f"ROUTE_{route['vehicle_id']}_"
                f"{uuid4().hex[:8].upper()}"
            )

            route["route_id"] = route_id
            route["status"] = "PLANNED"

            route_repository.create_route(route)

        # Step 5: Return optimization results
        return {
            "success": True,
            "data": result,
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


@router.patch("/{route_id}/status")
def update_route_status(
    route_id: str,
    request: RouteStatusUpdateRequest,
    current_user=Depends(require_admin),
):
    """Update a saved route's status. ADMIN only."""

    try:
        updated_route = route_repository.update_route_status(
            route_id=route_id,
            status=request.status,
        )

        if updated_route is None:
            raise HTTPException(
                status_code=404,
                detail=f"Route not found: {route_id}",
            )

        return {
            "success": True,
            "message": "Route status updated successfully.",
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
