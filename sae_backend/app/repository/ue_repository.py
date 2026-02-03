from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_ue(db: Session):
    result = db.execute(text("SELECT * FROM UE"))
    return result.fetchall()


def create_ue(db: Session, ue_name: str):
    db.execute(text("INSERT INTO UE (ue_name) VALUES (:name)"), {"name": ue_name})
    db.commit()


def update_ue(db: Session, id: int, ue_name: str):
    db.execute(
        text("UPDATE UE SET ue_name=:name WHERE id=:id"), {"name": ue_name, "id": id}
    )
    db.commit()


def delete_ue(db: Session, id: int):
    db.execute(text("DELETE FROM UE WHERE id=:id"), {"id": id})
    db.commit()
