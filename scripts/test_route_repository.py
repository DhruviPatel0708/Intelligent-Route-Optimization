
from uuid import uuid4

from backend.app.database.repositories.route_repository import route_repository


def test_route_repository():
    route_id = f"TEST_ROUTE_{uuid4().hex[:10].upper()}"

    test_route = {
        "route_id": route_id,
        "vehicle_id": "TEST_V001",
        "stops": [],
        "total_stops": 0,
        "total_distance_km": 0.0,
        "total_duration_min": 0.0,
        "total_load_kg": 0.0,
        "remaining_capacity_kg": 100.0,
        "estimated_cost": 0.0,
        "unassigned_order_ids": [],
        "status": "PLANNED",
    }

    try:
        # 1. CREATE
        created = route_repository.create_route(test_route)
        assert created["route_id"] == route_id
        print("CREATE: PASSED")

        # 2. READ
        found = route_repository.get_route(route_id)
        assert found is not None
        assert found["status"] == "PLANNED"
        print("READ: PASSED")

        # 3. LIST
        all_routes = route_repository.get_all_routes()
        assert any(r["route_id"] == route_id for r in all_routes)
        print("LIST: PASSED")

        # 4. UPDATE
        updated = route_repository.update_route_status(
            route_id, "IN_PROGRESS"
        )
        assert updated is not None
        assert updated["status"] == "IN_PROGRESS"
        print("UPDATE: PASSED")

        # 5. INVALID STATUS
        try:
            route_repository.update_route_status(route_id, "INVALID")
            raise AssertionError("Invalid status was accepted")
        except ValueError:
            print("INVALID STATUS REJECTION: PASSED")

    finally:
        # 6. CLEANUP
        deleted = route_repository.delete_route(route_id)
        print("DELETE:", "PASSED" if deleted else "NOT FOUND")

        # 7. VERIFY CLEANUP
        remaining = route_repository.get_route(route_id)
        assert remaining is None
        print("CLEANUP CHECK: PASSED")


if __name__ == "__main__":
    test_route_repository()
    print("\nAll route repository tests passed!")
