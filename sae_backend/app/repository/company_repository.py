from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_company(db: Session):
    result = db.execute(text("SELECT * FROM Company"))
    return result.fetchall()


def create_company(db: Session, name: str, sector: str):
    db.execute(
        text("INSERT INTO Company (company_name, sector) VALUES (:n, :s)"),
        {"n": name, "s": sector},
    )
    db.commit()


def update_company(db: Session, id: int, name: str, sector: str):
    db.execute(
        text("UPDATE Company SET company_name=:n, sector=:s WHERE id=:id"),
        {"n": name, "s": sector, "id": id},
    )
    db.commit()


def delete_company(db: Session, id: int):
    db.execute(text("DELETE FROM Company WHERE id=:id"), {"id": id})
    db.commit()
