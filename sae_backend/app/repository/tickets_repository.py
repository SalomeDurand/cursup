from fastapi import HTTPException
from models.tickets import Ticket
from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_tickets():
    pass


# def get_all_tickets(db: Session):
#   query = text(
#      "SELECT id, objet, demandeur, status, priorite, assigne,"
#       "description, created_at "
#       "FROM Tickets"
#   )
#   result = db.execute(query)
#   tickets = []
#   for row in result:
#       row_dict = dict(row._mapping)
#       ticket = Ticket(**row_dict)
#       tickets.append(ticket)
#  return [t.__dict__ for t in tickets]


def get_tickets(db: Session):
    try:
        return get_all_tickets(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def add_ticket(data: Ticket, db: Session):
    query = text(
        """
                 INSERT INTO Tickets (objet, demandeur, status, priorite,
                                      assigne, description)
                 VALUES (:objet, :demandeur, :status, :priorite,
                         :assigne, :description)
                 """
    )
    db.execute(
        query,
        {
            "objet": data.objet,
            "demandeur": data.demandeur,
            "status": data.status,
            "priorite": data.priorite,
            "assigne": data.assigne,
            "description": data.description,
        },
    )
    db.commit()
    return {"message": "Ticket ajouté avec succès"}


def delete_ticket_by_id(ticket_id: int, db: Session):
    query = text("DELETE FROM Tickets WHERE id = :id")
    db.execute(query, {"id": ticket_id})
    db.commit()
    return {"message": f"Ticket {ticket_id} supprimé avec succès"}


def get_ticket_by_id(ticket_id: int, db: Session):
    query = text(
        "SELECT id, objet, demandeur, status, priorite, assigne,"
        "description, created_at "
        "FROM Tickets WHERE id = :id"
    )
    result = db.execute(query, {"id": ticket_id}).first()
    if not result:
        raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} introuvable")
    return Ticket(**dict(result._mapping)).__dict__
