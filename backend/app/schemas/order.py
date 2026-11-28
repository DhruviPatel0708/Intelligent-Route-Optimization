
from datetime import date, datetime, time
import re
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator,
)


PriorityType = Literal["LOW", "NORMAL", "HIGH", "CRITICAL"]

StatusType = Literal[
    "PENDING",
    "ASSIGNED",
    "IN_TRANSIT",
    "DELIVERED",
    "FAILED",
    "CANCELLED",
]


def validate_non_placeholder(value: str) -> str:
    """
    Reject empty strings, whitespace-only values,
    and Swagger placeholder values such as 'string'.
    """
    if not isinstance(value, str):
        raise ValueError("Value must be a string.")

    value = value.strip()

    if not value:
        raise ValueError("This field cannot be empty.")

    if value.lower() == "string":
        raise ValueError(
            "Placeholder value 'string' is not allowed."
        )

    return value


class OrderCreate(BaseModel):
    order_id: str = Field(..., min_length=1)
    location_id: str = Field(..., min_length=1)

    customer_name: str = Field(
        ..., min_length=2, max_length=100
    )
    customer_user_id: str | None = None

    address: str = Field(..., min_length=1)
    city_or_district: str = Field(..., min_length=1)
    state: str = Field(default="Gujarat")

    pincode: str = Field(
        ...,
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$",
    )

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    weight_kg: float = Field(..., gt=0)
    priority: PriorityType

    time_window_start: str
    time_window_end: str

    service_time_min: int = Field(..., gt=0)
    special_handling: str = Field(default="NONE")
    order_date: str

    status: StatusType = "PENDING"
    delivery_attempts: int = Field(default=0, ge=0)

    @field_validator(
        "order_id",
        "location_id",
        "customer_name",
        "address",
        "city_or_district",
        "state",
        "pincode",
        "time_window_start",
        "time_window_end",
        "special_handling",
        "order_date",
        mode="before",
    )
    @classmethod
    def validate_string_fields(cls, value):
        return validate_non_placeholder(value)

    @field_validator(
        "time_window_start",
        "time_window_end",
    )
    @classmethod
    def validate_time_format(cls, value: str) -> str:
        if not re.fullmatch(
            r"([01]\d|2[0-3]):[0-5]\d",
            value,
        ):
            raise ValueError(
                "Time must be in HH:MM format, "
                "for example 09:00 or 18:30."
            )

        return value

    @field_validator("order_date")
    @classmethod
    def validate_order_date(cls, value: str) -> str:
        try:
            # Accept ISO datetime, including UTC 'Z'.
            datetime.fromisoformat(
                value.replace("Z", "+00:00")
            )
        except ValueError:
            try:
                # Also accept YYYY-MM-DD.
                date.fromisoformat(value)
            except ValueError:
                raise ValueError(
                    "Order date must be a valid ISO date "
                    "(YYYY-MM-DD) or ISO datetime."
                )

        return value

    @model_validator(mode="after")
    def validate_time_window(self):
        start = time.fromisoformat(self.time_window_start)
        end = time.fromisoformat(self.time_window_end)

        if end <= start:
            raise ValueError(
                "Time window end must be later than "
                "time window start."
            )

        return self


class OrderUpdate(BaseModel):
    status: StatusType | None = None
    priority: PriorityType | None = None
    delivery_attempts: int | None = Field(
        default=None, ge=0
    )
    special_handling: str | None = None


class OrderResponse(BaseModel):
    order_id: str
    location_id: str
    customer_name: str
    customer_user_id: str | None = None

    address: str
    city_or_district: str
    state: str
    pincode: str

    latitude: float
    longitude: float
    weight_kg: float
    priority: PriorityType

    time_window_start: str
    time_window_end: str
    service_time_min: int
    special_handling: str
    order_date: str
    status: StatusType
    delivery_attempts: int
