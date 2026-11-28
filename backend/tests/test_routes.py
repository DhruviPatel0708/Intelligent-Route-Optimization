
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.dependencies import get_current_user, require_admin

client = TestClient(app)


def customer_user():
    return {
        "user_id": "TEST_CUSTOMER_001",
        "name": "Test Customer",
        "role": "CUSTOMER",
        "is_active": True,
    }


def setup_customer():
    app.dependency_overrides[get_current_user] = customer_user


def teardown_customer():
    app.dependency_overrides.pop(get_current_user, None)


def test_customer_cannot_optimize_fleet_routes():
    setup_customer()
    try:
        response = client.post(
            "/api/routes/optimize",
            json={
                "vehicle_ids": ["TEST_VEHICLE_001"],
                "order_ids": ["TEST_ORDER_001"],
                "departure_time": "09:00",
            },
        )

        assert response.status_code == 403
    finally:
        teardown_customer()


def test_customer_cannot_list_all_routes():
    setup_customer()
    try:
        response = client.get("/api/routes")

        assert response.status_code == 403
    finally:
        teardown_customer()


def test_customer_cannot_view_route_details():
    setup_customer()
    try:
        response = client.get("/api/routes/TEST_ROUTE_001")

        assert response.status_code == 403
    finally:
        teardown_customer()


def test_customer_cannot_update_route_status():
    setup_customer()
    try:
        response = client.patch(
            "/api/routes/TEST_ROUTE_001/status",
            json={"status": "COMPLETED"},
        )

        assert response.status_code == 403
    finally:
        teardown_customer()
