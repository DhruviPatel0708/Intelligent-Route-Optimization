
from typing import Literal

from pydantic import BaseModel, Field, model_validator


EmergencyType = Literal[
    "ACCIDENT",
    "VEHICLE_BREAKDOWN",
    "ROUTE_BLOCKAGE",
    "MEDICAL_EMERGENCY",
    "OTHER",
]

EmergencySeverity = Literal[
    "LOW",
    "MEDIUM",
    "HIGH",
    "CRITICAL",
]

EmergencyStatus = Literal[
    "REPORTED",
    "ACKNOWLEDGED",
    "INVESTIGATING",
    "RESOLVED",
]


class EmergencyReportCreate(BaseModel):
    emergency_type: EmergencyType

    severity: EmergencySeverity

    description: str = Field(
        ...,
        min_length=10,
        max_length=2000,
    )

    location: str = Field(
        ...,
        min_length=3,
        max_length=250,
    )

    latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90,
    )

    longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180,
    )

    @model_validator(mode="after")
    def validate_report(self):
        self.description = self.description.strip()
        self.location = self.location.strip()

        if not self.description or self.description.lower() == "string":
            raise ValueError("Enter a valid emergency description.")

        if not self.location or self.location.lower() == "string":
            raise ValueError("Enter a valid incident location.")

        if (self.latitude is None) != (self.longitude is None):
            raise ValueError(
                "Latitude and longitude must be provided together."
            )

        return self


class EmergencyReportUpdate(BaseModel):
    status: EmergencyStatus

    admin_note: str | None = Field(
        default=None,
        max_length=2000,
    )

    @model_validator(mode="after")
    def validate_update(self):
        if self.admin_note is not None:
            self.admin_note = self.admin_note.strip()

        return self
