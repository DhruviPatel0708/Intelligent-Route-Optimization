class CapacityChecker:
    """
    Checks whether a vehicle has enough remaining capacity
    to accept an order.
    """

    @staticmethod
    def can_accept_order(
        vehicle_capacity_kg: float,
        current_load_kg: float,
        order_weight_kg: float,
    ) -> bool:
        """
        Check whether the order can be added to the vehicle.

        Condition:
            current_load + order_weight <= vehicle_capacity
        """

        if vehicle_capacity_kg <= 0:
            raise ValueError(
                "Vehicle capacity must be greater than 0."
            )

        if current_load_kg < 0:
            raise ValueError(
                "Current vehicle load cannot be negative."
            )

        if order_weight_kg <= 0:
            raise ValueError(
                "Order weight must be greater than 0."
            )

        return (
            current_load_kg + order_weight_kg
            <= vehicle_capacity_kg
        )

    @staticmethod
    def remaining_capacity(
        vehicle_capacity_kg: float,
        current_load_kg: float,
    ) -> float:
        """
        Calculate remaining vehicle capacity.
        """

        if vehicle_capacity_kg <= 0:
            raise ValueError(
                "Vehicle capacity must be greater than 0."
            )

        if current_load_kg < 0:
            raise ValueError(
                "Current vehicle load cannot be negative."
            )

        if current_load_kg > vehicle_capacity_kg:
            raise ValueError(
                "Current load exceeds vehicle capacity."
            )

        return round(
            vehicle_capacity_kg - current_load_kg,
            2,
        )

    @staticmethod
    def calculate_load_after_order(
        current_load_kg: float,
        order_weight_kg: float,
    ) -> float:
        """
        Calculate vehicle load after accepting an order.
        """

        if current_load_kg < 0:
            raise ValueError(
                "Current vehicle load cannot be negative."
            )

        if order_weight_kg <= 0:
            raise ValueError(
                "Order weight must be greater than 0."
            )

        return round(
            current_load_kg + order_weight_kg,
            2,
        )


capacity_checker = CapacityChecker()