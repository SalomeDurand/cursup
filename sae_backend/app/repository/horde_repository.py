from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_horde(db: Session):
    result = db.execute(text("SELECT * FROM Horde"))
    return result.fetchall()


def create_horde(db: Session, name: str, course: str):
    db.execute(
        text("INSERT INTO Horde (horde_name, cohort_course) VALUES (:n, :c)"),
        {"n": name, "c": course},
    )
    db.commit()


def update_horde(db: Session, id: int, name: str, course: str):
    db.execute(
        text("UPDATE Horde SET horde_name=:n, cohort_course=:c WHERE id=:id"),
        {"n": name, "c": course, "id": id},
    )
    db.commit()


def delete_horde(db: Session, id: int):
    db.execute(text("DELETE FROM Horde WHERE id=:id"), {"id": id})
    db.commit()
