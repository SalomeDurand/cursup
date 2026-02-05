from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_professional_experience(db: Session):
    result = db.execute(text("SELECT * FROM ProfessionalExperience"))
    return result.fetchall()


def create_experience(db: Session, company: str, job: str, start: str, end: str, description: str):
    result = db.execute(
        text(
            "INSERT INTO ProfessionalExperience (company_name, job_title, start_date, end_date, description)"
            " VALUES (:c, :j, :s, :e, :d) RETURNING id"
        ),
        {"c": company, "j": job, "s": start, "e": end, "d": description},
    )
    db.commit()
    return result.scalar()


def update_experience(db: Session, id: int, company: str, job: str, start: str):
    db.execute(
        text(
            "UPDATE ProfessionalExperience SET company_name=:c, job_title=:j,"
            " start_date=:s WHERE id=:id"
        ),
        {"c": company, "j": job, "s": start, "id": id},
    )
    db.commit()


def delete_experience(db: Session, id: int):
    db.execute(text("DELETE FROM ProfessionalExperience WHERE id=:id"), {"id": id})
    db.commit()
