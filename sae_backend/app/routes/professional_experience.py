from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database.database import get_db
from repositories.professional_experience import create_experience, delete_experience, get_all_professional_experience

router = APIRouter(prefix="/experiences", tags=["Experiences"])

@router.get("/")
def get_experiences(db: Session = Depends(get_db)):
    return get_all_professional_experience(db)

@router.post("/")
def add_experience(data: dict, db: Session = Depends(get_db)):
    exp_id = create_experience(
        db,
        company=data["company_name"],
        job=data["job_title"],
        start=data["start_date"],
        end=data["end_date"],
        description=data["description"]
    )
    return { "id": exp_id, **data }

@router.delete("/{id}")
def remove_experience(id: int, db: Session = Depends(get_db)):
    delete_experience(db, id)
    return {"message": "Experience deleted"}