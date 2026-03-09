from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_users(db: Session):
    result = db.execute(text("SELECT * FROM User"))
    return result.fetchall()


def create_user(db: Session, data: dict):
    query = text(
        "INSERT INTO User (last_name, first_name, email, password, roles) "
        "VALUES (:last_name, :first_name, :email, :password, :roles)"
    )
    db.execute(query, data)
    db.commit()


def update_user(db: Session, id: int, data: dict):
    query = text(
        "UPDATE User SET last_name=:last_name, first_name=:first_name, "
        "email=:email, password=:password, roles=:roles WHERE id=:id"
    )
    db.execute(query, {**data, "id": id})
    db.commit()


def delete_user(db: Session, id: int):
    db.execute(text("DELETE FROM User WHERE id=:id"), {"id": id})
    db.commit()
