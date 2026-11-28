from algorithm.greedy.capacity_checker import capacity_checker


class GreedyVehicleSelector:
    """
    Selects the most suitable vehicle for an order.

    Vehicle selection considers:

        1. Vehicle availability
        2. Remaining capacity
        3. Distance to the order
        4. Cost per kilometer

    Lower vehicle score is better.

    Route ordering is NOT performed here.
    Route ordering remains the responsibility of
    GreedyRouteOptimizer.
    """

    AVAILABLE_STATUS = "AVAILABLE"

    def __init__(self):
        pass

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

        if float(vehicle["cost_per_km"]) < 0:
            raise ValueError(
                "Vehicle cost per kilometer cannot be negative."
            )

    @staticmethod
    def _calculate_remaining_capacity(
        vehicle: dict,
        current_load_kg: float,
    ) -> float:
        return capacity_checker.remaining_capacity(
            vehicle_capacity_kg=float(
                vehicle["capacity_kg"]
            ),
            current_load_kg=float(
                current_load_kg
            ),
        )

    @staticmethod
    def _calculate_vehicle_score(
        distance_km: float,
        cost_per_km: float,
    ) -> float:
        """
        Calculate vehicle suitability score.

        Lower score is better.

        Distance and operating cost are combined so that
        a nearby and lower-cost vehicle is preferred.
        """

        if distance_km < 0:
            raise ValueError(
                "Distance cannot be negative."
            )

        if cost_per_km < 0:
            raise ValueError(
                "Cost per kilometer cannot be negative."
            )

        return round(
            distance_km * cost_per_km,
            6,
        )

    def evaluate_vehicle(
        self,
        vehicle: dict,
        order_weight_kg: float,
        current_load_kg: float,
        distance_km: float,
    ) -> dict:
        """
        Evaluate whether a vehicle can serve an order.
        """

        self._validate_vehicle(vehicle)

        remaining_capacity = (
            self._calculate_remaining_capacity(
                vehicle=vehicle,
                current_load_kg=current_load_kg,
            )
        )

        capacity_ok = capacity_checker.can_accept_order(
            vehicle_capacity_kg=float(
                vehicle["capacity_kg"]
            ),
            current_load_kg=float(
                current_load_kg
            ),
            order_weight_kg=float(
                order_weight_kg
            ),
        )

        status_ok = (
            vehicle["status"]
            == self.AVAILABLE_STATUS
        )

        distance_ok = distance_km >= 0

        feasible = (
            status_ok
            and capacity_ok
            and distance_ok
        )

        vehicle_score = None

        if feasible:
            vehicle_score = (
                self._calculate_vehicle_score(
                    distance_km=distance_km,
                    cost_per_km=float(
                        vehicle["cost_per_km"]
                    ),
                )
            )

        return {
            "vehicle_id": vehicle["vehicle_id"],
            "vehicle_number": vehicle.get(
                "vehicle_number"
            ),
            "status": vehicle["status"],
            "capacity_kg": float(
                vehicle["capacity_kg"]
            ),
            "current_load_kg": round(
                float(current_load_kg),
                2,
            ),
            "remaining_capacity_kg": round(
                remaining_capacity,
                2,
            ),
            "order_weight_kg": round(
                float(order_weight_kg),
                2,
            ),
            "distance_km": round(
                float(distance_km),
                2,
            ),
            "cost_per_km": float(
                vehicle["cost_per_km"]
            ),
            "capacity_ok": capacity_ok,
            "status_ok": status_ok,
            "distance_ok": distance_ok,
            "feasible": feasible,
            "vehicle_score": vehicle_score,
        }

    def select_vehicle(
        self,
        vehicles: list[dict],
        order_weight_kg: float,
        current_loads: dict[str, float],
        vehicle_distances: dict[str, float],
    ) -> dict | None:
        """
        Select the best feasible vehicle.

        Parameters
        ----------
        vehicles:
            List of vehicle dictionaries.

        order_weight_kg:
            Weight of the order to be assigned.

        current_loads:
            Current load for each vehicle.

        vehicle_distances:
            Distance from each vehicle to the order.

        Returns
        -------
        dict | None
            Best vehicle evaluation or None if no vehicle
            can accept the order.
        """

        if not vehicles:
            raise ValueError(
                "Vehicle list cannot be empty."
            )

        if order_weight_kg <= 0:
            raise ValueError(
                "Order weight must be greater than 0."
            )

        evaluated_vehicles = []

        for vehicle in vehicles:

            vehicle_id = vehicle["vehicle_id"]

            current_load = float(
                current_loads.get(
                    vehicle_id,
                    0.0,
                )
            )

            distance = float(
                vehicle_distances.get(
                    vehicle_id,
                    -1,
                )
            )

            evaluation = self.evaluate_vehicle(
                vehicle=vehicle,
                order_weight_kg=order_weight_kg,
                current_load_kg=current_load,
                distance_km=distance,
            )

            evaluated_vehicles.append(
                evaluation
            )

        feasible_vehicles = [
            vehicle
            for vehicle in evaluated_vehicles
            if vehicle["feasible"]
        ]

        if not feasible_vehicles:
            return None

        # Lower score = better vehicle.
        best_vehicle = min(
            feasible_vehicles,
            key=lambda vehicle: (
                vehicle["vehicle_score"],
                -vehicle["remaining_capacity_kg"],
            ),
        )

        return best_vehicle


greedy_vehicle_selector = GreedyVehicleSelector()