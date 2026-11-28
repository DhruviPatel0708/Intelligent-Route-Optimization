
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import (
    APP_NAME,
    APP_VERSION,
)

from backend.app.core.database import (
    check_database_connection,
)

from backend.app.api import (
    auth,
    orders,
    vehicles,
    routes,
    dashboard,
    customer_tracking,
    notifications,
    support,
    emergencies,
)


# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description=(
        "Backend API for Intelligent Route Optimization "
        "using Greedy DSA-based route planning."
    ),
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:5176",
        "http://127.0.0.1:5176",
        "http://localhost:5177",
        "http://127.0.0.1:5177",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# API ROUTERS
# ============================================================

app.include_router(auth.router)

app.include_router(orders.router)

app.include_router(vehicles.router)

app.include_router(routes.router)

app.include_router(dashboard.router)

app.include_router(customer_tracking.router)

app.include_router(notifications.router)

# Help & Support
app.include_router(support.router)

# Emergency Management
app.include_router(emergencies.router)


# ============================================================
# ROOT ENDPOINT
# ============================================================

@app.get("/")
def root():
    return {
        "message": "Intelligent Route Optimization API",
        "status": "running",
        "version": APP_VERSION,
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    database_status = check_database_connection()

    return {
        "status": (
            "healthy"
            if database_status
            else "unhealthy"
        ),
        "database": (
            "connected"
            if database_status
            else "disconnected"
        ),
    }
