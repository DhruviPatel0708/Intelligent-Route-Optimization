from algorithm.distance.distance_matrix import (
    distance_matrix_service,
)
from algorithm.distance.location_loader import (
    location_loader,
)


class VehicleOrderDistanceService:
    """
    Calculates road distance and travel time between
    vehicles and delivery orders.

    OSRM provides the road-network information.
    The Greedy algorithm will later use these values
    when selecting the next delivery.
    """

    def __init__(self):
        self.location_loader = location_loader
        self.distance_service = distance_matrix_service

    def get_vehicle(
        self,
        vehicle_id: str,
    ) -> dict:
        """
        Get a vehicle's location by vehicle ID.
        """

        vehicles = self.location_loader.get_vehicle_coordinates()

        for vehicle in vehicles:
            if vehicle["id"] == vehicle_id:
                return vehicle

        raise ValueError(
            f"Vehicle not found: {vehicle_id}"
        )

    def get_order(
        self,
        order_id: str,
    ) -> dict:
        """
        Get an order's location by order ID.
        """

        orders = self.location_loader.get_order_coordinates()

        for order in orders:
            if order["id"] == order_id:
                return order

        raise ValueError(
            f"Order not found: {order_id}"
        )

    def calculate_vehicle_to_order(
        self,
        vehicle_id: str,
        order_id: str,
    ) -> dict:
        """
        Calculate road distance and travel time from
        a vehicle to an order.
        """

        vehicle = self.get_vehicle(vehicle_id)
        order = self.get_order(order_id)

        vehicle_coordinate = (
            vehicle["latitude"],
            vehicle["longitude"],
        )

        order_coordinate = (
            order["latitude"],
            order["longitude"],
        )

        result = self.distance_service.calculate_pair(
            vehicle_coordinate,
            order_coordinate,
        )

        return {
            "vehicle_id": vehicle_id,
            "order_id": order_id,
            "distance_km": result["distance_km"],
            "duration_min": result["duration_min"],
        }


vehicle_order_distance_service = (
    VehicleOrderDistanceService()
)