from sqlalchemy import text
from sqlalchemy.orm import Session


def get_education_by_email(db: Session, user_email: str):
    result = db.execute(
        text("""
            SELECT e.etablissement, e.type, e.adresse, e.diplome,
                   e.option_label, e.mention, e.annee
            FROM Education e
            JOIN User u ON e.user_id = u.id
            WHERE u.email = :email
            ORDER BY e.annee ASC
        """),
        {"email": user_email},
    ).fetchall()
    return [dict(row._mapping) for row in result]
