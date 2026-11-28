from algorithm.greedy.route_optimizer import greedy_route_optimizer


def create_vehicle(
    capacity_kg=100,
    latitude=23.0225,
    longitude=72.5714,
):
    return {
        "vehicle_id": "TEST_VEHICLE",
        "vehicle_number": "TEST001",
        "capacity_kg": capacity_kg,
        "current_latitude": latitude,
        "current_longitude": longitude,
        "max_route_hours": 8,
        "cost_per_km": 10,
    }


def create_order(
    order_id,
    priority="NORMAL",
    latitude=23.025,
    longitude=72.575,
    weight_kg=10,
    start="09:00",
    end="18:00",
    service_time_min=5,
):
    return {
        "order_id": order_id,
        "priority": priority,
        "latitude": latitude,
        "longitude": longitude,
        "weight_kg": weight_kg,
        "time_window_start": start,
        "time_window_end": end,
        "service_time_min": service_time_min,
    }


# ---------------------------------------------------------
# TEST 1 — All orders feasible
# ---------------------------------------------------------

def test_all_orders_feasible():

    vehicle = create_vehicle(
        capacity_kg=100
    )

    orders = [
        create_order(
            "ORDER_1",
            priority="HIGH",
            latitude=23.025,
            longitude=72.575,
            weight_kg=10,
        ),
        create_order(
            "ORDER_2",
            priority="NORMAL",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["total_stops"] == 2
    assert result["total_load_kg"] == 20
    assert result["unassigned_order_ids"] == []

    print("TEST 1 PASSED — All orders feasible")


# ---------------------------------------------------------
# TEST 2 — Capacity constraint
# ---------------------------------------------------------

def test_capacity_constraint():

    vehicle = create_vehicle(
        capacity_kg=20
    )

    orders = [
        create_order(
            "ORDER_1",
            priority="HIGH",
            weight_kg=10,
        ),
        create_order(
            "ORDER_2",
            priority="NORMAL",
            latitude=23.030,
            longitude=72.580,
            weight_kg=15,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["total_load_kg"] == 10
    assert "ORDER_2" in result["unassigned_order_ids"]

    print("TEST 2 PASSED — Capacity constraint")


# ---------------------------------------------------------
# TEST 3 — Priority selection
# ---------------------------------------------------------

def test_priority_selection():

    vehicle = create_vehicle(
        capacity_kg=100
    )

    orders = [
        create_order(
            "LOW_ORDER",
            priority="LOW",
            latitude=23.025,
            longitude=72.575,
            weight_kg=10,
        ),
        create_order(
            "CRITICAL_ORDER",
            priority="CRITICAL",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["stops"][0]["order_id"] == "CRITICAL_ORDER"

    print("TEST 3 PASSED — Priority selection")


# ---------------------------------------------------------
# TEST 4 — Time window constraint
# ---------------------------------------------------------

def test_time_window_constraint():

    vehicle = create_vehicle(
        capacity_kg=100
    )

    orders = [
        create_order(
            "LATE_ORDER",
            priority="CRITICAL",
            latitude=23.025,
            longitude=72.575,
            weight_kg=10,
            start="09:00",
            end="09:01",
            service_time_min=5,
        ),
        create_order(
            "VALID_ORDER",
            priority="HIGH",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
            start="09:00",
            end="18:00",
            service_time_min=5,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert "LATE_ORDER" in result["unassigned_order_ids"]
    assert "VALID_ORDER" not in result["unassigned_order_ids"]

    print("TEST 4 PASSED — Time window constraint")


# ---------------------------------------------------------
# TEST 5 — Mixed feasible and infeasible orders
# ---------------------------------------------------------

def test_mixed_orders():

    vehicle = create_vehicle(
        capacity_kg=30
    )

    orders = [
        create_order(
            "CRITICAL_INFEASIBLE",
            priority="CRITICAL",
            latitude=23.025,
            longitude=72.575,
            weight_kg=40,
        ),
        create_order(
            "HIGH_FEASIBLE",
            priority="HIGH",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
        ),
        create_order(
            "NORMAL_FEASIBLE",
            priority="NORMAL",
            latitude=23.035,
            longitude=72.585,
            weight_kg=10,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert "CRITICAL_INFEASIBLE" in result[
        "unassigned_order_ids"
    ]

    assert result["total_load_kg"] == 20

    assert result["stops"][0]["order_id"] == "HIGH_FEASIBLE"

    print("TEST 5 PASSED — Mixed feasible/infeasible orders")


# ---------------------------------------------------------
# TEST 6 — No feasible orders
# ---------------------------------------------------------

def test_no_feasible_orders():

    vehicle = create_vehicle(
        capacity_kg=5
    )

    orders = [
        create_order(
            "ORDER_1",
            priority="CRITICAL",
            weight_kg=10,
        ),
        create_order(
            "ORDER_2",
            priority="HIGH",
            weight_kg=20,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["total_stops"] == 0
    assert result["total_load_kg"] == 0
    assert set(result["unassigned_order_ids"]) == {
        "ORDER_1",
        "ORDER_2",
    }

    print("TEST 6 PASSED — No feasible orders")


# ---------------------------------------------------------
# TEST 7 — Exact capacity fit
# ---------------------------------------------------------

def test_exact_capacity():

    vehicle = create_vehicle(
        capacity_kg=20
    )

    orders = [
        create_order(
            "ORDER_1",
            priority="HIGH",
            weight_kg=10,
        ),
        create_order(
            "ORDER_2",
            priority="NORMAL",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["total_load_kg"] == 20
    assert result["remaining_capacity_kg"] == 0
    assert result["unassigned_order_ids"] == []

    print("TEST 7 PASSED — Exact capacity fit")


# ---------------------------------------------------------
# TEST 8 — Route statistics
# ---------------------------------------------------------

def test_route_statistics():

    vehicle = create_vehicle(
        capacity_kg=100
    )

    orders = [
        create_order(
            "ORDER_1",
            priority="HIGH",
            weight_kg=10,
        ),
        create_order(
            "ORDER_2",
            priority="NORMAL",
            latitude=23.030,
            longitude=72.580,
            weight_kg=10,
        ),
    ]

    result = greedy_route_optimizer.build_route(
        vehicle=vehicle,
        orders=orders,
        departure_time="09:00",
    )

    assert result["total_distance_km"] > 0
    assert result["total_duration_min"] > 0
    assert result["estimated_cost"] > 0

    assert len(result["stops"]) == 2

    print("TEST 8 PASSED — Route statistics")


# ---------------------------------------------------------
# RUN ALL TESTS
# ---------------------------------------------------------

if __name__ == "__main__":

    test_all_orders_feasible()
    test_capacity_constraint()
    test_priority_selection()
    test_time_window_constraint()
    test_mixed_orders()
    test_no_feasible_orders()
    test_exact_capacity()
    test_route_statistics()

    print()
    print("=" * 60)
    print("PHASE 12.7 — ALL ROUTE VALIDATION TESTS PASSED")
    print("=" * 60)