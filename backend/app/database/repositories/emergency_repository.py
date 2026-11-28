
from datetime import datetime, timezone
from uuid import uuid4

from backend.app.database.connection import (
    emergency_reports_collection,
)


# ============================================================
# CREATE EMERGENCY REPORT
# ============================================================

def create_emergency_report(
    driver_id: str,
    driver_name: str,
    driver_email: str,
    emergency_type: str,
    severity: str,
    description: str,
    location: str,
    latitude: float | None = None,
    longitude: float | None = None,
) -> dict:

    now = datetime.now(timezone.utc)

    report = {
        "emergency_id": f"EMR-{uuid4().hex[:12].upper()}",
        "driver_id": driver_id,
        "driver_name": driver_name,
        "driver_email": driver_email,
        "emergency_type": emergency_type,
        "severity": severity,
        "description": description,
        "location": location,
        "latitude": latitude,
        "longitude": longitude,
        "status": "REPORTED",
        "admin_note": None,
        "created_at": now,
        "updated_at": now,
        "resolved_at": None,
    }

    emergency_reports_collection.insert_one(report)
    report.pop("_id", None)

    return report


# ============================================================
# GET REPORT BY ID
# ============================================================

def get_emergency_by_id(
    emergency_id: str,
) -> dict | None:

    return emergency_reports_collection.find_one(
        {"emergency_id": emergency_id},
        {"_id": 0},
    )


# ============================================================
# DRIVER: GET OWN EMERGENCY REPORTS
# ============================================================

def get_driver_emergency_reports(
    driver_id: str,
) -> list[dict]:

    return list(
        emergency_reports_collection.find(
            {"driver_id": driver_id},
            {"_id": 0},
        ).sort("created_at", -1)
    )


# ============================================================
# ADMIN: GET ALL EMERGENCY REPORTS
# ============================================================

def get_all_emergency_reports(
    status_filter: str | None = None,
    severity_filter: str | None = None,
) -> list[dict]:

    query = {}

    if status_filter:
        query["status"] = status_filter

    if severity_filter:
        query["severity"] = severity_filter

    return list(
        emergency_reports_collection.find(
            query,
            {"_id": 0},
        ).sort("created_at", -1)
    )


# ============================================================
# ADMIN: UPDATE EMERGENCY REPORT
# ============================================================

def update_emergency_report(
    emergency_id: str,
    status_value: str,
    admin_note: str | None = None,
) -> dict | None:

    now = datetime.now(timezone.utc)

    updates = {
        "status": status_value,
        "updated_at": now,
    }

    if admin_note is not None:
        updates["admin_note"] = admin_note

    if status_value == "RESOLVED":
        updates["resolved_at"] = now
    else:
        updates["resolved_at"] = None

    emergency_reports_collection.update_one(
        {"emergency_id": emergency_id},
        {"$set": updates},
    )

    return get_emergency_by_id(emergency_id)
