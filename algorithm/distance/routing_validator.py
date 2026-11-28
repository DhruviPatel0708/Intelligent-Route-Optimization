from algorithm.distance.vehicle_order_distance import (
    vehicle_order_distance_service,
)


class RoutingValidator:
    """
    Validates vehicle-to-order routing information before
    it is used by the route optimization system.
    """

    @staticmethod
    def validate_result(result: dict) -> bool:
        """
        Validate a vehicle-to-order routing result.
        """

        required_fields = {
            "vehicle_id",
            "order_id",
            "distance_km",
            "duration_min",
        }

        missing_fields = required_fields - result.keys()

        if missing_fields:
            raise ValueError(
                f"Missing routing fields: {missing_fields}"
            )

        if not result["vehicle_id"]:
            raise ValueError(
                "Vehicle ID cannot be empty."
            )

        if not result["order_id"]:
            raise ValueError(
                "Order ID cannot be empty."
            )

        if result["distance_km"] < 0:
            raise ValueError(
                "Distance cannot be negative."
            )

        if result["duration_min"] < 0:
            raise ValueError(
                "Travel time cannot be negative."
            )

        return True

    def validate_vehicle_to_order(
        self,
        vehicle_id: str,
        order_id: str,
    ) -> dict:
        """
        Calculate and validate vehicle-to-order routing data.
        """

        result = (
            vehicle_order_distance_service
            .calculate_vehicle_to_order(
                vehicle_id,
                order_id,
            )
        )

        self.validate_result(result)

        return result


routing_validator = RoutingValidator()