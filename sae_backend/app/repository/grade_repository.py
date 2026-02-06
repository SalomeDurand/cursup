from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_grade(db: Session):
    result = db.execute(text("SELECT * FROM Grade"))
    return result.fetchall()


def create_grade(db: Session, subject_id: int, value: str, date: str):
    db.execute(
        text("INSERT INTO Grade (subject_id, value, date) VALUES (:sid, :v, :d)"),
        {"sid": subject_id, "v": value, "d": date},
    )
    db.commit()


def update_grade(db: Session, id: int, value: str):
    db.execute(text("UPDATE Grade SET value=:v WHERE id=:id"), {"v": value, "id": id})
    db.commit()


def delete_grade(db: Session, id: int):
    db.execute(text("DELETE FROM Grade WHERE id=:id"), {"id": id})
    db.commit()
