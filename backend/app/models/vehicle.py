from pydantic import BaseModel, Field


class Vehicle(BaseModel):

    vehicle_id: str
    vehicle_number: str
    vehicle_type: str

    capacity_kg: float = Field(..., gt=0)

    current_latitude: float = Field(
        ...,
        ge=-90,
        le=90
    )

    current_longitude: float = Field(
        ...,
        ge=-180,
        le=180
    )

    status: str = "AVAILABLE"

    driver_id: str

    max_route_hours: float = Field(..., gt=0)

    cost_per_km: float = Field(..., ge=0)