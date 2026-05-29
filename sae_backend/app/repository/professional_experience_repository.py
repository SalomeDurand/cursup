from fastapi import HTTPException
from models.professional_experience import ProfessionalExperience
from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_professional_experience(db: Session, alumni_profile_id: int = None):
    query = (
        "SELECT id, company_name, job_title, start_date, end_date, "
        "description, skills_details, improvement FROM ProfessionalExperience"
    )
    params = {}
    if alumni_profile_id:
        query += " WHERE alumni_profile_id = :alumni_profile_id"
        params["alumni_profile_id"] = alumni_profile_id

    result = db.execute(text(query), params)
    experiences = []
    for row in result:
        row_dict = dict(row._mapping)
        exp = ProfessionalExperience(**row_dict)
        experiences.append(exp)
    return [exp.__dict__ for exp in experiences]


def get_experiences(db: Session, alumni_profile_id: int = None):
    try:
        experiences = get_all_professional_experience(db, alumni_profile_id)
        return experiences
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def add_experience(data: ProfessionalExperience, db: Session, alumni_profile_id: int):
    query = text("""
        INSERT INTO ProfessionalExperience (alumni_profile_id, company_name, job_title,
        start_date, end_date, description, skills_details, improvement)
        VALUES (:alumni_profile_id, :company_name, :job_title,
        :start_date, :end_date, :description,
        :skills_details, :improvement)
    """)
    db.execute(
        query,
        {
            "alumni_profile_id": alumni_profile_id,
            "company_name": data.company_name,
            "job_title": data.job_title,
            "start_date": data.start_date,
            "end_date": data.end_date,
            "description": data.description,
            "skills_details": data.skills_details,
            "improvement": data.improvement,
        },
    )
    db.commit()

    return {"message": "Experience added with success"}


def delete_experience_by_id(exp_id: int, db: Session):
    query = text("SELECT id FROM ProfessionalExperience WHERE id = :id")
    result = db.execute(query, {"id": exp_id}).first()
    if result is None:
        return None
    db.execute(
        text("DELETE FROM ProfessionalExperience WHERE id = :id"), {"id": exp_id}
    )
    db.commit()
    return {"message": f"Experience {exp_id} deleted successfully"}
