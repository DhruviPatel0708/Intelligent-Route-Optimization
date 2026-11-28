from algorithm.greedy.order_assignment import greedy_order_assignment


class RouteRecalculator:
    """
    Recalculates assignments after a route disruption,
    such as vehicle failure.

    The existing Greedy vehicle-selection and order-assignment
    logic remains the decision-maker.
    """

    def __init__(self):
        self.order_assignment = greedy_order_assignment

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
                f"Order {order['order_id']} has invalid weight."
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

    def _validate_inputs(
        self,
        orders: list[dict],
        vehicles: list[dict],
    ) -> None:

        for order in orders:
            self._validate_order(order)

        for vehicle in vehicles:
            self._validate_vehicle(vehicle)

    def recalculate(
        self,
        affected_orders: list[dict],
        available_vehicles: list[dict],
    ) -> dict:
        """
        Reassign affected orders to currently available vehicles.

        Returns assignments and any orders that still cannot
        be assigned.
        """

        self._validate_inputs(
            affected_orders,
            available_vehicles,
        )

        if not affected_orders:
            return {
                "assignments": [],
                "unassigned_order_ids": [],
                "vehicle_loads": {},
                "recalculated": False,
                "message": "No affected orders require recalculation.",
            }

        if not available_vehicles:
            return {
                "assignments": [],
                "unassigned_order_ids": [
                    order["order_id"]
                    for order in affected_orders
                ],
                "vehicle_loads": {},
                "recalculated": False,
                "message": (
                    "No available vehicles for reassignment."
                ),
            }

        result = self.order_assignment.assign_orders(
            orders=affected_orders,
            vehicles=available_vehicles,
        )

        assignments = result.get(
            "assignments",
            []
        )

        unassigned_order_ids = result.get(
            "unassigned_order_ids",
            []
        )

        vehicle_loads = result.get(
            "vehicle_loads",
            {}
        )

        return {
            "assignments": assignments,
            "unassigned_order_ids": unassigned_order_ids,
            "vehicle_loads": vehicle_loads,
            "recalculated": True,
            "message": (
                "Affected orders were processed "
                "for route reassignment."
            ),
        }


route_recalculator = RouteRecalculator()