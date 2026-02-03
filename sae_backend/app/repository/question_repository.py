from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_question(db: Session):
    result = db.execute(text("SELECT * FROM Question"))
    return result.fetchall()


def create_question(db: Session, q_type: str, content: str):
    db.execute(
        text("INSERT INTO Question (question_type, question_content) VALUES (:t, :c)"),
        {"t": q_type, "c": content},
    )
    db.commit()


def update_question(db: Session, id: int, q_type: str, content: str):
    db.execute(
        text("UPDATE Question SET question_type=:t, question_content=:c WHERE id=:id"),
        {"t": q_type, "c": content, "id": id},
    )
    db.commit()


def delete_question(db: Session, id: int):
    db.execute(text("DELETE FROM Question WHERE id=:id"), {"id": id})
    db.commit()
