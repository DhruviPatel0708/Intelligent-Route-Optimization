
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)
from pymongo.errors import DuplicateKeyError

from backend.app.core.database import get_database
from backend.app.core.dependencies import (
    get_current_user,
    require_admin,
    require_customer,
)
from backend.app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)

from backend.app.schemas.auth import (
    LoginRequest,
    SignupRequest,
    DriverCreateRequest,
    TokenResponse,
    UserResponse,
    ProfileUpdateRequest,
    PasswordChangeRequest,
)

from backend.app.database.repositories.user_repository import (
    update_user_profile,
    update_user_password,
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)


# =========================================================
# COMMON ACCOUNT CREATION HELPER
# =========================================================

def create_managed_account(data, role: str):
    db = get_database()
    users = db.users

    email = str(data.email).strip().lower()
    phone = data.phone.strip()

    existing_email = users.find_one({"email": email})
    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists.",
        )

    existing_phone = users.find_one({"phone": phone})
    if existing_phone:
        raise HTTPException(
            status_code=409,
            detail="An account with this phone number already exists.",
        )

    user = {
        "user_id": str(uuid4()),
        "full_name": data.full_name,
        "email": email,
        "phone": phone,
        "password_hash": hash_password(data.password),
        "role": role,
        "is_active": True,
    }

    try:
        users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email or phone already exists.",
        )

    return UserResponse(
        user_id=user["user_id"],
        full_name=user["full_name"],
        email=user["email"],
        phone=user["phone"],
        is_active=user["is_active"],
        role=user["role"],
    )


# =========================================================
# CUSTOMER SIGNUP
# =========================================================

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(data: SignupRequest):
    db = get_database()
    users = db.users

    email = str(data.email).strip().lower()

    existing_email = users.find_one({"email": email})
    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists.",
        )

    existing_phone = users.find_one({"phone": data.phone})
    if existing_phone:
        raise HTTPException(
            status_code=409,
            detail="An account with this phone number already exists.",
        )

    user = {
        "user_id": str(uuid4()),
        "full_name": data.full_name,
        "email": email,
        "phone": data.phone,
        "password_hash": hash_password(data.password),
        "role": "CUSTOMER",
        "is_active": True,
    }

    try:
        users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email or phone already exists.",
        )

    return UserResponse(
        user_id=user["user_id"],
        full_name=user["full_name"],
        email=user["email"],
        phone=user["phone"],
        is_active=user["is_active"],
        role=user["role"],
    )


# =========================================================
# LOGIN
# =========================================================

@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest):
    db = get_database()
    users = db.users

    email = str(data.email).strip().lower()
    user = users.find_one({"email": email})

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    if not verify_password(
        data.password,
        user.get("password_hash", ""),
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive.",
        )

    actual_role = user.get("role", "CUSTOMER")

    if actual_role not in ("ADMIN", "DRIVER", "CUSTOMER"):
        raise HTTPException(
            status_code=403,
            detail="Invalid account role.",
        )

    if data.role != actual_role:
        raise HTTPException(
            status_code=403,
            detail="Selected role does not match your account.",
        )

    token_data = {
        "sub": user["user_id"],
        "email": user["email"],
        "role": actual_role,
    }

    access_token = create_access_token(token_data)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


# =========================================================
# CURRENT USER
# =========================================================

@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    return UserResponse(
        user_id=current_user["user_id"],
        full_name=current_user["full_name"],
        email=current_user["email"],
        phone=current_user["phone"],
        is_active=current_user.get("is_active", True),
        role=current_user.get("role", "CUSTOMER"),
    )


# =========================================================
# CUSTOMER: UPDATE PROFILE
# =========================================================

@router.put("/me/profile", response_model=UserResponse)
def update_my_profile(
    data: ProfileUpdateRequest,
    current_user: dict = Depends(require_customer),
):
    db = get_database()
    users = db.users

    user_id = current_user["user_id"]

    email = str(data.email).strip().lower()
    phone = data.phone.strip()
    full_name = data.full_name.strip()

    # Check whether another account already uses this email.
    existing_email = users.find_one({
        "email": email,
        "user_id": {"$ne": user_id},
    })

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="This email address is already registered.",
        )

    # Check whether another account already uses this phone.
    existing_phone = users.find_one({
        "phone": phone,
        "user_id": {"$ne": user_id},
    })

    if existing_phone:
        raise HTTPException(
            status_code=409,
            detail="This phone number is already registered.",
        )

    profile_data = {
        "full_name": full_name,
        "email": email,
        "phone": phone,
    }

    try:
        result = update_user_profile(user_id, profile_data)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="This email or phone number is already registered.",
        )

    if result is not None and result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Customer account not found.",
        )

    # Fetch the latest saved customer information.
    updated_user = users.find_one(
        {"user_id": user_id},
        {"_id": 0},
    )

    if not updated_user:
        raise HTTPException(
            status_code=404,
            detail="Customer account not found.",
        )

    return UserResponse(
        user_id=updated_user["user_id"],
        full_name=updated_user["full_name"],
        email=updated_user["email"],
        phone=updated_user["phone"],
        is_active=updated_user.get("is_active", True),
        role=updated_user.get("role", "CUSTOMER"),
    )


# =========================================================
# CUSTOMER: CHANGE PASSWORD
# =========================================================

@router.put("/me/password")
def change_my_password(
    data: PasswordChangeRequest,
    current_user: dict = Depends(require_customer),
):
    user_id = current_user["user_id"]
    current_password_hash = current_user.get("password_hash", "")

    # Verify the existing password.
    if not verify_password(
        data.current_password,
        current_password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Your current password is incorrect.",
        )

    # Prevent reusing the current password.
    if verify_password(
        data.new_password,
        current_password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Your new password must be different from your current password.",
        )

    # Hash the new password securely using Argon2.
    new_password_hash = hash_password(data.new_password)

    result = update_user_password(
        user_id,
        new_password_hash,
    )

    if result is not None and result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Customer account not found.",
        )

    return {
        "success": True,
        "message": "Password updated successfully.",
    }


# =========================================================
# AUTH STATUS
# =========================================================

@router.get("/status")
def auth_status(current_user=Depends(get_current_user)):
    return {
        "authenticated": True,
        "user_id": current_user["user_id"],
        "email": current_user["email"],
        "role": current_user.get("role", "CUSTOMER"),
    }


# =========================================================
# ADMIN: CREATE DRIVER
# =========================================================

@router.post(
    "/drivers",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_driver(
    data: DriverCreateRequest,
    current_user: dict = Depends(require_admin),
):
    return create_managed_account(data, "DRIVER")


# =========================================================
# ADMIN: CREATE ADMIN
# =========================================================

@router.post(
    "/admins",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_admin(
    data: SignupRequest,
    current_user: dict = Depends(require_admin),
):
    return create_managed_account(data, "ADMIN")


# =========================================================
# ADMIN: LIST ACTIVE DRIVERS
# =========================================================

@router.get("/drivers")
def get_active_drivers(
    current_user: dict = Depends(require_admin),
):
    db = get_database()

    drivers = list(
        db.users.find(
            {
                "role": "DRIVER",
                "is_active": {"$ne": False},
            },
            {
                "_id": 0,
                "user_id": 1,
                "full_name": 1,
                "name": 1,
                "email": 1,
            },
        ).sort("full_name", 1)
    )

    result = []

    for driver in drivers:
        result.append({
            "user_id": driver["user_id"],
            "full_name": (
                driver.get("full_name")
                or driver.get("name")
                or "Unnamed Driver"
            ),
            "email": driver.get("email", ""),
        })

    return {
        "success": True,
        "count": len(result),
        "data": result,
    }
