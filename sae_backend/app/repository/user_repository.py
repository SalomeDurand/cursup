import json

from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_users(db: Session):
    result = db.execute(text("SELECT * FROM User"))
    columns = result.keys()
    rows = result.fetchall()
    return [dict(zip(columns, row)) for row in rows]


def create_user(db: Session, data: dict):
    query = text(
        "INSERT INTO User (last_name, first_name, email, password, roles) "
        "VALUES (:last_name, :first_name, :email, :password, :roles)"
    )
    db.execute(query, data)
    db.commit()


def get_user_by_email(db: Session, email: str):
    result = db.execute(
        text("SELECT * FROM User WHERE email = :email"), {"email": email}
    )
    row = result.fetchone()
    if not row:
        return None
    return {
        "id": row.id,
        "email": row.email,
        "first_name": row.first_name,
        "last_name": row.last_name,
        "birth_date": getattr(row, "birth_date", None),
        "hashed_password": row.password,
        "full_name": f"{row.first_name} {row.last_name}",
        "roles": json.loads(row.roles),
        "is_active": True,
    }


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
