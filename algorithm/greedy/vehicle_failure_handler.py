class VehicleFailureHandler:
    """
    Handles vehicle failures during dynamic routing.

    This component identifies the orders affected by a
    failed vehicle and prepares them for reassignment.

    It does not perform the reassignment itself.
    """

    FAILURE_STATUSES = {
        "FAILED",
        "BROKEN",
        "BREAKDOWN",
        "MAINTENANCE",
        "INACTIVE",
    }

    def _validate_vehicle(self, vehicle: dict) -> None:
        required_fields = [
            "vehicle_id",
            "status",
        ]

        for field in required_fields:
            if field not in vehicle:
                raise ValueError(
                    f"Vehicle is missing required field: {field}"
                )

    def _validate_route(self, route: dict) -> None:
        required_fields = [
            "vehicle_id",
            "stops",
        ]

        for field in required_fields:
            if field not in route:
                raise ValueError(
                    f"Route is missing required field: {field}"
                )

    def is_failed(self, vehicle: dict) -> bool:
        """
        Check whether a vehicle is in a failure state.
        """

        self._validate_vehicle(vehicle)

        status = str(
            vehicle["status"]
        ).strip().upper()

        return status in self.FAILURE_STATUSES

    def get_affected_order_ids(
        self,
        vehicle_id: str,
        routes: list[dict],
    ) -> list[str]:
        """
        Find all orders currently assigned to the
        failed vehicle.
        """

        affected_order_ids = []

        for route in routes:
            self._validate_route(route)

            if route["vehicle_id"] != vehicle_id:
                continue

            for stop in route.get("stops", []):
                order_id = stop.get("order_id")

                if order_id is not None:
                    affected_order_ids.append(order_id)

        # Remove duplicates while preserving order.
        return list(dict.fromkeys(affected_order_ids))

    def handle_failure(
        self,
        vehicle: dict,
        routes: list[dict],
    ) -> dict:
        """
        Create a failure report for a vehicle.
        """

        self._validate_vehicle(vehicle)

        vehicle_id = vehicle["vehicle_id"]

        if not self.is_failed(vehicle):
            return {
                "vehicle_id": vehicle_id,
                "failed": False,
                "affected_order_ids": [],
                "affected_order_count": 0,
                "reassignment_required": False,
                "reason": "VEHICLE_NOT_FAILED",
            }

        affected_order_ids = self.get_affected_order_ids(
            vehicle_id,
            routes,
        )

        return {
            "vehicle_id": vehicle_id,
            "failed": True,
            "affected_order_ids": affected_order_ids,
            "affected_order_count": len(
                affected_order_ids
            ),
            "reassignment_required": (
                len(affected_order_ids) > 0
            ),
            "reason": "VEHICLE_FAILURE",
        }

    def get_available_vehicles(
        self,
        vehicles: list[dict],
    ) -> list[dict]:
        """
        Return vehicles that are available for
        reassignment.
        """

        available_vehicles = []

        for vehicle in vehicles:
            self._validate_vehicle(vehicle)

            if (
                str(vehicle["status"]).strip().upper()
                == "AVAILABLE"
            ):
                available_vehicles.append(vehicle)

        return available_vehicles


vehicle_failure_handler = VehicleFailureHandler()