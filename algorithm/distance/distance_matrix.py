from typing import List, Tuple

from backend.services.osrm_service import osrm_service
from backend.services.geocoding_service import geocoding_service


Coordinate = Tuple[float, float]


class DistanceMatrix:
    """
    Calculates and caches road distance and travel time
    between geographic locations using OSRM.

    OSRM provides road-network information.

    The Greedy algorithm will later use this information
    to make routing decisions.
    """

    def __init__(self):
        self.distance_matrix: list[list[float]] = []
        self.duration_matrix: list[list[float]] = []

        # Cache:
        # {
        #     (origin_coordinate, destination_coordinate):
        #         {
        #             "distance_km": float,
        #             "duration_min": float
        #         }
        # }
        self.route_cache: dict[tuple[Coordinate, Coordinate], dict] = {}

    def calculate_pair(
        self,
        origin: Coordinate,
        destination: Coordinate,
    ) -> dict:
        """
        Calculate road distance and travel time between
        one origin and one destination.

        Results are cached to avoid repeated OSRM requests.
        """

        origin_lat, origin_lon = origin
        destination_lat, destination_lon = destination

        # Validate coordinates
        geocoding_service.validate_coordinates(
            origin_lat,
            origin_lon,
        )

        geocoding_service.validate_coordinates(
            destination_lat,
            destination_lon,
        )

        cache_key = (
            (origin_lat, origin_lon),
            (destination_lat, destination_lon),
        )

        # Return cached result if available
        if cache_key in self.route_cache:
            return self.route_cache[cache_key]

        # Call OSRM only when the route is not cached
        result = osrm_service.get_route(
            start_latitude=origin_lat,
            start_longitude=origin_lon,
            end_latitude=destination_lat,
            end_longitude=destination_lon,
        )

        # Store result in cache
        self.route_cache[cache_key] = result

        return result

    def calculate_distance(
        self,
        origin: Coordinate,
        destination: Coordinate,
    ) -> float:
        """
        Calculate road distance between two coordinates.

        Returns:
            Distance in kilometers.
        """

        result = self.calculate_pair(
            origin,
            destination,
        )

        return result["distance_km"]

    def calculate_travel_time(
        self,
        origin: Coordinate,
        destination: Coordinate,
    ) -> float:
        """
        Calculate estimated road travel time between
        two coordinates.

        Returns:
            Travel time in minutes.
        """

        result = self.calculate_pair(
            origin,
            destination,
        )

        return result["duration_min"]

    def build_matrix(
        self,
        coordinates: List[Coordinate],
    ) -> tuple[list[list[float]], list[list[float]]]:
        """
        Build complete road distance and travel-time matrices.

        Note:
            This method should only be used for small coordinate
            sets because every origin-destination pair may require
            an OSRM request.
        """

        if not coordinates:
            raise ValueError(
                "At least one coordinate is required."
            )

        # Validate all coordinates first
        for latitude, longitude in coordinates:
            geocoding_service.validate_coordinates(
                latitude,
                longitude,
            )

        size = len(coordinates)

        distance_matrix = [
            [0.0 for _ in range(size)]
            for _ in range(size)
        ]

        duration_matrix = [
            [0.0 for _ in range(size)]
            for _ in range(size)
        ]

        for i in range(size):
            for j in range(size):

                # Same location
                if i == j:
                    continue

                result = self.calculate_pair(
                    coordinates[i],
                    coordinates[j],
                )

                distance_matrix[i][j] = result[
                    "distance_km"
                ]

                duration_matrix[i][j] = result[
                    "duration_min"
                ]

        self.distance_matrix = distance_matrix
        self.duration_matrix = duration_matrix

        return distance_matrix, duration_matrix

    def get_cache_size(self) -> int:
        """
        Return the number of routes currently stored
        in the cache.
        """

        return len(self.route_cache)

    def clear_cache(self) -> None:
        """
        Clear all cached routes.
        """

        self.route_cache.clear()


distance_matrix_service = DistanceMatrix()