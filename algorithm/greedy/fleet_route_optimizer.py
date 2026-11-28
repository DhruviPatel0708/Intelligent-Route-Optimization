from algorithm.greedy.route_optimizer import greedy_route_optimizer


class FleetRouteOptimizer:
    """
    Builds routes for multiple vehicles using the existing
    GreedyRouteOptimizer.

    This class is responsible for fleet-level coordination.

    It does NOT replace the Greedy algorithm.
    The individual route decisions are still made by
    GreedyRouteOptimizer and GreedyCandidateSelector.
    """

    def __init__(self):
        self.route_optimizer = greedy_route_optimizer

    @staticmethod
    def _validate_vehicle(vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "capacity_kg",
            "current_latitude",
            "current_longitude",
            "max_route_hours",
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

        if float(vehicle["max_route_hours"]) <= 0:
            raise ValueError(
                "Vehicle max route hours must be greater than 0."
            )

    @staticmethod
    def _validate_orders(orders: list[dict]) -> None:
        required_fields = [
            "order_id",
            "priority",
            "latitude",
            "longitude",
            "weight_kg",
            "time_window_start",
            "time_window_end",
            "service_time_min",
        ]

        for order in orders:
            for field in required_fields:
                if field not in order:
                    raise ValueError(
                        f"Order is missing required field: {field}"
                    )

    @staticmethod
    def _validate_inputs(
        vehicles: list[dict],
        orders: list[dict],
    ) -> None:
        if not vehicles:
            raise ValueError(
                "Vehicle list cannot be empty."
            )

        if not orders:
            raise ValueError(
                "Order list cannot be empty."
            )

        for vehicle in vehicles:
            FleetRouteOptimizer._validate_vehicle(
                vehicle
            )

        FleetRouteOptimizer._validate_orders(
            orders
        )

    @staticmethod
    def _calculate_total_fleet_capacity(
        vehicles: list[dict],
    ) -> float:
        return round(
            sum(
                float(vehicle["capacity_kg"])
                for vehicle in vehicles
            ),
            2,
        )

    @staticmethod
    def _calculate_total_order_weight(
        orders: list[dict],
    ) -> float:
        return round(
            sum(
                float(order["weight_kg"])
                for order in orders
            ),
            2,
        )

    @staticmethod
    def _get_remaining_orders(
        orders: list[dict],
        assigned_order_ids: set[str],
    ) -> list[dict]:
        return [
            order
            for order in orders
            if order["order_id"]
            not in assigned_order_ids
        ]

    def optimize_fleet(
        self,
        vehicles: list[dict],
        orders: list[dict],
        departure_time: str,
    ) -> dict:
        """
        Build routes for the complete fleet.

        Each vehicle receives a route using the existing
        GreedyRouteOptimizer.

        Orders already assigned to a previous vehicle
        are removed from the candidate pool.

        Returns fleet-level route information and statistics.
        """

        self._validate_inputs(
            vehicles=vehicles,
            orders=orders,
        )

        assigned_order_ids: set[str] = set()

        vehicle_routes = []

        remaining_orders = [
            dict(order)
            for order in orders
        ]

        total_distance = 0.0
        total_duration = 0.0
        total_load = 0.0
        total_cost = 0.0

        for vehicle in vehicles:

            if not remaining_orders:
                break

            route = self.route_optimizer.build_route(
                vehicle=vehicle,
                orders=remaining_orders,
                departure_time=departure_time,
            )

            vehicle_routes.append(route)

            # -------------------------------------------------
            # Collect orders assigned to this vehicle
            # -------------------------------------------------

            route_order_ids = {
                stop["order_id"]
                for stop in route["stops"]
            }

            assigned_order_ids.update(
                route_order_ids
            )

            # -------------------------------------------------
            # Remove assigned orders from future vehicles
            # -------------------------------------------------

            remaining_orders = (
                self._get_remaining_orders(
                    orders=remaining_orders,
                    assigned_order_ids=assigned_order_ids,
                )
            )

            # -------------------------------------------------
            # Fleet statistics
            # -------------------------------------------------

            total_distance += route[
                "total_distance_km"
            ]

            total_duration += route[
                "total_duration_min"
            ]

            total_load += route[
                "total_load_kg"
            ]

            total_cost += route[
                "estimated_cost"
            ]

        # -----------------------------------------------------
        # Final unassigned orders
        # -----------------------------------------------------

        unassigned_order_ids = [
            order["order_id"]
            for order in remaining_orders
        ]

        # -----------------------------------------------------
        # Fleet capacity
        # -----------------------------------------------------

        total_fleet_capacity = (
            self._calculate_total_fleet_capacity(
                vehicles
            )
        )

        total_order_weight = (
            self._calculate_total_order_weight(
                orders
            )
        )

        # -----------------------------------------------------
        # Final result
        # -----------------------------------------------------

        return {
            "total_vehicles": len(vehicles),

            "vehicles_used": len(
                vehicle_routes
            ),

            "total_orders": len(orders),

            "assigned_orders": len(
                assigned_order_ids
            ),

            "unassigned_orders": len(
                unassigned_order_ids
            ),

            "total_order_weight_kg": (
                total_order_weight
            ),

            "total_fleet_capacity_kg": (
                total_fleet_capacity
            ),

            "fleet_remaining_capacity_kg": round(
                total_fleet_capacity
                - total_load,
                2,
            ),

            "total_distance_km": round(
                total_distance,
                2,
            ),

            "total_duration_min": round(
                total_duration,
                2,
            ),

            "total_load_kg": round(
                total_load,
                2,
            ),

            "total_estimated_cost": round(
                total_cost,
                2,
            ),

            "unassigned_order_ids": (
                unassigned_order_ids
            ),

            "routes": vehicle_routes,
        }


fleet_route_optimizer = FleetRouteOptimizer()