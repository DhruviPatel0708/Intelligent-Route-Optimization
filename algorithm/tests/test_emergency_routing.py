from algorithm.greedy.emergency_detector import (
    emergency_order_detector,
)
from algorithm.greedy.emergency_priority import (
    emergency_priority_handler,
)
from algorithm.greedy.vehicle_failure_handler import (
    vehicle_failure_handler,
)
from algorithm.greedy.remaining_order_reassignment import (
    remaining_order_reassignment,
)
from algorithm.greedy.dynamic_route_updater import (
    dynamic_route_updater,
)


def test_emergency_order_detection():
    order = {
        "order_id": "EMG001",
        "priority": "CRITICAL",
        "weight_kg": 10,
        "special_handling": "NONE",
    }

    result = emergency_order_detector.classify_order(
        order
    )

    assert result["is_emergency"] is True
    assert result["reason"] == "CRITICAL_PRIORITY"


def test_emergency_handling_detection():
    order = {
        "order_id": "EMG002",
        "priority": "HIGH",
        "weight_kg": 10,
        "special_handling": "EMERGENCY",
    }

    result = emergency_order_detector.classify_order(
        order
    )

    assert result["is_emergency"] is True
    assert result["reason"] == "EMERGENCY_HANDLING"


def test_normal_order_detection():
    order = {
        "order_id": "ORD001",
        "priority": "NORMAL",
        "weight_kg": 10,
        "special_handling": "NONE",
    }

    result = emergency_order_detector.classify_order(
        order
    )

    assert result["is_emergency"] is False
    assert result["reason"] == "NOT_EMERGENCY"


def test_emergency_priority_over_normal_high():
    candidates = [
        {
            "order_id": "NORMAL_HIGH",
            "priority": "HIGH",
            "is_emergency": False,
            "greedy_score": 0.90,
        },
        {
            "order_id": "EMERGENCY_HIGH",
            "priority": "HIGH",
            "is_emergency": True,
            "greedy_score": 0.40,
        },
    ]

    selected = (
        emergency_priority_handler.select_best_candidate(
            candidates
        )
    )

    assert selected["order_id"] == "EMERGENCY_HIGH"


def test_emergency_priority_over_critical():
    candidates = [
        {
            "order_id": "CRITICAL",
            "priority": "CRITICAL",
            "is_emergency": False,
            "greedy_score": 0.95,
        },
        {
            "order_id": "EMERGENCY",
            "priority": "HIGH",
            "is_emergency": True,
            "greedy_score": 0.40,
        },
    ]

    ranked = (
        emergency_priority_handler.sort_candidates(
            candidates
        )
    )

    assert ranked[0]["order_id"] == "EMERGENCY"


def test_vehicle_failure_detection():
    vehicle = {
        "vehicle_id": "V002",
        "status": "FAILED",
    }

    routes = [
        {
            "vehicle_id": "V002",
            "stops": [
                {"order_id": "ORD001"},
                {"order_id": "ORD002"},
            ],
        }
    ]

    result = vehicle_failure_handler.handle_failure(
        vehicle,
        routes,
    )

    assert result["failed"] is True
    assert result["affected_order_ids"] == [
        "ORD001",
        "ORD002",
    ]
    assert result["reassignment_required"] is True


def test_successful_order_reassignment():
    failed_vehicle = {
        "vehicle_id": "V002",
        "status": "FAILED",
    }

    routes = [
        {
            "vehicle_id": "V002",
            "stops": [
                {"order_id": "ORD001"},
                {"order_id": "ORD002"},
            ],
        }
    ]

    orders = [
        {
            "order_id": "ORD001",
            "weight_kg": 10,
            "latitude": 23.0225,
            "longitude": 72.5714,
            "priority": "HIGH",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
        {
            "order_id": "ORD002",
            "weight_kg": 10,
            "latitude": 23.2156,
            "longitude": 72.6369,
            "priority": "NORMAL",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
    ]

    vehicles = [
        {
            "vehicle_id": "V001",
            "vehicle_number": "GJ01AA1001",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "AVAILABLE",
            "driver_id": "DRV001",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
        {
            "vehicle_id": "V002",
            "vehicle_number": "GJ01AA1002",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "FAILED",
            "driver_id": "DRV002",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
        {
            "vehicle_id": "V003",
            "vehicle_number": "GJ01AA1003",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "AVAILABLE",
            "driver_id": "DRV003",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
    ]

    result = (
        remaining_order_reassignment.reassign(
            failed_vehicle,
            routes,
            orders,
            vehicles,
        )
    )

    assert result["success"] is True
    assert result["reassigned_order_ids"] == [
        "ORD001",
        "ORD002",
    ]
    assert result["unassigned_order_ids"] == []


def test_capacity_limited_reassignment():
    failed_vehicle = {
        "vehicle_id": "V002",
        "status": "FAILED",
    }

    routes = [
        {
            "vehicle_id": "V002",
            "stops": [
                {"order_id": "ORD001"},
                {"order_id": "ORD002"},
            ],
        }
    ]

    orders = [
        {
            "order_id": "ORD001",
            "weight_kg": 20,
            "latitude": 23.0225,
            "longitude": 72.5714,
            "priority": "HIGH",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
        {
            "order_id": "ORD002",
            "weight_kg": 20,
            "latitude": 23.2156,
            "longitude": 72.6369,
            "priority": "NORMAL",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
    ]

    vehicles = [
        {
            "vehicle_id": "V001",
            "vehicle_number": "GJ01AA1001",
            "capacity_kg": 20,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "AVAILABLE",
            "driver_id": "DRV001",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
        {
            "vehicle_id": "V002",
            "vehicle_number": "GJ01AA1002",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "FAILED",
            "driver_id": "DRV002",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
    ]

    result = (
        remaining_order_reassignment.reassign(
            failed_vehicle,
            routes,
            orders,
            vehicles,
        )
    )

    assert result["success"] is False
    assert result["reassigned_order_ids"] == [
        "ORD001"
    ]
    assert result["unassigned_order_ids"] == [
        "ORD002"
    ]


def test_dynamic_route_update():
    failed_vehicle = {
        "vehicle_id": "V002",
        "vehicle_number": "GJ01AA1002",
        "capacity_kg": 30,
        "current_latitude": 23.0225,
        "current_longitude": 72.5714,
        "status": "FAILED",
        "driver_id": "DRV002",
        "max_route_hours": 8,
        "cost_per_km": 12,
    }

    current_routes = [
        {
            "vehicle_id": "V002",
            "stops": [
                {"order_id": "ORD001"},
                {"order_id": "ORD002"},
            ],
        }
    ]

    orders = [
        {
            "order_id": "ORD001",
            "weight_kg": 10,
            "latitude": 23.0225,
            "longitude": 72.5714,
            "priority": "HIGH",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
        {
            "order_id": "ORD002",
            "weight_kg": 10,
            "latitude": 23.2156,
            "longitude": 72.6369,
            "priority": "NORMAL",
            "time_window_start": "09:00",
            "time_window_end": "18:00",
            "service_time_min": 5,
        },
    ]

    vehicles = [
        {
            "vehicle_id": "V001",
            "vehicle_number": "GJ01AA1001",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "AVAILABLE",
            "driver_id": "DRV001",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
        failed_vehicle,
        {
            "vehicle_id": "V003",
            "vehicle_number": "GJ01AA1003",
            "capacity_kg": 30,
            "current_latitude": 23.0225,
            "current_longitude": 72.5714,
            "status": "AVAILABLE",
            "driver_id": "DRV003",
            "max_route_hours": 8,
            "cost_per_km": 12,
        },
    ]

    result = (
        dynamic_route_updater.update_after_vehicle_failure(
            failed_vehicle=failed_vehicle,
            current_routes=current_routes,
            all_orders=orders,
            all_vehicles=vehicles,
        )
    )

    assert result["success"] is True
    assert result["updated"] is True

    assert result["reassigned_order_ids"] == [
        "ORD001",
        "ORD002",
    ]

    assert result["unassigned_order_ids"] == []

    route_vehicle_ids = {
        route["vehicle_id"]
        for route in result["routes"]
    }

    assert "V002" not in route_vehicle_ids
    assert "V001" in route_vehicle_ids
    assert "V003" in route_vehicle_ids

    assert result["validation"]["valid"] is True