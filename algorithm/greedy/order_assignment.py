from algorithm.greedy.vehicle_selector import greedy_vehicle_selector
from algorithm.distance.vehicle_order_distance import (
    vehicle_order_distance_service,
)


class GreedyOrderAssignment:
    """
    Assigns delivery orders to suitable vehicles.

    The assignment process:
        1. Checks every vehicle for the order.
        2. Calculates vehicle -> order road distance.
        3. Checks vehicle availability.
        4. Checks remaining capacity.
        5. Uses GreedyVehicleSelector to choose the vehicle.
        6. Updates the selected vehicle's load.
        7. Continues with the next order.

    Route sequencing is NOT performed here.
    It remains the responsibility of GreedyRouteOptimizer.
    """

    def __init__(self):
        self.vehicle_selector = greedy_vehicle_selector
        self.distance_service = vehicle_order_distance_service

    @staticmethod
    def _validate_order(order: dict) -> None:
        required_fields = [
            "order_id",
            "weight_kg",
            "latitude",
            "longitude",
            "priority",
        ]

        for field in required_fields:
            if field not in order:
                raise ValueError(
                    f"Order is missing required field: {field}"
                )

        if float(order["weight_kg"]) <= 0:
            raise ValueError(
                "Order weight must be greater than 0."
            )

    @staticmethod
    def _validate_vehicle(vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "capacity_kg",
            "status",
            "cost_per_km",
        ]

        for field in required_fields:
            if field not in vehicle:
                raise ValueError(
                    f"Vehicle is missing required field: {field}"
                )

        if float(vehicle["capacity_kg"]) <= 0:
            raise ValueError(
                "Vehicle capacity must be greater than 0."
            )

    def _calculate_vehicle_distances(
        self,
        order: dict,
        vehicles: list[dict],
    ) -> dict[str, float]:
        """
        Calculate road distance from every vehicle
        to the given order.

        Uses the existing VehicleOrderDistanceService,
        which internally uses OSRM.
        """

        distances = {}

        for vehicle in vehicles:

            vehicle_id = vehicle["vehicle_id"]

            try:
                result = (
                    self.distance_service
                    .calculate_vehicle_to_order(
                        vehicle_id=vehicle_id,
                        order_id=order["order_id"],
                    )
                )

                distances[vehicle_id] = float(
                    result["distance_km"]
                )

            except ValueError:
                # The test may use temporary orders that
                # do not exist in MongoDB. In that case,
                # calculate the distance directly using
                # the coordinates supplied in the order.
                from algorithm.distance.distance_matrix import (
                    distance_matrix_service,
                )

                vehicle_location = (
                    float(vehicle["current_latitude"]),
                    float(vehicle["current_longitude"]),
                )

                order_location = (
                    float(order["latitude"]),
                    float(order["longitude"]),
                )

                result = (
                    distance_matrix_service.calculate_pair(
                        vehicle_location,
                        order_location,
                    )
                )

                distances[vehicle_id] = float(
                    result["distance_km"]
                )

        return distances

    def assign_order(
        self,
        order: dict,
        vehicles: list[dict],
        current_loads: dict[str, float],
    ) -> dict | None:
        """
        Assign one order to the most suitable vehicle.

        Returns the selected vehicle information,
        or None when no vehicle can accept the order.
        """

        self._validate_order(order)

        for vehicle in vehicles:
            self._validate_vehicle(vehicle)

        vehicle_distances = (
            self._calculate_vehicle_distances(
                order=order,
                vehicles=vehicles,
            )
        )

        selected_vehicle = (
            self.vehicle_selector.select_vehicle(
                vehicles=vehicles,
                order_weight_kg=float(
                    order["weight_kg"]
                ),
                current_loads=current_loads,
                vehicle_distances=vehicle_distances,
            )
        )

        if selected_vehicle is None:
            return None

        vehicle_id = selected_vehicle[
            "vehicle_id"
        ]

        previous_load = float(
            current_loads.get(
                vehicle_id,
                0.0,
            )
        )

        new_load = (
            previous_load
            + float(order["weight_kg"])
        )

        return {
            "order_id": order["order_id"],
            "vehicle_id": vehicle_id,
            "vehicle_number": selected_vehicle[
                "vehicle_number"
            ],
            "priority": order["priority"],
            "order_weight_kg": float(
                order["weight_kg"]
            ),
            "distance_km": selected_vehicle[
                "distance_km"
            ],
            "vehicle_score": selected_vehicle[
                "vehicle_score"
            ],
            "previous_load_kg": round(
                previous_load,
                2,
            ),
            "new_load_kg": round(
                new_load,
                2,
            ),
            "remaining_capacity_kg": round(
                selected_vehicle[
                    "remaining_capacity_kg"
                ]
                - float(order["weight_kg"]),
                2,
            ),
        }

    def assign_orders(
        self,
        orders: list[dict],
        vehicles: list[dict],
    ) -> dict:
        """
        Assign all orders to the available vehicles.

        Orders are processed in the order supplied.

        Returns:
            assignments
            unassigned orders
            vehicle loads
            assignment statistics
        """

        if not orders:
            raise ValueError(
                "Order list cannot be empty."
            )

        if not vehicles:
            raise ValueError(
                "Vehicle list cannot be empty."
            )

        current_loads = {
            vehicle["vehicle_id"]: 0.0
            for vehicle in vehicles
        }

        assignments = []

        unassigned_orders = []

        for order in orders:

            result = self.assign_order(
                order=order,
                vehicles=vehicles,
                current_loads=current_loads,
            )

            if result is None:
                unassigned_orders.append(
                    order["order_id"]
                )
                continue

            vehicle_id = result[
                "vehicle_id"
            ]

            current_loads[vehicle_id] = (
                result["new_load_kg"]
            )

            assignments.append(
                result
            )

        return {
            "total_orders": len(orders),
            "assigned_orders": len(
                assignments
            ),
            "unassigned_orders": len(
                unassigned_orders
            ),
            "assignments": assignments,
            "unassigned_order_ids": (
                unassigned_orders
            ),
            "vehicle_loads": {
                vehicle_id: round(
                    load,
                    2,
                )
                for vehicle_id, load
                in current_loads.items()
            },
        }


greedy_order_assignment = GreedyOrderAssignment()