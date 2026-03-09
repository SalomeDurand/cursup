from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from sae_backend.app.core.database.database import get_db
from sae_backend.app.models.tickets import Ticket
from sae_backend.app.repository.tickets_repository import get_all_tickets, get_ticket_by_id, add_ticket, \
    delete_ticket_by_id

router = APIRouter(prefix="/tickets", tags=["tickets"])

@router.get("/", response_model=List[Ticket])
def read_tickets(db: Session = Depends(get_db)):
    return get_all_tickets(db)

@router.get("/{ticket_id}", response_model=Ticket)
def read_ticket(ticket_id: int, db: Session = Depends(get_db)):
    return get_ticket_by_id(ticket_id, db)

@router.post("/", response_model=dict)
def create_ticket(ticket: Ticket, db: Session = Depends(get_db)):
    return add_ticket(ticket, db)

@router.delete("/tickets/{ticket_id}", response_model=dict)
def delete_ticket(
    ticket_id: int = Path(..., description="ID du ticket à supprimer"),
    db: Session = Depends(get_db),
):
    return delete_ticket_by_id(ticket_id, db)
