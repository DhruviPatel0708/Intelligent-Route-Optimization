
from pydantic import BaseModel, Field
from typing import Literal


VehicleStatus = Literal[
    "AVAILABLE",
    "IN_USE",
    "MAINTENANCE",
    "INACTIVE",
]


class VehicleCreate(BaseModel):
    vehicle_id: str = Field(..., min_length=1)
    vehicle_number: str = Field(..., min_length=1)
    vehicle_type: str = Field(..., min_length=1)
    capacity_kg: float = Field(..., gt=0)

    current_latitude: float = Field(
        ...,
        ge=-90,
        le=90,
    )

    current_longitude: float = Field(
        ...,
        ge=-180,
        le=180,
    )

    status: VehicleStatus = "AVAILABLE"
    driver_id: str = Field(..., min_length=1)
    max_route_hours: float = Field(..., gt=0)
    cost_per_km: float = Field(..., ge=0)


class VehicleUpdate(BaseModel):
    status: VehicleStatus | None = None

    current_latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90,
    )

    current_longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180,
    )

    driver_id: str | None = None


class DriverLocationUpdate(BaseModel):
    """GPS coordinates submitted by an authenticated driver."""

    current_latitude: float = Field(
        ...,
        ge=-90,
        le=90,
    )

    current_longitude: float = Field(
        ...,
        ge=-180,
        le=180,
    )


class VehicleResponse(BaseModel):
    vehicle_id: str
    vehicle_number: str
    vehicle_type: str
    capacity_kg: float

    current_latitude: float
    current_longitude: float

    status: VehicleStatus
    driver_id: str
    max_route_hours: float
    cost_per_km: float
