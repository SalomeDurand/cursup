from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_subject(db: Session):
    result = db.execute(text("SELECT * FROM Subject"))
    return result.fetchall()


def create_subject(db: Session, subject_name: str):
    db.execute(
        text("INSERT INTO Subject (subject_name) VALUES (:name)"),
        {"name": subject_name},
    )
    db.commit()


def update_subject(db: Session, id: int, subject_name: str):
    db.execute(
        text("UPDATE Subject SET subject_name=:name WHERE id=:id"),
        {"name": subject_name, "id": id},
    )
    db.commit()


def delete_subject(db: Session, id: int):
    db.execute(text("DELETE FROM Subject WHERE id=:id"), {"id": id})
    db.commit()
