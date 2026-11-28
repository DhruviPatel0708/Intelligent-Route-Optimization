
import re
from typing import Literal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    field_validator,
)


UserRole = Literal[
    "ADMIN",
    "DRIVER",
    "CUSTOMER",
]


# =========================================================
# COMMON SIGNUP VALIDATION
# =========================================================

class SignupRequest(BaseModel):
    """
    Public account creation.

    Public signup creates CUSTOMER accounts only.
    Driver and Admin accounts must be created separately
    through authorized administrator operations.
    """

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )

    email: EmailStr

    phone: str = Field(
        ...,
        min_length=10,
        max_length=10,
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
    )

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        value = value.strip()

        if len(value) < 2:
            raise ValueError(
                "Full name must contain at least 2 characters."
            )

        if not re.fullmatch(
            r"[A-Za-z][A-Za-z .'-]*",
            value,
        ):
            raise ValueError(
                "Full name contains invalid characters."
            )

        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[6-9]\d{9}$", value):
            raise ValueError(
                "Enter a valid 10-digit Indian mobile number."
            )

        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError(
                "Password must contain at least 8 characters."
            )

        if not re.search(r"[A-Z]", value):
            raise ValueError(
                "Password must contain at least one uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise ValueError(
                "Password must contain at least one lowercase letter."
            )

        if not re.search(r"\d", value):
            raise ValueError(
                "Password must contain at least one digit."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise ValueError(
                "Password must contain at least one special character."
            )

        return value


# =========================================================
# CUSTOMER PROFILE UPDATE
# =========================================================

class ProfileUpdateRequest(BaseModel):
    """
    Update the authenticated customer's personal information.
    """

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )

    email: EmailStr

    phone: str = Field(
        ...,
        min_length=10,
        max_length=10,
    )

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        value = value.strip()

        if len(value) < 2:
            raise ValueError(
                "Full name must contain at least 2 characters."
            )

        if not re.fullmatch(
            r"[A-Za-z][A-Za-z .'-]*",
            value,
        ):
            raise ValueError(
                "Full name contains invalid characters."
            )

        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        value = value.strip()

        if not re.fullmatch(r"^[6-9]\d{9}$", value):
            raise ValueError(
                "Enter a valid 10-digit Indian mobile number."
            )

        return value


# =========================================================
# CUSTOMER PASSWORD CHANGE
# =========================================================

class PasswordChangeRequest(BaseModel):
    """
    Request to change the authenticated customer's password.
    """

    current_password: str = Field(
        ...,
        min_length=1,
        max_length=128,
    )

    new_password: str = Field(
        ...,
        min_length=8,
        max_length=128,
    )

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:

        if len(value) < 8:
            raise ValueError(
                "New password must contain at least 8 characters."
            )

        if not re.search(r"[A-Z]", value):
            raise ValueError(
                "New password must contain an uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise ValueError(
                "New password must contain a lowercase letter."
            )

        if not re.search(r"\d", value):
            raise ValueError(
                "New password must contain a number."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise ValueError(
                "New password must contain a special character."
            )

        return value


# =========================================================
# DRIVER REGISTRATION
# =========================================================

class DriverCreateRequest(SignupRequest):
    """
    Driver account creation.

    Used only by the admin-protected driver registration API.
    """

    pass


# =========================================================
# LOGIN
# =========================================================

class LoginRequest(BaseModel):
    """
    Login requires the user to explicitly select a role.
    """

    email: EmailStr

    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
    )

    role: UserRole


# =========================================================
# TOKEN
# =========================================================

class TokenResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"


# =========================================================
# USER RESPONSE
# =========================================================

class UserResponse(BaseModel):

    user_id: str

    full_name: str

    email: EmailStr

    phone: str

    is_active: bool = True

    role: UserRole = "CUSTOMER"
