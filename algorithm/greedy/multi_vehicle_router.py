from algorithm.greedy.order_assignment import (
    greedy_order_assignment,
)
from algorithm.greedy.route_optimizer import (
    greedy_route_optimizer,
)


class MultiVehicleRouter:
    """
    Builds routes for multiple vehicles.

    The process is:

        1. Assign orders to vehicles.
        2. Group assigned orders by vehicle.
        3. Build a Greedy route for every vehicle.
        4. Determine actual routed/unassigned orders.
        5. Calculate fleet-level statistics.

    Order assignment is handled by GreedyOrderAssignment.

    Route sequencing is handled by GreedyRouteOptimizer.

    This class only coordinates both components.
    """

    def __init__(self):
        self.order_assignment = (
            greedy_order_assignment
        )

        self.route_optimizer = (
            greedy_route_optimizer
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

    @staticmethod
    def _group_orders_by_vehicle(
        orders: list[dict],
        assignments: list[dict],
    ) -> dict[str, list[dict]]:
        """
        Group complete order objects by their assigned vehicle.
        """

        order_lookup = {
            order["order_id"]: order
            for order in orders
        }

        grouped_orders = {}

        for assignment in assignments:

            order_id = assignment[
                "order_id"
            ]

            vehicle_id = assignment[
                "vehicle_id"
            ]

            if vehicle_id not in grouped_orders:
                grouped_orders[vehicle_id] = []

            if order_id not in order_lookup:
                raise ValueError(
                    f"Assigned order not found: {order_id}"
                )

            grouped_orders[
                vehicle_id
            ].append(
                order_lookup[order_id]
            )

        return grouped_orders

    @staticmethod
    def _get_vehicle_lookup(
        vehicles: list[dict],
    ) -> dict[str, dict]:
        return {
            vehicle["vehicle_id"]: vehicle
            for vehicle in vehicles
        }

    @staticmethod
    def _calculate_fleet_statistics(
        routes: list[dict],
    ) -> dict:
        total_distance = sum(
            route["total_distance_km"]
            for route in routes
        )

        total_duration = sum(
            route["total_duration_min"]
            for route in routes
        )

        total_load = sum(
            route["total_load_kg"]
            for route in routes
        )

        total_cost = sum(
            route["estimated_cost"]
            for route in routes
        )

        total_stops = sum(
            route["total_stops"]
            for route in routes
        )

        return {
            "vehicles_with_routes": len(
                routes
            ),
            "total_stops": total_stops,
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
        }

    def build_multi_vehicle_routes(
        self,
        vehicles: list[dict],
        orders: list[dict],
        departure_time: str,
    ) -> dict:
        """
        Assign orders and construct routes for every
        vehicle that receives at least one order.

        Final assignment statistics are based on
        successfully constructed route stops.
        """

        self._validate_inputs(
            vehicles=vehicles,
            orders=orders,
        )

        # -----------------------------------------------------
        # Step 1 — Assign orders to vehicles
        # -----------------------------------------------------

        assignment_result = (
            self.order_assignment.assign_orders(
                orders=orders,
                vehicles=vehicles,
            )
        )

        assignments = assignment_result[
            "assignments"
        ]

        # -----------------------------------------------------
        # Step 2 — Group assigned orders by vehicle
        # -----------------------------------------------------

        grouped_orders = (
            self._group_orders_by_vehicle(
                orders=orders,
                assignments=assignments,
            )
        )

        vehicle_lookup = (
            self._get_vehicle_lookup(
                vehicles
            )
        )

        routes = []

        # -----------------------------------------------------
        # Step 3 — Build actual routes
        # -----------------------------------------------------

        for vehicle_id, vehicle_orders in (
            grouped_orders.items()
        ):

            vehicle = vehicle_lookup.get(
                vehicle_id
            )

            if vehicle is None:
                raise ValueError(
                    f"Vehicle not found: {vehicle_id}"
                )

            route = (
                self.route_optimizer.build_route(
                    vehicle=vehicle,
                    orders=vehicle_orders,
                    departure_time=departure_time,
                )
            )

            routes.append(route)

        # -----------------------------------------------------
        # Step 4 — Determine actual routed orders
        # -----------------------------------------------------

        routed_order_ids = set()

        for route in routes:
            for stop in route.get(
                "stops",
                [],
            ):
                routed_order_ids.add(
                    stop["order_id"]
                )

        all_order_ids = {
            order["order_id"]
            for order in orders
        }

        actual_unassigned_order_ids = sorted(
            all_order_ids
            - routed_order_ids
        )

        actual_assigned_orders = len(
            routed_order_ids
        )

        actual_unassigned_orders = len(
            actual_unassigned_order_ids
        )

        # -----------------------------------------------------
        # Step 5 — Calculate actual vehicle loads
        # -----------------------------------------------------

        actual_vehicle_loads = {}

        for route in routes:
            vehicle_id = route[
                "vehicle_id"
            ]

            actual_vehicle_loads[
                vehicle_id
            ] = round(
                float(
                    route.get(
                        "total_load_kg",
                        0.0,
                    )
                ),
                2,
            )

        # -----------------------------------------------------
        # Step 6 — Fleet statistics
        # -----------------------------------------------------

        statistics = (
            self._calculate_fleet_statistics(
                routes
            )
        )

        # -----------------------------------------------------
        # Step 7 — Return complete result
        # -----------------------------------------------------

        return {
            "total_vehicles": len(
                vehicles
            ),

            "vehicles_with_routes": statistics[
                "vehicles_with_routes"
            ],

            "total_orders": len(
                orders
            ),

            "assigned_orders": (
                actual_assigned_orders
            ),

            "unassigned_orders": (
                actual_unassigned_orders
            ),

            "unassigned_order_ids": (
                actual_unassigned_order_ids
            ),

            "vehicle_loads": (
                actual_vehicle_loads
            ),

            "total_stops": statistics[
                "total_stops"
            ],

            "total_distance_km": statistics[
                "total_distance_km"
            ],

            "total_duration_min": statistics[
                "total_duration_min"
            ],

            "total_load_kg": statistics[
                "total_load_kg"
            ],

            "total_estimated_cost": statistics[
                "total_estimated_cost"
            ],

            "routes": routes,
        }


multi_vehicle_router = MultiVehicleRouter()