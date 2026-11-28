
from typing import Optional

from pymongo import ReturnDocument

from backend.app.database.connection import vehicles_collection


def create_vehicle(vehicle_data: dict) -> dict:
    result = vehicles_collection.insert_one(vehicle_data)
    vehicle_data["_id"] = result.inserted_id
    return vehicle_data


def find_vehicle_by_id(vehicle_id: str) -> Optional[dict]:
    return vehicles_collection.find_one(
        {"vehicle_id": vehicle_id},
        {"_id": 0},
    )


def get_all_vehicles() -> list[dict]:
    return list(
        vehicles_collection.find(
            {},
            {"_id": 0},
        )
    )


def update_vehicle(
    vehicle_id: str,
    update_data: dict,
) -> Optional[dict]:
    return vehicles_collection.find_one_and_update(
        {"vehicle_id": vehicle_id},
        {"$set": update_data},
        return_document=ReturnDocument.AFTER,
        projection={"_id": 0},
    )


def update_driver_vehicle_location(
    vehicle_id: str,
    driver_id: str,
    latitude: float,
    longitude: float,
) -> Optional[dict]:
    """
    Update GPS coordinates only when the vehicle
    belongs to the authenticated driver.
    """

    return vehicles_collection.find_one_and_update(
        {
            "vehicle_id": vehicle_id,
            "driver_id": driver_id,
        },
        {
            "$set": {
                "current_latitude": latitude,
                "current_longitude": longitude,
            }
        },
        return_document=ReturnDocument.AFTER,
        projection={"_id": 0},
    )


def delete_vehicle(vehicle_id: str) -> bool:
    result = vehicles_collection.delete_one(
        {"vehicle_id": vehicle_id}
    )

    return result.deleted_count > 0
