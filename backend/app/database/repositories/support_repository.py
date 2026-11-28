from datetime import datetime, timezone
from uuid import uuid4

from backend.app.database.connection import (
    support_tickets_collection,
)


def create_support_ticket(
    user_id: str,
    customer_name: str,
    customer_email: str,
    subject: str,
    category: str,
    description: str,
    order_id: str | None = None,
) -> dict:

    now = datetime.now(timezone.utc)

    ticket = {
        "ticket_id": f"TKT-{uuid4().hex[:12].upper()}",
        "user_id": user_id,
        "customer_name": customer_name,
        "customer_email": customer_email,
        "subject": subject,
        "category": category,
        "description": description,
        "order_id": order_id,
        "status": "OPEN",
        "admin_response": None,
        "created_at": now,
        "updated_at": now,
    }

    support_tickets_collection.insert_one(ticket)
    ticket.pop("_id", None)

    return ticket


def get_customer_tickets(user_id: str) -> list[dict]:
    return list(
        support_tickets_collection.find(
            {"user_id": user_id},
            {"_id": 0},
        ).sort("created_at", -1)
    )


def get_ticket_by_id(ticket_id: str) -> dict | None:
    return support_tickets_collection.find_one(
        {"ticket_id": ticket_id},
        {"_id": 0},
    )


def get_all_support_tickets(
    status_filter: str | None = None,
) -> list[dict]:

    query = {}

    if status_filter:
        query["status"] = status_filter

    return list(
        support_tickets_collection.find(
            query,
            {"_id": 0},
        ).sort("created_at", -1)
    )


def update_support_ticket(
    ticket_id: str,
    status_value: str | None = None,
    admin_response: str | None = None,
) -> dict | None:

    updates = {
        "updated_at": datetime.now(timezone.utc),
    }

    if status_value is not None:
        updates["status"] = status_value

    if admin_response is not None:
        updates["admin_response"] = admin_response

    support_tickets_collection.update_one(
        {"ticket_id": ticket_id},
        {"$set": updates},
    )

    return get_ticket_by_id(ticket_id)