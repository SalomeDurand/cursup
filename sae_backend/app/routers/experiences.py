from core.database.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Path
from models.professional_experience import ProfessionalExperience
from repository.professional_experience_repository import (
    add_experience,
    delete_experience_by_id,
    get_experiences,
)
from sqlalchemy.orm import Session

router = APIRouter(prefix="/experiences")


@router.get("/get_experiences")
def read_experiences(db: Session = Depends(get_db)):
    return get_experiences(db)


@router.post("/add_experience")
def post_experiences(data: ProfessionalExperience, db: Session = Depends(get_db)):
    return add_experience(data, db)


@router.delete("/experiences/{exp_id}")
def delete_experience_route(
    exp_id: int = Path(..., description="ID de l'expérience à supprimer"),
    db: Session = Depends(get_db),
):
    result = delete_experience_by_id(exp_id, db)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Experience {exp_id} not found")
    return result
