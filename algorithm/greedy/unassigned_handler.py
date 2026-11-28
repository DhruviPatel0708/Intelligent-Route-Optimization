from algorithm.greedy.capacity_checker import capacity_checker


class UnassignedOrderHandler:
    """
    Handles orders that cannot be assigned to a vehicle.

    Possible reasons:

        - NO_AVAILABLE_VEHICLE
        - INSUFFICIENT_CAPACITY
        - NO_FEASIBLE_VEHICLE

    This component only determines and records
    why an order remains unassigned.
    """

    def __init__(self):
        pass

    @staticmethod
    def _validate_order(order: dict) -> None:
        required_fields = [
            "order_id",
            "weight_kg",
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

    def determine_reason(
        self,
        order: dict,
        vehicles: list[dict],
        current_loads: dict[str, float],
    ) -> str:
        """
        Determine why an order cannot be assigned.
        """

        self._validate_order(order)

        if not vehicles:
            return "NO_AVAILABLE_VEHICLE"

        for vehicle in vehicles:
            self._validate_vehicle(vehicle)

        available_vehicles = [
            vehicle
            for vehicle in vehicles
            if vehicle.get("status") == "AVAILABLE"
        ]

        if not available_vehicles:
            return "NO_AVAILABLE_VEHICLE"

        order_weight = float(
            order["weight_kg"]
        )

        capacity_possible = False

        for vehicle in available_vehicles:

            vehicle_id = vehicle[
                "vehicle_id"
            ]

            current_load = float(
                current_loads.get(
                    vehicle_id,
                    0.0,
                )
            )

            if capacity_checker.can_accept_order(
                vehicle_capacity_kg=float(
                    vehicle["capacity_kg"]
                ),
                current_load_kg=current_load,
                order_weight_kg=order_weight,
            ):
                capacity_possible = True
                break

        if not capacity_possible:
            return "INSUFFICIENT_CAPACITY"

        return "NO_FEASIBLE_VEHICLE"

    def create_record(
        self,
        order: dict,
        vehicles: list[dict],
        current_loads: dict[str, float],
    ) -> dict:
        """
        Create a structured record for an unassigned order.
        """

        reason = self.determine_reason(
            order=order,
            vehicles=vehicles,
            current_loads=current_loads,
        )

        return {
            "order_id": order["order_id"],
            "weight_kg": float(
                order["weight_kg"]
            ),
            "priority": order.get(
                "priority"
            ),
            "reason": reason,
        }


# Global handler instance
unassigned_order_handler = UnassignedOrderHandler()