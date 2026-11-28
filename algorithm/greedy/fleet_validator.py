class FleetValidationError(ValueError):
    """Raised when a fleet optimization result is invalid."""


class FleetValidator:
    """
    Validates the complete output produced by the
    multi-vehicle greedy routing system.
    """

    @staticmethod
    def _validate_vehicle(vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "capacity_kg",
            "status",
        ]

        for field in required_fields:
            if field not in vehicle:
                raise FleetValidationError(
                    f"Vehicle is missing required field: {field}"
                )

        if float(vehicle["capacity_kg"]) <= 0:
            raise FleetValidationError(
                f"Vehicle {vehicle['vehicle_id']} has invalid capacity."
            )

    @staticmethod
    def _validate_order(order: dict) -> None:
        required_fields = [
            "order_id",
            "weight_kg",
        ]

        for field in required_fields:
            if field not in order:
                raise FleetValidationError(
                    f"Order is missing required field: {field}"
                )

        if float(order["weight_kg"]) <= 0:
            raise FleetValidationError(
                f"Order {order['order_id']} has invalid weight."
            )

    @staticmethod
    def _validate_route(route: dict) -> None:
        required_fields = [
            "vehicle_id",
            "stops",
            "total_load_kg",
            "total_distance_km",
            "total_duration_min",
            "estimated_cost",
        ]

        for field in required_fields:
            if field not in route:
                raise FleetValidationError(
                    f"Route is missing required field: {field}"
                )

        numeric_fields = [
            "total_load_kg",
            "total_distance_km",
            "total_duration_min",
            "estimated_cost",
        ]

        for field in numeric_fields:
            if float(route[field]) < 0:
                raise FleetValidationError(
                    f"Route field {field} cannot be negative."
                )

    @staticmethod
    def _validate_duplicate_orders(routes: list[dict]) -> None:
        assigned_order_ids = []

        for route in routes:
            for stop in route.get("stops", []):
                if "order_id" not in stop:
                    raise FleetValidationError(
                        "Route stop is missing order_id."
                    )

                assigned_order_ids.append(stop["order_id"])

        duplicates = {
            order_id
            for order_id in assigned_order_ids
            if assigned_order_ids.count(order_id) > 1
        }

        if duplicates:
            raise FleetValidationError(
                f"Orders assigned more than once: {sorted(duplicates)}"
            )

    @staticmethod
    def _validate_vehicle_usage(
        routes: list[dict],
        vehicles_by_id: dict,
    ) -> None:

        for route in routes:
            vehicle_id = route["vehicle_id"]

            if vehicle_id not in vehicles_by_id:
                raise FleetValidationError(
                    f"Route references unknown vehicle: {vehicle_id}"
                )

            vehicle = vehicles_by_id[vehicle_id]

            if vehicle["status"] != "AVAILABLE":
                raise FleetValidationError(
                    f"Vehicle {vehicle_id} is not available "
                    f"but has a route."
                )

    @staticmethod
    def _validate_route_capacity(
        routes: list[dict],
        vehicles_by_id: dict,
    ) -> None:

        for route in routes:
            vehicle_id = route["vehicle_id"]
            vehicle = vehicles_by_id[vehicle_id]

            route_load = float(route["total_load_kg"])
            vehicle_capacity = float(vehicle["capacity_kg"])

            if route_load > vehicle_capacity:
                raise FleetValidationError(
                    f"Vehicle {vehicle_id} exceeds capacity: "
                    f"{route_load}kg > {vehicle_capacity}kg"
                )

    @staticmethod
    def _calculate_order_load(
        route: dict,
        orders_by_id: dict,
    ) -> float:

        calculated_load = 0.0

        for stop in route.get("stops", []):
            order_id = stop["order_id"]

            if order_id not in orders_by_id:
                raise FleetValidationError(
                    f"Route contains unknown order: {order_id}"
                )

            calculated_load += float(
                orders_by_id[order_id]["weight_kg"]
            )

        return calculated_load

    @classmethod
    def _validate_route_load(
        cls,
        routes: list[dict],
        orders_by_id: dict,
    ) -> None:

        for route in routes:
            calculated_load = cls._calculate_order_load(
                route,
                orders_by_id,
            )

            reported_load = float(
                route["total_load_kg"]
            )

            if abs(calculated_load - reported_load) > 0.01:
                raise FleetValidationError(
                    f"Route load mismatch for vehicle "
                    f"{route['vehicle_id']}: "
                    f"reported={reported_load}kg, "
                    f"calculated={calculated_load}kg"
                )

    @staticmethod
    def _validate_order_accounting(
        orders: list[dict],
        routes: list[dict],
        unassigned_order_ids: list[str],
    ) -> None:

        all_order_ids = {
            order["order_id"]
            for order in orders
        }

        assigned_order_ids = {
            stop["order_id"]
            for route in routes
            for stop in route.get("stops", [])
        }

        unassigned_ids = set(unassigned_order_ids)

        # No order can be both assigned and unassigned.
        overlap = assigned_order_ids & unassigned_ids

        if overlap:
            raise FleetValidationError(
                "Orders are both assigned and unassigned: "
                f"{sorted(overlap)}"
            )

        # Every known order must be accounted for.
        accounted_orders = (
            assigned_order_ids | unassigned_ids
        )

        missing_orders = (
            all_order_ids - accounted_orders
        )

        if missing_orders:
            raise FleetValidationError(
                "Orders are missing from optimization result: "
                f"{sorted(missing_orders)}"
            )

        # No unknown assigned/unassigned orders.
        unknown_orders = (
            accounted_orders - all_order_ids
        )

        if unknown_orders:
            raise FleetValidationError(
                "Optimization result contains unknown orders: "
                f"{sorted(unknown_orders)}"
            )

    @staticmethod
    def _validate_fleet_load(
        routes: list[dict],
        vehicles: list[dict],
    ) -> None:

        total_load = sum(
            float(route["total_load_kg"])
            for route in routes
        )

        total_capacity = sum(
            float(vehicle["capacity_kg"])
            for vehicle in vehicles
        )

        if total_load > total_capacity:
            raise FleetValidationError(
                f"Fleet load exceeds total capacity: "
                f"{total_load}kg > {total_capacity}kg"
            )

    @classmethod
    def validate(
        cls,
        vehicles: list[dict],
        orders: list[dict],
        routes: list[dict],
        unassigned_order_ids: list[str],
    ) -> dict:

        # --------------------------------------------------
        # Basic input validation
        # --------------------------------------------------

        for vehicle in vehicles:
            cls._validate_vehicle(vehicle)

        for order in orders:
            cls._validate_order(order)

        for route in routes:
            cls._validate_route(route)

        # --------------------------------------------------
        # Lookup dictionaries
        # --------------------------------------------------

        vehicles_by_id = {
            vehicle["vehicle_id"]: vehicle
            for vehicle in vehicles
        }

        orders_by_id = {
            order["order_id"]: order
            for order in orders
        }

        # --------------------------------------------------
        # Duplicate vehicle IDs
        # --------------------------------------------------

        if len(vehicles_by_id) != len(vehicles):
            raise FleetValidationError(
                "Duplicate vehicle_id detected."
            )

        # --------------------------------------------------
        # Duplicate order IDs
        # --------------------------------------------------

        if len(orders_by_id) != len(orders):
            raise FleetValidationError(
                "Duplicate order_id detected."
            )

        # --------------------------------------------------
        # Validate routes
        # --------------------------------------------------

        cls._validate_duplicate_orders(routes)

        cls._validate_vehicle_usage(
            routes,
            vehicles_by_id,
        )

        cls._validate_route_capacity(
            routes,
            vehicles_by_id,
        )

        cls._validate_route_load(
            routes,
            orders_by_id,
        )

        # --------------------------------------------------
        # Validate order accounting
        # --------------------------------------------------

        cls._validate_order_accounting(
            orders,
            routes,
            unassigned_order_ids,
        )

        # --------------------------------------------------
        # Validate complete fleet capacity
        # --------------------------------------------------

        cls._validate_fleet_load(
            routes,
            vehicles,
        )

        # --------------------------------------------------
        # Validation successful
        # --------------------------------------------------

        assigned_orders = sum(
            len(route.get("stops", []))
            for route in routes
        )

        return {
            "valid": True,
            "total_vehicles": len(vehicles),
            "total_orders": len(orders),
            "routes_checked": len(routes),
            "assigned_orders": assigned_orders,
            "unassigned_orders": len(
                unassigned_order_ids
            ),
            "message": (
                "Fleet optimization result "
                "passed all validation checks."
            ),
        }


fleet_validator = FleetValidator()