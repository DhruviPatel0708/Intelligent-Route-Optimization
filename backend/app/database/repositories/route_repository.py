
from datetime import datetime, timezone

from backend.app.database.connection import routes_collection


class RouteRepository:
    """
    Repository for storing and managing optimized routes
    in MongoDB.
    """

    @staticmethod
    def create_route(route: dict) -> dict:
        """
        Insert a new optimized route into MongoDB.
        """

        if not route.get("route_id"):
            raise ValueError("Route ID is required.")

        document = dict(route)
        document["created_at"] = datetime.now(timezone.utc)

        routes_collection.insert_one(document)

        document.pop("_id", None)

        return document

    @staticmethod
    def get_route(route_id: str) -> dict | None:
        """
        Get one route by route ID.
        """

        return routes_collection.find_one(
            {"route_id": route_id},
            {"_id": 0},
        )

    @staticmethod
    def get_all_routes() -> list[dict]:
        """
        Get all stored routes.
        """

        return list(
            routes_collection.find(
                {},
                {"_id": 0},
            ).sort(
                "created_at",
                -1,
            )
        )

    @staticmethod
    def get_active_route_order_ids() -> set[str]:
        """
        Get order IDs already assigned to active routes.
        Active routes are PLANNED or IN_PROGRESS.
        """

        active_routes = routes_collection.find(
            {
                "status": {
                    "$in": ["PLANNED", "IN_PROGRESS"]
                }
            },
            {
                "_id": 0,
                "stops.order_id": 1,
            },
        )

        assigned_order_ids = set()

        for route in active_routes:
            for stop in route.get("stops", []):
                order_id = stop.get("order_id")

                if order_id:
                    assigned_order_ids.add(order_id)

        return assigned_order_ids

    @staticmethod
    def update_route_status(
        route_id: str,
        status: str,
        session=None,
    ) -> dict | None:
        """
        Update route status only when the transition is valid.

        Optional MongoDB session allows this operation to
        participate in a multi-document transaction.

        Allowed transitions:
        PLANNED -> IN_PROGRESS or CANCELLED
        IN_PROGRESS -> COMPLETED or CANCELLED
        COMPLETED -> No further changes
        CANCELLED -> No further changes
        """

        allowed_transitions = {
            "PLANNED": {"IN_PROGRESS", "CANCELLED"},
            "IN_PROGRESS": {"COMPLETED", "CANCELLED"},
            "COMPLETED": set(),
            "CANCELLED": set(),
        }

        if status not in allowed_transitions:
            raise ValueError(
                f"Invalid route status: {status}"
            )

        current_route = routes_collection.find_one(
            {"route_id": route_id},
            {"_id": 0, "status": 1},
            session=session,
        )

        if current_route is None:
            return None

        current_status = current_route.get("status")

        if status not in allowed_transitions.get(
            current_status, set()
        ):
            raise ValueError(
                f"Invalid route status transition: "
                f"{current_status} -> {status}"
            )

        result = routes_collection.update_one(
            {
                "route_id": route_id,
                "status": current_status,
            },
            {
                "$set": {
                    "status": status,
                    "updated_at": datetime.now(timezone.utc),
                }
            },
            session=session,
        )

        if result.matched_count == 0:
            raise ValueError(
                "Route status changed concurrently. Please retry."
            )

        return routes_collection.find_one(
            {"route_id": route_id},
            {"_id": 0},
            session=session,
        )

    @staticmethod
    def delete_route(route_id: str) -> bool:
        """
        Delete a stored route.
        """

        result = routes_collection.delete_one(
            {"route_id": route_id}
        )

        return result.deleted_count > 0


route_repository = RouteRepository()
