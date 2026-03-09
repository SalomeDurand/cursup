from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_annotation(db: Session):
    result = db.execute(text("SELECT * FROM Annotation"))
    return result.fetchall()


def create_annotation(db: Session, content: str, date: str):
    db.execute(
        text("INSERT INTO Annotation (content, date) VALUES (:c, :d)"),
        {"c": content, "d": date},
    )
    db.commit()


def update_annotation(db: Session, id: int, content: str, date: str):
    db.execute(
        text("UPDATE Annotation SET content=:c, date=:d WHERE id=:id"),
        {"c": content, "d": date, "id": id},
    )
    db.commit()


def delete_annotation(db: Session, id: int):
    db.execute(text("DELETE FROM Annotation WHERE id=:id"), {"id": id})
    db.commit()
