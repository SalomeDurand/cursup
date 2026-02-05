from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_project(db: Session):
    result = db.execute(text("SELECT * FROM Project"))
    return result.fetchall()


def create_project(db: Session, name: str, desc: str):
    db.execute(
        text("INSERT INTO Project (project_name, project_description) VALUES (:n, :d)"),
        {"n": name, "d": desc},
    )
    db.commit()


def update_project(db: Session, id: int, name: str, desc: str):
    db.execute(
        text("UPDATE Project SET project_name=:n, project_description=:d WHERE id=:id"),
        {"n": name, "d": desc, "id": id},
    )
    db.commit()


def delete_project(db: Session, id: int):
    db.execute(text("DELETE FROM Project WHERE id=:id"), {"id": id})
    db.commit()
