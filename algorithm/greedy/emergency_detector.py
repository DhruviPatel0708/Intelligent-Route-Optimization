class EmergencyOrderDetector:
    """
    Detects whether an order should be treated as an
    emergency order.

    Emergency orders are identified using explicit
    order priority and emergency-related handling flags.

    This component only detects emergencies.
    It does not assign vehicles or construct routes.
    """

    EMERGENCY_PRIORITIES = {"CRITICAL"}

    EMERGENCY_HANDLING_VALUES = {
        "EMERGENCY",
        "URGENT",
        "MEDICAL",
        "LIFE_SAVING",
    }

    REQUIRED_FIELDS = {
        "order_id",
        "priority",
        "weight_kg",
    }

    @classmethod
    def _validate_order(cls, order: dict) -> None:
        for field in cls.REQUIRED_FIELDS:
            if field not in order:
                raise ValueError(
                    f"Order is missing required field: {field}"
                )

        if float(order["weight_kg"]) <= 0:
            raise ValueError(
                "Order weight must be greater than 0."
            )

    @classmethod
    def is_emergency(cls, order: dict) -> bool:
        """
        Return True if the order is classified as emergency.
        """

        cls._validate_order(order)

        priority = str(
            order.get("priority", "")
        ).strip().upper()

        special_handling = str(
            order.get("special_handling", "")
        ).strip().upper()

        if priority in cls.EMERGENCY_PRIORITIES:
            return True

        if special_handling in cls.EMERGENCY_HANDLING_VALUES:
            return True

        return False

    @classmethod
    def get_reason(cls, order: dict) -> str:
        """
        Return the reason why an order is considered
        emergency.
        """

        cls._validate_order(order)

        priority = str(
            order.get("priority", "")
        ).strip().upper()

        special_handling = str(
            order.get("special_handling", "")
        ).strip().upper()

        if priority in cls.EMERGENCY_PRIORITIES:
            return "CRITICAL_PRIORITY"

        if special_handling in cls.EMERGENCY_HANDLING_VALUES:
            return "EMERGENCY_HANDLING"

        return "NOT_EMERGENCY"

    @classmethod
    def classify_order(cls, order: dict) -> dict:
        """
        Return a structured emergency classification.
        """

        emergency = cls.is_emergency(order)
        reason = cls.get_reason(order)

        return {
            "order_id": order["order_id"],
            "is_emergency": emergency,
            "reason": reason,
            "priority": order.get("priority"),
            "special_handling": order.get(
                "special_handling",
                "NONE",
            ),
        }

    @classmethod
    def detect_emergency_orders(
        cls,
        orders: list[dict],
    ) -> list[dict]:
        """
        Return only emergency orders.
        """

        emergency_orders = []

        for order in orders:
            if cls.is_emergency(order):
                emergency_orders.append(order)

        return emergency_orders

    @classmethod
    def detect_normal_orders(
        cls,
        orders: list[dict],
    ) -> list[dict]:
        """
        Return orders that are not emergency orders.
        """

        normal_orders = []

        for order in orders:
            if not cls.is_emergency(order):
                normal_orders.append(order)

        return normal_orders


emergency_order_detector = EmergencyOrderDetector()