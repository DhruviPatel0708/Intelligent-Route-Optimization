from typing import Literal

from pydantic import BaseModel, EmailStr, Field


UserRole = Literal[
    "ADMIN",
    "DRIVER",
    "CUSTOMER",
]


class UserBase(BaseModel):
    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )

    email: EmailStr

    phone: str


class UserCreate(UserBase):
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
    )


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(UserBase):
    user_id: str

    is_active: bool = True

    role: UserRole = "CUSTOMER"