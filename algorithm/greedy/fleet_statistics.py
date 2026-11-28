class FleetStatistics:
    """
    Calculates summary statistics for a multi-vehicle
    route optimization result.
    """

    @staticmethod
    def calculate(
        vehicles: list[dict],
        orders: list[dict],
        routes: list[dict],
        unassigned_order_ids: list[str],
    ) -> dict:

        # --------------------------------------------------
        # Basic counts
        # --------------------------------------------------
        total_vehicles = len(vehicles)
        total_orders = len(orders)

        vehicles_used = sum(
            1
            for route in routes
            if route.get("stops")
        )

        assigned_orders = total_orders - len(unassigned_order_ids)
        unassigned_orders = len(unassigned_order_ids)

        # --------------------------------------------------
        # Fleet capacity
        # --------------------------------------------------
        total_fleet_capacity_kg = sum(
            float(vehicle.get("capacity_kg", 0))
            for vehicle in vehicles
        )

        total_load_kg = sum(
            float(route.get("total_load_kg", 0))
            for route in routes
        )

        remaining_capacity_kg = (
            total_fleet_capacity_kg - total_load_kg
        )

        # --------------------------------------------------
        # Route statistics
        # --------------------------------------------------
        total_distance_km = sum(
            float(route.get("total_distance_km", 0))
            for route in routes
        )

        total_duration_min = sum(
            float(route.get("total_duration_min", 0))
            for route in routes
        )

        total_estimated_cost = sum(
            float(route.get("estimated_cost", 0))
            for route in routes
        )

        # --------------------------------------------------
        # Average statistics
        # --------------------------------------------------
        if vehicles_used > 0:
            average_distance_per_vehicle_km = (
                total_distance_km / vehicles_used
            )

            average_load_per_vehicle_kg = (
                total_load_kg / vehicles_used
            )
        else:
            average_distance_per_vehicle_km = 0.0
            average_load_per_vehicle_kg = 0.0

        # --------------------------------------------------
        # Assignment rate
        # --------------------------------------------------
        if total_orders > 0:
            assignment_rate_percent = (
                assigned_orders / total_orders
            ) * 100
        else:
            assignment_rate_percent = 0.0

        # --------------------------------------------------
        # Capacity utilization
        # --------------------------------------------------
        if total_fleet_capacity_kg > 0:
            capacity_utilization_percent = (
                total_load_kg / total_fleet_capacity_kg
            ) * 100
        else:
            capacity_utilization_percent = 0.0

        # --------------------------------------------------
        # Return complete statistics
        # --------------------------------------------------
        return {
            "total_vehicles": total_vehicles,
            "vehicles_used": vehicles_used,

            "total_orders": total_orders,
            "assigned_orders": assigned_orders,
            "unassigned_orders": unassigned_orders,

            "total_fleet_capacity_kg": round(
                total_fleet_capacity_kg,
                2,
            ),

            "total_load_kg": round(
                total_load_kg,
                2,
            ),

            "remaining_capacity_kg": round(
                remaining_capacity_kg,
                2,
            ),

            "total_distance_km": round(
                total_distance_km,
                2,
            ),

            "total_duration_min": round(
                total_duration_min,
                2,
            ),

            "total_estimated_cost": round(
                total_estimated_cost,
                2,
            ),

            "average_distance_per_vehicle_km": round(
                average_distance_per_vehicle_km,
                2,
            ),

            "average_load_per_vehicle_kg": round(
                average_load_per_vehicle_kg,
                2,
            ),

            "assignment_rate_percent": round(
                assignment_rate_percent,
                2,
            ),

            "capacity_utilization_percent": round(
                capacity_utilization_percent,
                2,
            ),

            "unassigned_order_ids": unassigned_order_ids,
        }


fleet_statistics = FleetStatistics()