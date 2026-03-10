from typing import List

from core.database.database import get_db
from fastapi import APIRouter, Depends, Path
from models.tickets import Ticket
from repository.tickets_repository import (
    add_ticket,
    delete_ticket_by_id,
    get_all_tickets,
    get_ticket_by_id,
)
from sqlalchemy.orm import Session

router = APIRouter(prefix="/tickets")


@router.get("/", response_model=List[Ticket])
def read_tickets(db: Session = Depends(get_db)):
    return get_all_tickets(db)


@router.get("/{ticket_id}", response_model=Ticket)
def read_ticket(ticket_id: int, db: Session = Depends(get_db)):
    return get_ticket_by_id(ticket_id, db)


@router.post("/", response_model=dict)
def create_ticket(ticket: Ticket, db: Session = Depends(get_db)):
    return add_ticket(ticket, db)


@router.delete("/{ticket_id}", response_model=dict)
def delete_ticket(
    ticket_id: int = Path(..., description="ID du ticket à supprimer"),
    db: Session = Depends(get_db),
):
    return delete_ticket_by_id(ticket_id, db)
