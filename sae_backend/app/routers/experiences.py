from pathlib import Path

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from sae_backend.app.core.database.database import get_db
from sae_backend.app.models.professional_experience import ProfessionalExperience
from sae_backend.app.repository.professional_experience_repository import get_experiences, add_experience, \
    delete_experience_by_id

router = APIRouter(prefix="/experiences", tags=["experiences"])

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
    return delete_experience_by_id(exp_id, db)