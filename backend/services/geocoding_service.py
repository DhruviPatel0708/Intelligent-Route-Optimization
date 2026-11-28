from typing import Tuple


class GeocodingService:
    """
    Validates geographic coordinates before they are used
    by the routing system.
    """

    @staticmethod
    def validate_coordinates(
        latitude: float,
        longitude: float,
    ) -> bool:
        if not -90 <= latitude <= 90:
            raise ValueError(
                f"Invalid latitude: {latitude}. "
                "Latitude must be between -90 and 90."
            )

        if not -180 <= longitude <= 180:
            raise ValueError(
                f"Invalid longitude: {longitude}. "
                "Longitude must be between -180 and 180."
            )

        return True

    @staticmethod
    def validate_coordinate_pair(
        coordinates: Tuple[float, float],
    ) -> bool:
        if len(coordinates) != 2:
            raise ValueError(
                "Coordinate pair must contain latitude and longitude."
            )

        latitude, longitude = coordinates

        return GeocodingService.validate_coordinates(
            latitude,
            longitude,
        )


geocoding_service = GeocodingService()