from algorithm.distance.vehicle_order_distance import (
    vehicle_order_distance_service,
)


class RoutingDataService:
    """
    Provides routing information in a format that can
    later be consumed by the Greedy route optimizer.

    This service does NOT decide which order should be selected.
    It only provides distance and travel-time information.
    """

    def get_vehicle_order_data(
        self,
        vehicle_id: str,
        order_ids: list[str],
    ) -> list[dict]:
        """
        Get routing information between one vehicle
        and multiple orders.
        """

        if not order_ids:
            raise ValueError(
                "At least one order ID is required."
            )

        routing_data = []

        for order_id in order_ids:
            result = (
                vehicle_order_distance_service
                .calculate_vehicle_to_order(
                    vehicle_id,
                    order_id,
                )
            )

            routing_data.append(
                {
                    "vehicle_id": result["vehicle_id"],
                    "order_id": result["order_id"],
                    "distance_km": result["distance_km"],
                    "duration_min": result["duration_min"],
                }
            )

        return routing_data

    @staticmethod
    def validate_routing_data(
        routing_data: list[dict],
    ) -> bool:
        """
        Validate routing data before it is passed
        to the Greedy algorithm.
        """

        if not routing_data:
            raise ValueError(
                "Routing data cannot be empty."
            )

        required_fields = {
            "vehicle_id",
            "order_id",
            "distance_km",
            "duration_min",
        }

        for item in routing_data:

            missing_fields = (
                required_fields - item.keys()
            )

            if missing_fields:
                raise ValueError(
                    f"Missing fields: {missing_fields}"
                )

            if item["distance_km"] < 0:
                raise ValueError(
                    "Distance cannot be negative."
                )

            if item["duration_min"] < 0:
                raise ValueError(
                    "Travel time cannot be negative."
                )

        return True


routing_data_service = RoutingDataService()