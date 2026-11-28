from backend.app.database.connection import (
    orders_collection,
    vehicles_collection,
)


class LocationLoader:
    """
    Loads order and vehicle coordinates from MongoDB.

    Coordinates are returned as:
        (latitude, longitude)
    """

    def get_order_coordinates(self) -> list[dict]:
        """
        Load coordinates for all orders.
        """

        orders = orders_collection.find(
            {},
            {
                "_id": 0,
                "order_id": 1,
                "latitude": 1,
                "longitude": 1,
            },
        )

        locations = []

        for order in orders:
            locations.append(
                {
                    "id": order["order_id"],
                    "type": "ORDER",
                    "latitude": float(order["latitude"]),
                    "longitude": float(order["longitude"]),
                }
            )

        return locations

    def get_vehicle_coordinates(self) -> list[dict]:
        """
        Load coordinates for all vehicles.
        """

        vehicles = vehicles_collection.find(
            {},
            {
                "_id": 0,
                "vehicle_id": 1,
                "current_latitude": 1,
                "current_longitude": 1,
            },
        )

        locations = []

        for vehicle in vehicles:
            locations.append(
                {
                    "id": vehicle["vehicle_id"],
                    "type": "VEHICLE",
                    "latitude": float(vehicle["current_latitude"]),
                    "longitude": float(vehicle["current_longitude"]),
                }
            )

        return locations

    def get_all_locations(self) -> list[dict]:
        """
        Load both vehicle and order locations.

        Returns:
            Combined list containing:
            - 5 vehicle locations
            - 50 order locations
        """

        vehicle_locations = self.get_vehicle_coordinates()
        order_locations = self.get_order_coordinates()

        return vehicle_locations + order_locations


location_loader = LocationLoader()