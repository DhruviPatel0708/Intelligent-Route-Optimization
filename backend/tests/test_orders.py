
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.dependencies import get_current_user
from backend.app.api import orders as orders_api


client = TestClient(app)


def test_customer_sees_only_their_own_orders(monkeypatch):
    customer = {
        "user_id": "customer-1",
        "role": "CUSTOMER",
        "full_name": "Customer One",
        "is_active": True,
    }

    # Mock the function imported directly by the orders API.
    monkeypatch.setattr(
        orders_api,
        "get_orders_for_customer",
        lambda user_id: (
            [
                {
                    "order_id": "ORD-1",
                    "customer_user_id": "customer-1",
                    "customer_name": "Customer One",
                }
            ]
            if user_id == "customer-1"
            else []
        ),
    )

    app.dependency_overrides[get_current_user] = lambda: customer

    try:
        response = client.get("/api/orders")

        assert response.status_code == 200

        body = response.json()
        assert body["count"] == 1
        assert len(body["orders"]) == 1
        assert body["orders"][0]["order_id"] == "ORD-1"
        assert body["orders"][0]["customer_user_id"] == "customer-1"
    finally:
        app.dependency_overrides.clear()


def test_customer_cannot_open_another_customers_order(monkeypatch):
    customer = {
        "user_id": "customer-1",
        "role": "CUSTOMER",
        "full_name": "Customer One",
        "is_active": True,
    }

    # This order belongs to customer-2, not the logged-in customer.
    monkeypatch.setattr(
        orders_api,
        "find_order_by_id",
        lambda order_id: {
            "order_id": order_id,
            "customer_user_id": "customer-2",
            "customer_name": "Customer Two",
        },
    )

    app.dependency_overrides[get_current_user] = lambda: customer

    try:
        response = client.get("/api/orders/ORD-OTHER")

        assert response.status_code == 404
    finally:
        app.dependency_overrides.clear()
