
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


RouteStatus = Literal[
    "PLANNED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
]

PriorityType = Literal[
    "LOW",
    "NORMAL",
    "HIGH",
    "CRITICAL",
]


class RouteStop(BaseModel):
    model_config = ConfigDict(extra="forbid")

    order_id: str

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    sequence: int = Field(..., ge=1)

    arrival_time: str
    service_start_time: str
    departure_time: str

    distance_from_previous_km: float = Field(
        default=0,
        ge=0,
    )

    travel_time_min: float = Field(
        default=0,
        ge=0,
    )

    weight_kg: float = Field(..., gt=0)
    priority: PriorityType
    greedy_score: float


class Route(BaseModel):
    model_config = ConfigDict(extra="forbid")

    route_id: str
    vehicle_id: str
    vehicle_number: str | None = None

    stops: list[RouteStop] = Field(
        default_factory=list
    )

    total_stops: int = Field(default=0, ge=0)

    total_distance_km: float = Field(
        default=0,
        ge=0,
    )

    total_duration_min: float = Field(
        default=0,
        ge=0,
    )

    total_load_kg: float = Field(
        default=0,
        ge=0,
    )

    remaining_capacity_kg: float = Field(
        default=0,
        ge=0,
    )

    estimated_cost: float = Field(
        default=0,
        ge=0,
    )

    unassigned_order_ids: list[str] = Field(
        default_factory=list
    )

    status: RouteStatus = "PLANNED"

    created_at: datetime | None = None
    updated_at: datetime | None = None
