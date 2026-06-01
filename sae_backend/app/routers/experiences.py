from auth.jwt_bearer import get_current_user
from core.database.database import get_db
from fastapi import APIRouter, Depends, HTTPException, Path
from models.professional_experience import ProfessionalExperience
from repository.alumni_repository import get_or_create_alumni_profile
from repository.professional_experience_repository import (
    add_experience,
    delete_experience_by_id,
    get_experiences,
)
from repository.user_repository import get_user_by_email
from sqlalchemy.orm import Session

router = APIRouter(prefix="/experiences")


@router.get("/get_experiences")
def read_experiences(
    db: Session = Depends(get_db), current_user_email: str = Depends(get_current_user)
):
    user = get_user_by_email(db, current_user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    alumni_profile_id = get_or_create_alumni_profile(db, user["id"])
    return get_experiences(db, alumni_profile_id)


@router.post("/add_experience")
def post_experiences(
    data: ProfessionalExperience,
    db: Session = Depends(get_db),
    current_user_email: str = Depends(get_current_user),
):
    user = get_user_by_email(db, current_user_email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    alumni_profile_id = get_or_create_alumni_profile(db, user["id"])
    return add_experience(data, db, alumni_profile_id)


@router.delete("/{exp_id}")
def delete_experience_route(
    exp_id: int = Path(..., description="ID de l'expérience à supprimer"),
    db: Session = Depends(get_db),
    current_user_email: str = Depends(get_current_user),
):
    # Optional: check if experience belongs to user
    result = delete_experience_by_id(exp_id, db)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Experience {exp_id} not found")
    return result
