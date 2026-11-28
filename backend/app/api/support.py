from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.core.dependencies import (
    require_admin,
    require_customer,
)

from backend.app.database.repositories.support_repository import (
    create_support_ticket,
    get_all_support_tickets,
    get_customer_tickets,
    get_ticket_by_id,
    update_support_ticket,
)

from backend.app.schemas.support import (
    SupportTicketCreate,
    SupportTicketUpdate,
)


router = APIRouter(
    prefix="/api/support",
    tags=["Help and Support"],
)


# ---------------------------------------------------------
# CUSTOMER: CREATE SUPPORT TICKET
# ---------------------------------------------------------

@router.post("/tickets", status_code=status.HTTP_201_CREATED)
def create_ticket(
    ticket_data: SupportTicketCreate,
    current_user=Depends(require_customer),
):

    user_id = current_user.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Customer ID not found.",
        )

    ticket = create_support_ticket(
        user_id=user_id,
        customer_name=(
            current_user.get("full_name")
            or current_user.get("name")
            or current_user.get("username")
            or "Customer"
        ),
        customer_email=current_user.get("email", ""),
        subject=ticket_data.subject,
        category=ticket_data.category,
        description=ticket_data.description,
        order_id=ticket_data.order_id,
    )

    return {
        "success": True,
        "message": "Support ticket submitted successfully.",
        "data": ticket,
    }


# ---------------------------------------------------------
# CUSTOMER: VIEW OWN TICKETS
# ---------------------------------------------------------

@router.get("/tickets")
def customer_tickets(
    current_user=Depends(require_customer),
):

    tickets = get_customer_tickets(
        current_user["user_id"]
    )

    return {
        "success": True,
        "count": len(tickets),
        "data": tickets,
    }


# ---------------------------------------------------------
# CUSTOMER: VIEW ONE OWN TICKET
# ---------------------------------------------------------

@router.get("/tickets/{ticket_id}")
def customer_ticket_details(
    ticket_id: str,
    current_user=Depends(require_customer),
):

    ticket = get_ticket_by_id(ticket_id)

    if not ticket or ticket["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=404,
            detail="Support ticket not found.",
        )

    return {
        "success": True,
        "data": ticket,
    }


# ---------------------------------------------------------
# ADMIN: VIEW ALL TICKETS
# ---------------------------------------------------------

@router.get("/admin/tickets")
def admin_tickets(
    status_filter: str | None = Query(default=None),
    current_user=Depends(require_admin),
):

    allowed_statuses = {
        "OPEN",
        "IN_PROGRESS",
        "RESOLVED",
        "CLOSED",
    }

    if status_filter and status_filter not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid ticket status.",
        )

    tickets = get_all_support_tickets(status_filter)

    return {
        "success": True,
        "count": len(tickets),
        "data": tickets,
    }


# ---------------------------------------------------------
# ADMIN: UPDATE TICKET
# ---------------------------------------------------------

@router.patch("/admin/tickets/{ticket_id}")
def admin_update_ticket(
    ticket_id: str,
    update_data: SupportTicketUpdate,
    current_user=Depends(require_admin),
):

    existing_ticket = get_ticket_by_id(ticket_id)

    if not existing_ticket:
        raise HTTPException(
            status_code=404,
            detail="Support ticket not found.",
        )

    updated_ticket = update_support_ticket(
        ticket_id=ticket_id,
        status_value=update_data.status,
        admin_response=update_data.admin_response,
    )

    return {
        "success": True,
        "message": "Support ticket updated successfully.",
        "data": updated_ticket,
    }