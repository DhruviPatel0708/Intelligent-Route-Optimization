class EmergencyPriorityHandler:
    """
    Handles priority ordering for emergency routing.

    Emergency orders are ranked above normal orders.
    The existing Greedy score is still used as a
    tie-breaker within the same priority level.
    """

    EMERGENCY_PRIORITY = 5

    PRIORITY_VALUES = {
        "LOW": 1,
        "NORMAL": 2,
        "HIGH": 3,
        "CRITICAL": 4,
    }

    def _validate_candidate(self, candidate: dict) -> None:
        required_fields = [
            "order_id",
            "priority",
        ]

        for field in required_fields:
            if field not in candidate:
                raise ValueError(
                    f"Candidate is missing required field: {field}"
                )

    def get_priority_level(self, candidate: dict) -> int:
        """
        Get the effective priority level.

        Emergency orders receive level 5.
        Normal priorities remain LOW=1,
        NORMAL=2, HIGH=3, CRITICAL=4.
        """

        self._validate_candidate(candidate)

        if candidate.get("is_emergency", False):
            return self.EMERGENCY_PRIORITY

        priority = str(
            candidate["priority"]
        ).strip().upper()

        if priority not in self.PRIORITY_VALUES:
            raise ValueError(
                f"Invalid priority: {priority}"
            )

        return self.PRIORITY_VALUES[priority]

    def rank_candidate(self, candidate: dict) -> tuple:
        """
        Higher priority is preferred.

        Greedy score is used as the tie-breaker.
        """

        priority_level = self.get_priority_level(
            candidate
        )

        greedy_score = float(
            candidate.get("greedy_score", 0.0)
        )

        return (
            priority_level,
            greedy_score,
        )

    def sort_candidates(
        self,
        candidates: list[dict],
    ) -> list[dict]:
        """
        Sort candidates from highest to lowest priority.
        """

        for candidate in candidates:
            self._validate_candidate(candidate)

        return sorted(
            candidates,
            key=self.rank_candidate,
            reverse=True,
        )

    def select_best_candidate(
        self,
        candidates: list[dict],
    ) -> dict | None:
        """
        Select the highest-priority candidate.
        """

        if not candidates:
            return None

        ranked_candidates = self.sort_candidates(
            candidates
        )

        return ranked_candidates[0]


emergency_priority_handler = EmergencyPriorityHandler()