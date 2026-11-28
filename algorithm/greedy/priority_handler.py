from typing import Literal


PriorityType = Literal[
    "LOW",
    "NORMAL",
    "HIGH",
    "CRITICAL",
]


class PriorityHandler:
    """
    Handles order priorities for the Greedy route optimizer.

    Higher priority orders receive a higher numerical score.
    The Greedy algorithm can later use this score when
    selecting the next feasible order.
    """

    PRIORITY_SCORES = {
        "LOW": 1,
        "NORMAL": 2,
        "HIGH": 3,
        "CRITICAL": 4,
    }

    @classmethod
    def validate_priority(
        cls,
        priority: str,
    ) -> bool:
        """
        Validate whether the supplied priority is supported.
        """

        if priority not in cls.PRIORITY_SCORES:
            raise ValueError(
                f"Invalid priority: {priority}. "
                "Expected LOW, NORMAL, HIGH, or CRITICAL."
            )

        return True

    @classmethod
    def get_priority_score(
        cls,
        priority: str,
    ) -> int:
        """
        Return the numerical score associated with a priority.
        """

        cls.validate_priority(priority)

        return cls.PRIORITY_SCORES[priority]

    @classmethod
    def get_priority_rank(
        cls,
        priority: str,
    ) -> int:
        """
        Return the ranking of an order.

        Higher rank means higher delivery importance.
        """

        return cls.get_priority_score(priority)

    @classmethod
    def compare_priority(
        cls,
        first_priority: str,
        second_priority: str,
    ) -> int:
        """
        Compare two priorities.

        Returns:
            positive value  -> first priority is higher
            zero             -> priorities are equal
            negative value  -> second priority is higher
        """

        first_score = cls.get_priority_score(
            first_priority
        )

        second_score = cls.get_priority_score(
            second_priority
        )

        return first_score - second_score

    @classmethod
    def is_higher_priority(
        cls,
        first_priority: str,
        second_priority: str,
    ) -> bool:
        """
        Check whether the first priority is higher
        than the second priority.
        """

        return (
            cls.get_priority_score(first_priority)
            > cls.get_priority_score(second_priority)
        )


priority_handler = PriorityHandler()