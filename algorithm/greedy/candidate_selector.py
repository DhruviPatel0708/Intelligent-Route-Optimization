from algorithm.greedy.constraint_engine import constraint_engine
from algorithm.greedy.greedy_score import greedy_score_calculator


class GreedyCandidateSelector:
    """
    Selects the best feasible order using the Greedy score.

    The selector:
        1. Checks constraints.
        2. Rejects infeasible orders.
        3. Calculates a Greedy score for feasible orders.
        4. Uses priority as the primary Greedy preference.
        5. Uses the final Greedy score to break the remaining differences.
    """

    def evaluate_candidate(
        self,
        candidate: dict,
        vehicle_capacity_kg: float,
        current_load_kg: float,
        departure_time: str,
    ) -> dict:
        """
        Evaluate one candidate order against all constraints
        and calculate its Greedy score if feasible.
        """

        constraint_result = constraint_engine.evaluate_order(
            vehicle_capacity_kg=vehicle_capacity_kg,
            current_load_kg=current_load_kg,
            order_weight_kg=candidate["weight_kg"],
            departure_time=departure_time,
            travel_time_min=candidate["travel_time_min"],
            service_time_min=candidate["service_time_min"],
            time_window_start=candidate["time_window_start"],
            time_window_end=candidate["time_window_end"],
            priority=candidate["priority"],
        )

        result = {
            "order_id": candidate["order_id"],
            "priority": candidate["priority"],
            "distance_km": candidate["distance_km"],
            "travel_time_min": candidate["travel_time_min"],
            "weight_kg": candidate["weight_kg"],
            "time_window_start": candidate["time_window_start"],
            "time_window_end": candidate["time_window_end"],
            "service_time_min": candidate["service_time_min"],
            "feasible": constraint_result["feasible"],
            "capacity_ok": constraint_result["capacity_ok"],
            "time_window_ok": constraint_result["time_window_ok"],
            "priority_score": constraint_result["priority_score"],
            "greedy_score": None,
        }

        if not constraint_result["feasible"]:
            return result

        minutes_until_window_end = (
            self._calculate_minutes_until_window_end(
                departure_time=departure_time,
                travel_time_min=candidate["travel_time_min"],
                time_window_end=candidate["time_window_end"],
            )
        )

        greedy_score = greedy_score_calculator.calculate_score(
            priority=candidate["priority"],
            distance_km=candidate["distance_km"],
            minutes_until_window_end=minutes_until_window_end,
        )

        result["greedy_score"] = greedy_score

        return result

    @staticmethod
    def _time_to_minutes(time_value: str) -> int:
        """
        Convert HH:MM into minutes from midnight.
        """

        try:
            hours, minutes = map(
                int,
                time_value.split(":"),
            )
        except (ValueError, AttributeError):
            raise ValueError(
                f"Invalid time format: {time_value}. "
                "Expected HH:MM."
            )

        if not 0 <= hours <= 23:
            raise ValueError(
                "Hour must be between 0 and 23."
            )

        if not 0 <= minutes <= 59:
            raise ValueError(
                "Minute must be between 0 and 59."
            )

        return hours * 60 + minutes

    def _calculate_minutes_until_window_end(
        self,
        departure_time: str,
        travel_time_min: float,
        time_window_end: str,
    ) -> float:
        """
        Calculate remaining time until the delivery window closes
        after accounting for travel.
        """

        departure_minutes = self._time_to_minutes(
            departure_time
        )

        window_end_minutes = self._time_to_minutes(
            time_window_end
        )

        arrival_minutes = (
            departure_minutes + travel_time_min
        )

        remaining_minutes = (
            window_end_minutes - arrival_minutes
        )

        if remaining_minutes < 0:
            return 0.0

        return remaining_minutes

    @staticmethod
    def _selection_key(candidate: dict) -> tuple:
        """
        Create the Greedy selection key.

        Priority is considered first.
        Greedy score is used after priority.

        Higher values are preferred.
        """

        return (
            candidate["priority_score"],
            candidate["greedy_score"] or 0,
        )

    def select_best_candidate(
        self,
        candidates: list[dict],
        vehicle_capacity_kg: float,
        current_load_kg: float,
        departure_time: str,
    ) -> dict | None:
        """
        Select the highest-priority feasible candidate.

        If multiple candidates have the same priority,
        the Greedy score determines the winner.

        Returns None if no candidate is feasible.
        """

        if not candidates:
            raise ValueError(
                "Candidate list cannot be empty."
            )

        evaluated_candidates = [
            self.evaluate_candidate(
                candidate=candidate,
                vehicle_capacity_kg=vehicle_capacity_kg,
                current_load_kg=current_load_kg,
                departure_time=departure_time,
            )
            for candidate in candidates
        ]

        feasible_candidates = [
            candidate
            for candidate in evaluated_candidates
            if candidate["feasible"]
        ]

        if not feasible_candidates:
            return None

        return max(
            feasible_candidates,
            key=self._selection_key,
        )

    def rank_candidates(
        self,
        candidates: list[dict],
        vehicle_capacity_kg: float,
        current_load_kg: float,
        departure_time: str,
    ) -> list[dict]:
        """
        Evaluate and rank all candidates.

        Feasible candidates appear first.

        Among feasible candidates:
            1. Higher priority first.
            2. Higher Greedy score next.

        Infeasible candidates appear afterward.
        """

        if not candidates:
            raise ValueError(
                "Candidate list cannot be empty."
            )

        evaluated_candidates = [
            self.evaluate_candidate(
                candidate=candidate,
                vehicle_capacity_kg=vehicle_capacity_kg,
                current_load_kg=current_load_kg,
                departure_time=departure_time,
            )
            for candidate in candidates
        ]

        feasible_candidates = [
            candidate
            for candidate in evaluated_candidates
            if candidate["feasible"]
        ]

        infeasible_candidates = [
            candidate
            for candidate in evaluated_candidates
            if not candidate["feasible"]
        ]

        feasible_candidates.sort(
            key=self._selection_key,
            reverse=True,
        )

        return feasible_candidates + infeasible_candidates


greedy_candidate_selector = GreedyCandidateSelector()