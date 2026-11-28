
from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.core.dependencies import (
    get_current_user,
    require_admin,
    require_driver,
)

from backend.app.core.database import get_database

from backend.app.schemas.vehicle import (
    VehicleCreate,
    VehicleUpdate,
    DriverLocationUpdate,
)

from backend.app.database.repositories.vehicle_repository import (
    create_vehicle,
    find_vehicle_by_id,
    get_all_vehicles,
    update_vehicle,
    update_driver_vehicle_location,
    delete_vehicle,
)


router = APIRouter(prefix="/api/vehicles", tags=["Vehicles"])


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_new_vehicle(
    data: VehicleCreate,
    current_user: dict = Depends(require_admin),
):
    """Create a vehicle. Only administrators are allowed."""

    existing_vehicle = find_vehicle_by_id(data.vehicle_id)

    if existing_vehicle:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Vehicle with this ID already exists",
        )

    driver_id = data.driver_id.strip()

    if not driver_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Driver ID cannot be empty",
        )

    db = get_database()

    driver = db.users.find_one(
        {
            "user_id": driver_id,
            "role": "DRIVER",
            "is_active": {"$ne": False},
        },
        {"_id": 0, "user_id": 1},
    )

    if not driver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active driver account not found",
        )

    vehicle_data = data.model_dump()
    vehicle_data["driver_id"] = driver_id

    created_vehicle = create_vehicle(vehicle_data)

    if not created_vehicle:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create vehicle",
        )

    return {
        "success": True,
        "message": "Vehicle created successfully",
        "data": created_vehicle,
    }


@router.get("/")
def get_vehicles(
    current_user: dict = Depends(get_current_user),
):
    """
    Admin: View all vehicles.
    Driver: View only assigned vehicles.
    Customer: No fleet access.
    """

    user_role = current_user.get("role")

    if user_role == "ADMIN":
        vehicles = get_all_vehicles()

    elif user_role == "DRIVER":
        user_id = current_user.get("user_id")

        vehicles = [
            vehicle
            for vehicle in get_all_vehicles()
            if vehicle.get("driver_id") == user_id
        ]

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access vehicle information",
        )

    return {
        "success": True,
        "count": len(vehicles),
        "data": vehicles,
    }


@router.get("/{vehicle_id}")
def get_vehicle(
    vehicle_id: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Admin: View any vehicle.
    Driver: View only their assigned vehicle.
    Customer: No fleet access.
    """

    user_role = current_user.get("role")

    if user_role not in ["ADMIN", "DRIVER"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access vehicle information",
        )

    vehicle = find_vehicle_by_id(vehicle_id)

    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    if user_role == "DRIVER":
        if vehicle.get("driver_id") != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vehicle not found",
            )

    return {
        "success": True,
        "data": vehicle,
    }


@router.patch("/{vehicle_id}/location")
def update_driver_location(
    vehicle_id: str,
    data: DriverLocationUpdate,
    current_user: dict = Depends(require_driver),
):
    """
    Update GPS location of the authenticated
    driver's assigned vehicle only.
    """

    driver_id = current_user.get("user_id")

    if not driver_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated driver ID not found",
        )

    updated_vehicle = update_driver_vehicle_location(
        vehicle_id=vehicle_id,
        driver_id=driver_id,
        latitude=data.current_latitude,
        longitude=data.current_longitude,
    )

    if not updated_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assigned vehicle not found",
        )

    return {
        "success": True,
        "message": "Vehicle location updated successfully",
        "data": updated_vehicle,
    }


@router.patch("/{vehicle_id}")
def update_existing_vehicle(
    vehicle_id: str,
    data: VehicleUpdate,
    current_user: dict = Depends(require_admin),
):
    """Update a vehicle. Only administrators are allowed."""

    existing_vehicle = find_vehicle_by_id(vehicle_id)

    if not existing_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update",
        )

    if (
        "driver_id" in update_data
        and update_data["driver_id"] is not None
    ):
        driver_id = update_data["driver_id"].strip()

        if not driver_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Driver ID cannot be empty",
            )

        db = get_database()

        driver = db.users.find_one(
            {
                "user_id": driver_id,
                "role": "DRIVER",
                "is_active": {"$ne": False},
            },
            {"_id": 0, "user_id": 1},
        )

        if not driver:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active driver account not found",
            )

        update_data["driver_id"] = driver_id

    updated_vehicle = update_vehicle(
        vehicle_id,
        update_data,
    )

    if not updated_vehicle:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update vehicle",
        )

    return {
        "success": True,
        "message": "Vehicle updated successfully",
        "data": updated_vehicle,
    }


@router.delete("/{vehicle_id}")
def remove_vehicle(
    vehicle_id: str,
    current_user: dict = Depends(require_admin),
):
    """Delete a vehicle. Only administrators are allowed."""

    existing_vehicle = find_vehicle_by_id(vehicle_id)

    if not existing_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    deleted = delete_vehicle(vehicle_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete vehicle",
        )

    return {
        "success": True,
        "message": "Vehicle deleted successfully",
        "vehicle_id": vehicle_id,
    }
