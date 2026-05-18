from typing import List

from auth.jwt_bearer import get_current_user, get_current_user_with_roles
from core.database.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from repository.user_repository import get_all_users, get_user_by_email
from sqlalchemy.orm import Session
from starlette import status

router = APIRouter(prefix="/users")


@router.get("/me")
async def read_users_me(
    current_user_email: str = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = get_user_by_email(db, current_user_email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur non trouvé"
        )
    return {
        "id": user.get("id"),
        "email": user.get("email"),
        "first_name": user.get("first_name"),
        "last_name": user.get("last_name"),
        "full_name": (
            f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()
        ),
        "birth_date": user.get("birth_date"),
        "roles": user.get("roles"),
        "message": "Ceci est une route protégée par JWT!",
    }


@router.get("/", response_model=List[dict])
async def read_all_users(
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user_with_roles(required_roles=["admin"])),
):
    """Get all users - seulement pour les admins"""
    return get_all_users(db)


@router.get("/get_all_users")
def read_users(db: Session = Depends(get_db)):
    return get_all_users(db)
