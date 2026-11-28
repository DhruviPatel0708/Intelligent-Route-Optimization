
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.dependencies import (
    get_current_user,
    require_role,
)


client = TestClient(app)


def customer_user():
    return {
        "user_id": "TEST_CUSTOMER_001",
        "name": "Test Customer",
        "role": "CUSTOMER",
        "is_active": True,
    }


def setup_customer():
    # Simulate an authenticated customer without MongoDB.
    app.dependency_overrides[get_current_user] = customer_user


def teardown_customer():
    app.dependency_overrides.pop(get_current_user, None)


def test_customer_cannot_create_vehicle():
    setup_customer()

    try:
        response = client.post(
            "/api/vehicles/",
            json={
                "vehicle_id": "TEST_VEHICLE_001",
                "vehicle_number": "TEST-001",
                "vehicle_type": "VAN",
                "capacity_kg": 100,
                "current_latitude": 23.0225,
                "current_longitude": 72.5714,
                "status": "AVAILABLE",
                "driver_id": "TEST_DRIVER_001",
                "max_route_hours": 8,
                "cost_per_km": 10,
            },
        )

        assert response.status_code == 403
    finally:
        teardown_customer()


def test_customer_cannot_update_vehicle():
    setup_customer()

    try:
        response = client.patch(
            "/api/vehicles/TEST_VEHICLE_001",
            json={"status": "MAINTENANCE"},
        )

        assert response.status_code == 403
    finally:
        teardown_customer()


def test_customer_cannot_delete_vehicle():
    setup_customer()

    try:
        response = client.delete(
            "/api/vehicles/TEST_VEHICLE_001"
        )

        assert response.status_code == 403
    finally:
        teardown_customer()

from unittest.mock import patch


def admin_user():
    return {
        "user_id": "TEST_ADMIN_001",
        "name": "Test Admin",
        "role": "ADMIN",
        "is_active": True,
    }


def setup_admin():
    app.dependency_overrides[get_current_user] = admin_user


def teardown_admin():
    app.dependency_overrides.pop(get_current_user, None)


def test_admin_cannot_assign_vehicle_to_nonexistent_driver():
    setup_admin()

    try:
        with (
            patch(
                "backend.app.api.vehicles.find_vehicle_by_id",
                return_value={
                    "vehicle_id": "TEST_VEHICLE_001",
                    "driver_id": "DRV001",
                },
            ),
            patch(
                "backend.app.api.vehicles.update_vehicle",
                return_value=None,
            ),
        ):
            response = client.patch(
                "/api/vehicles/TEST_VEHICLE_001",
                json={"driver_id": "NONEXISTENT_DRIVER"},
            )

        # This assertion is expected to fail until
        # the backend validates driver assignments.
        assert response.status_code == 404

    finally:
        teardown_admin()
