from algorithm.greedy.vehicle_failure_handler import (
    vehicle_failure_handler,
)
from algorithm.greedy.route_recalculator import (
    route_recalculator,
)


class RemainingOrderReassignment:
    """
    Handles reassignment of orders affected by a vehicle failure.

    Workflow:
        1. Detect failed vehicle.
        2. Find affected orders.
        3. Find remaining available vehicles.
        4. Reassign affected orders using Greedy assignment.
        5. Report successfully reassigned and still-unassigned orders.

    This component does not modify the original order dataset.
    """

    def __init__(self):
        self.failure_handler = vehicle_failure_handler
        self.route_recalculator = route_recalculator

    @staticmethod
    def _validate_vehicle(vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "status",
        ]

        for field in required_fields:
            if field not in vehicle:
                raise ValueError(
                    f"Vehicle is missing required field: {field}"
                )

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

    def _get_orders_by_id(
        self,
        orders: list[dict],
    ) -> dict:
        return {
            order["order_id"]: order
            for order in orders
        }

    def reassign(
        self,
        failed_vehicle: dict,
        routes: list[dict],
        all_orders: list[dict],
        all_vehicles: list[dict],
    ) -> dict:
        """
        Reassign orders belonging to a failed vehicle.
        """

        self._validate_vehicle(failed_vehicle)

        for order in all_orders:
            self._validate_order(order)

        for vehicle in all_vehicles:
            self._validate_vehicle(vehicle)

        # --------------------------------------------------
        # Step 1: Detect failure
        # --------------------------------------------------

        failure_result = self.failure_handler.handle_failure(
            vehicle=failed_vehicle,
            routes=routes,
        )

        if not failure_result["failed"]:
            return {
                "success": False,
                "vehicle_id": failed_vehicle["vehicle_id"],
                "affected_order_ids": [],
                "reassigned_order_ids": [],
                "unassigned_order_ids": [],
                "assignments": [],
                "vehicle_loads": {},
                "message": "Vehicle is not failed.",
            }

        affected_order_ids = (
            failure_result["affected_order_ids"]
        )

        # --------------------------------------------------
        # Step 2: Get affected order objects
        # --------------------------------------------------

        orders_by_id = self._get_orders_by_id(
            all_orders
        )

        affected_orders = []

        for order_id in affected_order_ids:
            if order_id not in orders_by_id:
                raise ValueError(
                    f"Affected order {order_id} "
                    f"was not found in all_orders."
                )

            affected_orders.append(
                orders_by_id[order_id]
            )

        # --------------------------------------------------
        # Step 3: Find replacement vehicles
        # --------------------------------------------------

        available_vehicles = []

        for vehicle in all_vehicles:
            vehicle_id = vehicle["vehicle_id"]

            # Never use the failed vehicle.
            if vehicle_id == failed_vehicle["vehicle_id"]:
                continue

            if (
                str(vehicle["status"])
                .strip()
                .upper()
                == "AVAILABLE"
            ):
                available_vehicles.append(vehicle)

        # --------------------------------------------------
        # Step 4: No replacement vehicle
        # --------------------------------------------------

        if not available_vehicles:
            return {
                "success": False,
                "vehicle_id": failed_vehicle["vehicle_id"],
                "affected_order_ids": affected_order_ids,
                "reassigned_order_ids": [],
                "unassigned_order_ids": affected_order_ids,
                "assignments": [],
                "vehicle_loads": {},
                "message": (
                    "No available replacement vehicles."
                ),
            }

        # --------------------------------------------------
        # Step 5: Greedy reassignment
        # --------------------------------------------------

        recalculation_result = (
            self.route_recalculator.recalculate(
                affected_orders=affected_orders,
                available_vehicles=available_vehicles,
            )
        )

        assignments = recalculation_result.get(
            "assignments",
            [],
        )

        unassigned_order_ids = (
            recalculation_result.get(
                "unassigned_order_ids",
                [],
            )
        )

        reassigned_order_ids = [
            assignment["order_id"]
            for assignment in assignments
        ]

        # --------------------------------------------------
        # Step 6: Final result
        # --------------------------------------------------

        return {
            "success": len(unassigned_order_ids) == 0,
            "vehicle_id": failed_vehicle["vehicle_id"],
            "affected_order_ids": affected_order_ids,
            "reassigned_order_ids": reassigned_order_ids,
            "unassigned_order_ids": unassigned_order_ids,
            "assignments": assignments,
            "vehicle_loads": recalculation_result.get(
                "vehicle_loads",
                {},
            ),
            "message": (
                "All affected orders were reassigned."
                if not unassigned_order_ids
                else
                "Some affected orders could not be reassigned."
            ),
        }


remaining_order_reassignment = RemainingOrderReassignment()