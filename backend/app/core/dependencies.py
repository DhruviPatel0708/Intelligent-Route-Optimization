from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt

from backend.app.core.config import JWT_SECRET_KEY
from backend.app.core.database import get_database


# ============================================================
# AUTHENTICATION
# ============================================================

security = HTTPBearer()

JWT_ALGORITHM = "HS256"


# ============================================================
# GET CURRENT USER
# ============================================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    """
    Validate the JWT access token and return
    the corresponding user from MongoDB.
    """

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token.",
            )

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    db = get_database()

    user = db.users.find_one(
        {"user_id": user_id},
        {"_id": 0},
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive.",
        )

    return user


# ============================================================
# ROLE CHECK
# ============================================================

def require_role(*allowed_roles: str):

    def role_checker(
        current_user=Depends(get_current_user),
    ):
        user_role = current_user.get("role")

        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Access denied. Required role: "
                    f"{', '.join(allowed_roles)}"
                ),
            )

        return current_user

    return role_checker


# ============================================================
# ROLE-SPECIFIC DEPENDENCIES
# ============================================================

def require_admin(
    current_user=Depends(require_role("ADMIN")),
):
    return current_user


def require_driver(
    current_user=Depends(require_role("DRIVER")),
):
    return current_user


def require_customer(
    current_user=Depends(require_role("CUSTOMER")),
):
    return current_user