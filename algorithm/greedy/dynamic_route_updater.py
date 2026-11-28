from algorithm.greedy.vehicle_failure_handler import (
    vehicle_failure_handler,
)
from algorithm.greedy.remaining_order_reassignment import (
    remaining_order_reassignment,
)
from algorithm.greedy.route_optimizer import (
    greedy_route_optimizer,
)
from algorithm.greedy.fleet_statistics import (
    fleet_statistics,
)
from algorithm.greedy.fleet_validator import (
    fleet_validator,
)


class DynamicRouteUpdater:
    """
    Handles dynamic route updates after a disruption.

    Current supported disruption:
        - Vehicle failure

    Workflow:
        1. Detect the failed vehicle.
        2. Identify affected orders.
        3. Reassign affected orders using Greedy logic.
        4. Build new routes for replacement vehicles.
        5. Calculate updated fleet statistics.
        6. Validate the updated fleet result.

    This component does not modify the original datasets.
    """

    def __init__(self):
        self.failure_handler = vehicle_failure_handler
        self.reassignment_handler = (
            remaining_order_reassignment
        )
        self.route_optimizer = greedy_route_optimizer
        self.statistics = fleet_statistics
        self.validator = fleet_validator

    @staticmethod
    def _validate_vehicle(vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "capacity_kg",
            "status",
            "current_latitude",
            "current_longitude",
            "cost_per_km",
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
            "latitude",
            "longitude",
            "priority",
            "time_window_start",
            "time_window_end",
            "service_time_min",
        ]

        for field in required_fields:
            if field not in order:
                raise ValueError(
                    f"Order is missing required field: {field}"
                )

    def _build_order_groups(
        self,
        assignments: list[dict],
        orders: list[dict],
    ) -> dict[str, list[dict]]:
        """
        Group reassigned order objects by vehicle.
        """

        orders_by_id = {
            order["order_id"]: order
            for order in orders
        }

        grouped_orders = {}

        for assignment in assignments:
            order_id = assignment["order_id"]
            vehicle_id = assignment["vehicle_id"]

            if order_id not in orders_by_id:
                raise ValueError(
                    f"Assigned order {order_id} "
                    f"was not found in order list."
                )

            grouped_orders.setdefault(
                vehicle_id,
                [],
            ).append(
                orders_by_id[order_id]
            )

        return grouped_orders

    def update_after_vehicle_failure(
        self,
        failed_vehicle: dict,
        current_routes: list[dict],
        all_orders: list[dict],
        all_vehicles: list[dict],
        departure_time: str = "09:00",
    ) -> dict:
        """
        Rebuild affected routes after a vehicle failure.
        """

        self._validate_vehicle(failed_vehicle)

        for order in all_orders:
            self._validate_order(order)

        for vehicle in all_vehicles:
            self._validate_vehicle(vehicle)

        # --------------------------------------------------
        # Step 1: Detect vehicle failure
        # --------------------------------------------------

        failure_result = (
            self.failure_handler.handle_failure(
                vehicle=failed_vehicle,
                routes=current_routes,
            )
        )

        if not failure_result["failed"]:
            return {
                "success": False,
                "updated": False,
                "vehicle_id": failed_vehicle["vehicle_id"],
                "message": "Vehicle is not failed.",
            }

        affected_order_ids = (
            failure_result["affected_order_ids"]
        )

        # --------------------------------------------------
        # Step 2: Reassign affected orders
        # --------------------------------------------------

        reassignment_result = (
            self.reassignment_handler.reassign(
                failed_vehicle=failed_vehicle,
                routes=current_routes,
                all_orders=all_orders,
                all_vehicles=all_vehicles,
            )
        )

        assignments = reassignment_result.get(
            "assignments",
            [],
        )

        unassigned_order_ids = (
            reassignment_result.get(
                "unassigned_order_ids",
                [],
            )
        )

        # --------------------------------------------------
        # Step 3: Stop if nothing can be reassigned
        # --------------------------------------------------

        if not assignments:
            return {
                "success": False,
                "updated": False,
                "vehicle_id": failed_vehicle["vehicle_id"],
                "affected_order_ids": affected_order_ids,
                "reassigned_order_ids": [],
                "unassigned_order_ids": (
                    unassigned_order_ids
                ),
                "routes": [],
                "statistics": None,
                "validation": None,
                "message": (
                    "No affected orders could be reassigned."
                ),
            }

        # --------------------------------------------------
        # Step 4: Group orders by replacement vehicle
        # --------------------------------------------------

        grouped_orders = self._build_order_groups(
            assignments,
            all_orders,
        )

        vehicles_by_id = {
            vehicle["vehicle_id"]: vehicle
            for vehicle in all_vehicles
        }

        updated_routes = []

        # --------------------------------------------------
        # Step 5: Build new routes
        # --------------------------------------------------

        for vehicle_id, vehicle_orders in (
            grouped_orders.items()
        ):

            vehicle = vehicles_by_id.get(vehicle_id)

            if vehicle is None:
                raise ValueError(
                    f"Replacement vehicle {vehicle_id} "
                    f"was not found."
                )

            route = self.route_optimizer.build_route(
                vehicle=vehicle,
                orders=vehicle_orders,
                departure_time=departure_time,
            )

            updated_routes.append(route)

        # --------------------------------------------------
        # Step 6: Calculate statistics
        # --------------------------------------------------

        statistics = self.statistics.calculate(
            vehicles=all_vehicles,
            orders=all_orders,
            routes=updated_routes,
            unassigned_order_ids=unassigned_order_ids,
        )

        # --------------------------------------------------
        # Step 7: Validate updated fleet
        # --------------------------------------------------

        validation = self.validator.validate(
            vehicles=[
                vehicle
                for vehicle in all_vehicles
                if vehicle["vehicle_id"]
                != failed_vehicle["vehicle_id"]
            ],
            orders=all_orders,
            routes=updated_routes,
            unassigned_order_ids=unassigned_order_ids,
        )

        # --------------------------------------------------
        # Step 8: Final result
        # --------------------------------------------------

        return {
            "success": len(unassigned_order_ids) == 0,
            "updated": True,
            "vehicle_id": failed_vehicle["vehicle_id"],
            "affected_order_ids": affected_order_ids,
            "reassigned_order_ids": [
                assignment["order_id"]
                for assignment in assignments
            ],
            "unassigned_order_ids": (
                unassigned_order_ids
            ),
            "routes": updated_routes,
            "statistics": statistics,
            "validation": validation,
            "message": (
                "Dynamic route update completed successfully."
                if not unassigned_order_ids
                else
                "Dynamic route update completed with "
                "unassigned orders."
            ),
        }


dynamic_route_updater = DynamicRouteUpdater()