from algorithm.greedy.capacity_checker import capacity_checker
from algorithm.greedy.time_window_checker import time_window_checker
from algorithm.greedy.priority_handler import priority_handler


class ConstraintEngine:
    """
    Integrates all constraints required by the Greedy
    route optimization algorithm.

    Constraints:
        1. Vehicle capacity
        2. Delivery time window
        3. Order priority
    """

    def check_capacity(
        self,
        vehicle_capacity_kg: float,
        current_load_kg: float,
        order_weight_kg: float,
    ) -> bool:
        """
        Check whether the vehicle can carry the order.
        """

        return capacity_checker.can_accept_order(
            vehicle_capacity_kg=vehicle_capacity_kg,
            current_load_kg=current_load_kg,
            order_weight_kg=order_weight_kg,
        )

    def check_time_window(
        self,
        departure_time: str,
        travel_time_min: float,
        service_time_min: int,
        time_window_start: str,
        time_window_end: str,
    ) -> bool:
        """
        Check whether the order can be completed
        within its delivery time window.
        """

        return time_window_checker.can_complete_delivery(
            departure_time=departure_time,
            travel_time_min=travel_time_min,
            service_time_min=service_time_min,
            time_window_start=time_window_start,
            time_window_end=time_window_end,
        )

    def get_priority_score(
        self,
        priority: str,
    ) -> int:
        """
        Get the numerical priority score of an order.
        """

        return priority_handler.get_priority_score(
            priority
        )

    def evaluate_order(
        self,
        vehicle_capacity_kg: float,
        current_load_kg: float,
        order_weight_kg: float,
        departure_time: str,
        travel_time_min: float,
        service_time_min: int,
        time_window_start: str,
        time_window_end: str,
        priority: str,
    ) -> dict:
        """
        Evaluate all constraints for a candidate order.

        Returns a structured result that the Greedy
        algorithm can use later.
        """

        capacity_ok = self.check_capacity(
            vehicle_capacity_kg=vehicle_capacity_kg,
            current_load_kg=current_load_kg,
            order_weight_kg=order_weight_kg,
        )

        time_window_ok = self.check_time_window(
            departure_time=departure_time,
            travel_time_min=travel_time_min,
            service_time_min=service_time_min,
            time_window_start=time_window_start,
            time_window_end=time_window_end,
        )

        priority_score = self.get_priority_score(
            priority
        )

        feasible = capacity_ok and time_window_ok

        return {
            "capacity_ok": capacity_ok,
            "time_window_ok": time_window_ok,
            "priority": priority,
            "priority_score": priority_score,
            "feasible": feasible,
        }


constraint_engine = ConstraintEngine()