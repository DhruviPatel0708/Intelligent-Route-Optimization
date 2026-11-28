from datetime import datetime, timedelta


class TimeWindowChecker:
    """
    Checks whether an order can be completed within
    its specified delivery time window.

    Waiting is allowed:
    If the vehicle arrives before the time window opens,
    it waits until the window starts before servicing the order.
    """

    TIME_FORMAT = "%H:%M"

    @classmethod
    def parse_time(cls, time_value: str) -> datetime:
        """
        Convert HH:MM string into a datetime object.
        """

        try:
            return datetime.strptime(
                time_value,
                cls.TIME_FORMAT,
            )
        except ValueError:
            raise ValueError(
                f"Invalid time format: {time_value}. "
                "Expected HH:MM."
            )

    @classmethod
    def validate_time_window(
        cls,
        time_window_start: str,
        time_window_end: str,
    ) -> bool:
        """
        Validate that the time window is correctly formatted
        and the end time is after the start time.
        """

        start_time = cls.parse_time(time_window_start)
        end_time = cls.parse_time(time_window_end)

        if end_time <= start_time:
            raise ValueError(
                "Time window end must be after time window start."
            )

        return True

    @classmethod
    def calculate_arrival_time(
        cls,
        departure_time: str,
        travel_time_min: float,
    ) -> str:
        """
        Calculate expected arrival time at the customer.
        """

        if travel_time_min < 0:
            raise ValueError(
                "Travel time cannot be negative."
            )

        departure = cls.parse_time(departure_time)

        arrival = departure + timedelta(
            minutes=travel_time_min
        )

        return arrival.strftime(cls.TIME_FORMAT)

    @classmethod
    def calculate_service_start_time(
        cls,
        arrival_time: str,
        time_window_start: str,
    ) -> str:
        """
        Calculate when service can actually begin.

        If the vehicle arrives before the window opens,
        it waits until the window start.
        """

        arrival = cls.parse_time(arrival_time)
        window_start = cls.parse_time(time_window_start)

        service_start = max(
            arrival,
            window_start,
        )

        return service_start.strftime(cls.TIME_FORMAT)

    @classmethod
    def calculate_completion_time(
        cls,
        service_start_time: str,
        service_time_min: int,
    ) -> str:
        """
        Calculate delivery completion time after service.
        """

        if service_time_min <= 0:
            raise ValueError(
                "Service time must be greater than 0."
            )

        service_start = cls.parse_time(
            service_start_time
        )

        completion = service_start + timedelta(
            minutes=service_time_min
        )

        return completion.strftime(cls.TIME_FORMAT)

    @classmethod
    def can_complete_delivery(
        cls,
        departure_time: str,
        travel_time_min: float,
        service_time_min: int,
        time_window_start: str,
        time_window_end: str,
    ) -> bool:
        """
        Determine whether the delivery can be completed
        within the customer's time window.

        Waiting before the time window opens is allowed.

        Logic:

        departure
            ↓
        travel
            ↓
        arrival
            ↓
        WAIT if necessary
            ↓
        window opens
            ↓
        service
            ↓
        completion
            ↓
        must be <= window end
        """

        cls.validate_time_window(
            time_window_start,
            time_window_end,
        )

        arrival_time = cls.calculate_arrival_time(
            departure_time,
            travel_time_min,
        )

        service_start_time = cls.calculate_service_start_time(
            arrival_time,
            time_window_start,
        )

        completion_time = cls.calculate_completion_time(
            service_start_time,
            service_time_min,
        )

        window_end = cls.parse_time(
            time_window_end
        )

        completion = cls.parse_time(
            completion_time
        )

        return completion <= window_end


time_window_checker = TimeWindowChecker()