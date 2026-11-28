
from typing import Optional

from pymongo.errors import DuplicateKeyError

from backend.app.database.connection import orders_collection


def create_order(order_data: dict) -> dict:
    try:
        result = orders_collection.insert_one(order_data)

        created = dict(order_data)
        created["_id"] = result.inserted_id

        return created

    except DuplicateKeyError:
        raise ValueError(
            f"Order with ID '{order_data.get('order_id')}' already exists."
        )


def find_order_by_id(order_id: str) -> Optional[dict]:
    return orders_collection.find_one({"order_id": order_id})


def get_all_orders() -> list[dict]:
    return list(orders_collection.find({}, {"_id": 0}))


def get_orders_for_customer(customer_user_id: str) -> list[dict]:
    return list(
        orders_collection.find(
            {"customer_user_id": customer_user_id},
            {"_id": 0},
        )
    )


def update_order(
    order_id: str,
    update_data: dict,
) -> Optional[dict]:
    return orders_collection.find_one_and_update(
        {"order_id": order_id},
        {"$set": update_data},
        return_document=True,
        projection={"_id": 0},
    )


def delete_order(order_id: str) -> bool:
    result = orders_collection.delete_one({"order_id": order_id})
    return result.deleted_count == 1
