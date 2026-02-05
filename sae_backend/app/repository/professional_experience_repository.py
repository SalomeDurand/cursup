from sqlalchemy import text
from sqlalchemy.orm import Session
from fastapi import HTTPException

def get_all_professional_experience(db: Session):
    result = db.execute(text("SELECT * FROM ProfessionalExperience"))
    return [dict(row) for row in result]

def get_experiences(db: Session):
    try:
        experiences = get_all_professional_experience(db)
        return experiences
    except Exception as e:
        print("Erreur route /experience:", e)
        raise HTTPException(status_code=500, detail=str(e))

def add_experience(data: dict, db: Session):
    exp_id = create_experience(
        db,
        company=data["company_name"],
        job=data["job_title"],
        start=data["start_date"],
        end=data["end_date"],
        description=data["description"]
    )
    return { "id": exp_id, **data }

def remove_experience(id: int, db: Session):
    delete_experience(db, id)
    return {"message": "Experience deleted"}
