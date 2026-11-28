from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator


SupportCategory = Literal[
    "ORDER_ISSUE",
    "DELIVERY_ISSUE",
    "PAYMENT_ISSUE",
    "ACCOUNT_ISSUE",
    "TECHNICAL_ISSUE",
    "OTHER",
]

SupportStatus = Literal[
    "OPEN",
    "IN_PROGRESS",
    "RESOLVED",
    "CLOSED",
]


class SupportTicketCreate(BaseModel):
    subject: str = Field(..., min_length=5, max_length=120)
    category: SupportCategory
    description: str = Field(..., min_length=10, max_length=2000)
    order_id: str | None = Field(default=None, max_length=100)

    @model_validator(mode="after")
    def validate_text(self):
        self.subject = self.subject.strip()
        self.description = self.description.strip()

        if not self.subject or self.subject.lower() == "string":
            raise ValueError("Enter a valid subject.")

        if not self.description or self.description.lower() == "string":
            raise ValueError("Enter a valid description.")

        if self.order_id:
            self.order_id = self.order_id.strip()

        return self


class SupportTicketUpdate(BaseModel):
    status: SupportStatus | None = None
    admin_response: str | None = Field(
        default=None,
        max_length=2000,
    )

    @model_validator(mode="after")
    def validate_update(self):
        if self.status is None and self.admin_response is None:
            raise ValueError("Provide a status or an admin response.")

        if self.admin_response is not None:
            self.admin_response = self.admin_response.strip()

        return self