from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_campaign(db: Session):
    result = db.execute(text("SELECT * FROM Campaign"))
    return result.fetchall()


def create_campaign(db: Session, name: str, start: str, end: str):
    db.execute(
        text(
            "INSERT INTO Campaign (campaign_name, start_date, end_date) VALUES "
            "(:n, :s, :e)"
        ),
        {"n": name, "s": start, "e": end},
    )
    db.commit()


def update_campaign(db: Session, id: int, name: str, start: str, end: str):
    db.execute(
        text(
            "UPDATE Campaign SET campaign_name=:n, start_date=:s, end_date=:e"
            " WHERE id=:id"
        ),
        {"n": name, "s": start, "e": end, "id": id},
    )
    db.commit()


def delete_campaign(db: Session, id: int):
    db.execute(text("DELETE FROM Campaign WHERE id=:id"), {"id": id})
    db.commit()
