
from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.core.dependencies import require_admin, require_driver

from backend.app.database.repositories.emergency_repository import (
    create_emergency_report,
    get_driver_emergency_reports,
    get_all_emergency_reports,
    get_emergency_by_id,
    update_emergency_report,
)

from backend.app.schemas.emergency import (
    EmergencyReportCreate,
    EmergencyReportUpdate,
)


router = APIRouter(
    prefix="/api/emergencies",
    tags=["Emergency Management"],
)


# ============================================================
# DRIVER: SUBMIT EMERGENCY REPORT
# ============================================================

@router.post(
    "/reports",
    status_code=status.HTTP_201_CREATED,
)
def submit_emergency_report(
    report: EmergencyReportCreate,
    current_user=Depends(require_driver),
):
    driver_id = current_user.get("user_id")

    if not driver_id:
        raise HTTPException(
            status_code=401,
            detail="Driver account information is missing.",
        )

    return create_emergency_report(
        driver_id=driver_id,
        driver_name=current_user.get("full_name", "Unknown Driver"),
        driver_email=current_user.get("email", ""),
        emergency_type=report.emergency_type,
        severity=report.severity,
        description=report.description,
        location=report.location,
        latitude=report.latitude,
        longitude=report.longitude,
    )


# ============================================================
# DRIVER: VIEW OWN EMERGENCY REPORTS
# ============================================================

@router.get("/my-reports")
def get_my_emergency_reports(
    current_user=Depends(require_driver),
):
    driver_id = current_user.get("user_id")

    if not driver_id:
        raise HTTPException(
            status_code=401,
            detail="Driver account information is missing.",
        )

    return get_driver_emergency_reports(driver_id)


# ============================================================
# ADMIN: VIEW ALL EMERGENCY REPORTS
# ============================================================

@router.get("/admin/reports")
def get_admin_emergency_reports(
    status_filter: str | None = Query(default=None),
    severity_filter: str | None = Query(default=None),
    current_user=Depends(require_admin),
):
    allowed_statuses = {
        "REPORTED",
        "ACKNOWLEDGED",
        "INVESTIGATING",
        "RESOLVED",
    }

    allowed_severities = {
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL",
    }

    if status_filter and status_filter not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid emergency status filter.",
        )

    if severity_filter and severity_filter not in allowed_severities:
        raise HTTPException(
            status_code=400,
            detail="Invalid emergency severity filter.",
        )

    return get_all_emergency_reports(
        status_filter=status_filter,
        severity_filter=severity_filter,
    )


# ============================================================
# ADMIN: VIEW ONE EMERGENCY REPORT
# ============================================================

@router.get("/admin/reports/{emergency_id}")
def get_admin_emergency_report(
    emergency_id: str,
    current_user=Depends(require_admin),
):
    report = get_emergency_by_id(emergency_id)

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Emergency report not found.",
        )

    return report


# ============================================================
# ADMIN: UPDATE EMERGENCY STATUS AND RESPONSE
# ============================================================

@router.patch("/admin/reports/{emergency_id}")
def update_admin_emergency_report(
    emergency_id: str,
    update_data: EmergencyReportUpdate,
    current_user=Depends(require_admin),
):
    existing_report = get_emergency_by_id(emergency_id)

    if not existing_report:
        raise HTTPException(
            status_code=404,
            detail="Emergency report not found.",
        )

    updated_report = update_emergency_report(
        emergency_id=emergency_id,
        status_value=update_data.status,
        admin_note=update_data.admin_note,
    )

    return updated_report
