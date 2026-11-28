from algorithm.greedy.priority_handler import priority_handler


class GreedyScoreCalculator:
    """
    Calculates a Greedy score for a candidate order.

    Higher score = better candidate for the next delivery.

    The score considers:
        1. Priority
        2. Distance
        3. Time-window urgency

    Feasibility is handled separately by the Constraint Engine.
    """

    PRIORITY_WEIGHT = 0.50
    DISTANCE_WEIGHT = 0.30
    URGENCY_WEIGHT = 0.20

    @staticmethod
    def _validate_positive(value: float, field_name: str) -> None:
        if value < 0:
            raise ValueError(
                f"{field_name} cannot be negative."
            )

    def calculate_priority_score(
        self,
        priority: str,
    ) -> float:
        """
        Convert priority into a normalized score between 0 and 1.
        """

        score = priority_handler.get_priority_score(priority)

        max_score = 4

        return score / max_score

    def calculate_distance_score(
        self,
        distance_km: float,
    ) -> float:
        """
        Convert distance into a score between 0 and 1.

        A smaller distance receives a higher score.

        Formula:
            1 / (1 + distance)
        """

        self._validate_positive(
            distance_km,
            "Distance",
        )

        return 1 / (1 + distance_km)

    def calculate_urgency_score(
        self,
        minutes_until_window_end: float,
    ) -> float:
        """
        Calculate urgency based on the remaining time
        before the delivery window closes.

        Smaller remaining time = higher urgency.
        """

        self._validate_positive(
            minutes_until_window_end,
            "Minutes until window end",
        )

        return 1 / (1 + minutes_until_window_end)

    def calculate_score(
        self,
        priority: str,
        distance_km: float,
        minutes_until_window_end: float,
    ) -> float:
        """
        Calculate the final Greedy score.

        Higher score means the candidate is preferred.
        """

        priority_score = self.calculate_priority_score(
            priority
        )

        distance_score = self.calculate_distance_score(
            distance_km
        )

        urgency_score = self.calculate_urgency_score(
            minutes_until_window_end
        )

        final_score = (
            self.PRIORITY_WEIGHT * priority_score
            + self.DISTANCE_WEIGHT * distance_score
            + self.URGENCY_WEIGHT * urgency_score
        )

        return round(final_score, 6)

    def calculate_candidate(
        self,
        order_id: str,
        priority: str,
        distance_km: float,
        minutes_until_window_end: float,
    ) -> dict:
        """
        Return complete scoring information for a candidate.
        """

        score = self.calculate_score(
            priority=priority,
            distance_km=distance_km,
            minutes_until_window_end=minutes_until_window_end,
        )

        return {
            "order_id": order_id,
            "priority": priority,
            "distance_km": distance_km,
            "minutes_until_window_end": minutes_until_window_end,
            "greedy_score": score,
        }


greedy_score_calculator = GreedyScoreCalculator()