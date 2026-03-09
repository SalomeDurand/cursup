from http.client import HTTPException
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from starlette import status

from auth.jwt_bearer import get_current_user, get_current_user_with_roles
from core.database.database import get_db
from models.user import User
from repository.user_repository import get_all_users

from core.constant import fake_users_db

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/users/me")
async def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "first_name": current_user.first_name,
        "roles": current_user.roles,
        "message": "Ceci est une route protégée par JWT!",
    }



@router.get("/me", response_model=User)
async def read_users_me(current_user: str = Depends(get_current_user)):
    """
    Get current user
    """
    user = fake_users_db.get(current_user)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )
    return user


@router.get("/", response_model=List[User])
async def read_users(
    current_user: str = Depends(get_current_user_with_roles(required_roles=["admin"])),
):
    """
    Get all users - only for admins
    """
    # Convert dict to list for response
    users = list(fake_users_db.values())
    return users

@router.get("/get_all_users")
def read_users(db: Session = Depends(get_db)):
    return get_all_users(db)

def get_user_by_number(user_number: str):
    """Simule la récupération d'un utilisateur depuis la base de données."""
    return fake_users_db.get(user_number)