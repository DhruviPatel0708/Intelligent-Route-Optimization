from datetime import datetime, timedelta

from algorithm.distance.distance_matrix import distance_matrix_service
from algorithm.greedy.candidate_selector import greedy_candidate_selector


class GreedyRouteOptimizer:
    """
    Builds a delivery route using a custom Greedy algorithm.

    The optimizer repeatedly:
        1. Finds road distance/time to candidate orders.
        2. Checks capacity and time-window constraints.
        3. Calculates Greedy scores.
        4. Selects the best feasible order.
        5. Adds the order to the route.
        6. Updates vehicle state.
        7. Repeats until no feasible order remains.

    The actual route decision is made by the custom
    Greedy DSA candidate selector.
    """

    TIME_FORMAT = "%H:%M"

    def __init__(self):
        self.distance_service = distance_matrix_service
        self.candidate_selector = greedy_candidate_selector

    @staticmethod
    def _parse_time(time_value: str) -> datetime:
        """
        Convert HH:MM into a datetime object.
        """

        try:
            return datetime.strptime(
                time_value,
                GreedyRouteOptimizer.TIME_FORMAT,
            )
        except ValueError:
            raise ValueError(
                f"Invalid time format: {time_value}. "
                "Expected HH:MM."
            )

    @staticmethod
    def _format_time(time_value: datetime) -> str:
        """
        Convert datetime back to HH:MM.
        """

        return time_value.strftime(
            GreedyRouteOptimizer.TIME_FORMAT
        )

    def _calculate_travel(
        self,
        current_location: tuple[float, float],
        order_location: tuple[float, float],
    ) -> dict:
        """
        Calculate road distance and travel time using OSRM.
        """

        return self.distance_service.calculate_pair(
            current_location,
            order_location,
        )

    def _build_candidate(
        self,
        order: dict,
        current_location: tuple[float, float],
    ) -> dict:
        """
        Build the candidate structure required by
        GreedyCandidateSelector.
        """

        order_location = (
            float(order["latitude"]),
            float(order["longitude"]),
        )

        routing = self._calculate_travel(
            current_location=current_location,
            order_location=order_location,
        )

        return {
            "order_id": order["order_id"],
            "priority": order["priority"],
            "distance_km": routing["distance_km"],
            "travel_time_min": routing["duration_min"],
            "weight_kg": float(order["weight_kg"]),
            "time_window_start": order["time_window_start"],
            "time_window_end": order["time_window_end"],
            "service_time_min": int(order["service_time_min"]),
            "latitude": order_location[0],
            "longitude": order_location[1],
        }

    def _calculate_arrival_time(
        self,
        departure_time: str,
        travel_time_min: float,
    ) -> str:
        """
        Calculate the expected arrival time.
        """

        departure = self._parse_time(
            departure_time
        )

        arrival = departure + timedelta(
            minutes=travel_time_min
        )

        return self._format_time(arrival)

    def _calculate_service_start(
        self,
        arrival_time: str,
        time_window_start: str,
    ) -> str:
        """
        Calculate actual service start time.

        If the vehicle arrives before the time window,
        it waits until the window opens.
        """

        arrival = self._parse_time(
            arrival_time
        )

        window_start = self._parse_time(
            time_window_start
        )

        service_start = max(
            arrival,
            window_start,
        )

        return self._format_time(service_start)

    def _calculate_departure_after_service(
        self,
        service_start_time: str,
        service_time_min: int,
    ) -> str:
        """
        Calculate departure time after completing service.
        """

        service_start = self._parse_time(
            service_start_time
        )

        departure = service_start + timedelta(
            minutes=service_time_min
        )

        return self._format_time(departure)

    def build_route(
        self,
        vehicle: dict,
        orders: list[dict],
        departure_time: str,
    ) -> dict:
        """
        Build a Greedy route for one vehicle.

        Vehicle dictionary must contain:
            vehicle_id
            capacity_kg
            current_latitude
            current_longitude
            max_route_hours
            cost_per_km

        Orders must contain:
            order_id
            priority
            latitude
            longitude
            weight_kg
            time_window_start
            time_window_end
            service_time_min
        """

        if not orders:
            raise ValueError(
                "Order list cannot be empty."
            )

        vehicle_capacity = float(
            vehicle["capacity_kg"]
        )

        current_load = 0.0

        current_location = (
            float(vehicle["current_latitude"]),
            float(vehicle["current_longitude"]),
        )

        current_time = departure_time

        route_stops = []

        remaining_orders = [
            dict(order)
            for order in orders
        ]

        total_distance = 0.0
        total_duration = 0.0
        total_cost = 0.0

        while remaining_orders:

            # -------------------------------------------------
            # Step 1: Build candidates from remaining orders
            # -------------------------------------------------

            candidates = []

            for order in remaining_orders:

                candidate = self._build_candidate(
                    order=order,
                    current_location=current_location,
                )

                candidates.append(candidate)

            # -------------------------------------------------
            # Step 2: Select best feasible order
            # -------------------------------------------------

            selected = self.candidate_selector.select_best_candidate(
                candidates=candidates,
                vehicle_capacity_kg=vehicle_capacity,
                current_load_kg=current_load,
                departure_time=current_time,
            )

            # No feasible order remains
            if selected is None:
                break

            # -------------------------------------------------
            # Step 3: Get complete original order
            # -------------------------------------------------

            selected_order = next(
                order
                for order in remaining_orders
                if order["order_id"]
                == selected["order_id"]
            )

            # -------------------------------------------------
            # Step 4: Calculate arrival time
            # -------------------------------------------------

            arrival_time = self._calculate_arrival_time(
                departure_time=current_time,
                travel_time_min=selected[
                    "travel_time_min"
                ],
            )

            # -------------------------------------------------
            # Step 5: Calculate service start time
            # -------------------------------------------------

            service_start_time = self._calculate_service_start(
                arrival_time=arrival_time,
                time_window_start=selected[
                    "time_window_start"
                ],
            )

            # -------------------------------------------------
            # Step 6: Calculate departure after service
            # -------------------------------------------------

            departure_after_service = (
                self._calculate_departure_after_service(
                    service_start_time=service_start_time,
                    service_time_min=selected[
                        "service_time_min"
                    ],
                )
            )

            # -------------------------------------------------
            # Step 7: Update vehicle load
            # -------------------------------------------------

            current_load += selected["weight_kg"]

            # -------------------------------------------------
            # Step 8: Update route statistics
            # -------------------------------------------------

            total_distance += selected["distance_km"]

            total_duration += (
                selected["travel_time_min"]
                + selected["service_time_min"]
            )

            total_cost += (
                selected["distance_km"]
                * float(vehicle["cost_per_km"])
            )

            # -------------------------------------------------
            # Step 9: Add selected order to route
            # -------------------------------------------------

            route_stops.append(
                {
                    "order_id": selected["order_id"],
                    "sequence": len(route_stops) + 1,

                    # FIX:
                    # Coordinates come from selected_order,
                    # because candidate_selector does not
                    # return latitude/longitude.
                    "latitude": float(
                        selected_order["latitude"]
                    ),
                    "longitude": float(
                        selected_order["longitude"]
                    ),

                    "distance_from_previous_km": selected[
                        "distance_km"
                    ],

                    "travel_time_min": selected[
                        "travel_time_min"
                    ],

                    "arrival_time": arrival_time,

                    "service_start_time": service_start_time,

                    "departure_time": (
                        departure_after_service
                    ),

                    "weight_kg": selected[
                        "weight_kg"
                    ],

                    "priority": selected[
                        "priority"
                    ],

                    "greedy_score": selected[
                        "greedy_score"
                    ],
                }
            )

            # -------------------------------------------------
            # Step 10: Update current vehicle location
            # -------------------------------------------------

            current_location = (
                float(selected_order["latitude"]),
                float(selected_order["longitude"]),
            )

            # -------------------------------------------------
            # Step 11: Update current time
            # -------------------------------------------------

            current_time = departure_after_service

            # -------------------------------------------------
            # Step 12: Remove delivered order
            # -------------------------------------------------

            remaining_orders = [
                order
                for order in remaining_orders
                if order["order_id"]
                != selected["order_id"]
            ]

        # -----------------------------------------------------
        # Final route result
        # -----------------------------------------------------

        return {
            "vehicle_id": vehicle["vehicle_id"],

            "vehicle_number": vehicle.get(
                "vehicle_number"
            ),

            "stops": route_stops,

            "total_stops": len(
                route_stops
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
                current_load,
                2,
            ),

            "remaining_capacity_kg": round(
                vehicle_capacity - current_load,
                2,
            ),

            "estimated_cost": round(
                total_cost,
                2,
            ),

            "unassigned_order_ids": [
                order["order_id"]
                for order in remaining_orders
            ],
        }


greedy_route_optimizer = GreedyRouteOptimizer()