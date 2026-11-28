
from pydantic import BaseModel, Field
from typing import Literal


PriorityType = Literal["LOW", "NORMAL", "HIGH", "CRITICAL"]


class Order(BaseModel):
    order_id: str
    location_id: str

    customer_name: str
    customer_user_id: str | None = None

    address: str
    city_or_district: str
    state: str
    pincode: str

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    weight_kg: float = Field(..., gt=0)
    priority: PriorityType

    time_window_start: str
    time_window_end: str

    service_time_min: int = Field(..., gt=0)
    special_handling: str
    order_date: str

    status: str = "PENDING"
    delivery_attempts: int = Field(default=0, ge=0)
