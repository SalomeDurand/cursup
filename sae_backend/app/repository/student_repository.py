from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_student(db: Session):
    result = db.execute(text("SELECT * FROM Student"))
    return result.fetchall()


def create_student(db: Session, data: dict):
    query = text(
        "INSERT INTO Student (student_number, last_name, first_name, email, "
        "password, group, roles)"
        " VALUES (:student_number, :last_name, :first_name, :email, "
        ":password, :group, :roles)"
    )
    db.execute(query, data)
    db.commit()


def update_student(db: Session, id: int, data: dict):
    query = text(
        "UPDATE Student SET student_number=:student_number, last_name=:last_name,"
        " first_name=:first_name, email=:email, password=:password, group=:group, "
        "roles=:roles WHERE id=:id"
    )
    db.execute(query, {**data, "id": id})
    db.commit()


def delete_student(db: Session, id: int):
    db.execute(text("DELETE FROM Student WHERE id=:id"), {"id": id})
    db.commit()
