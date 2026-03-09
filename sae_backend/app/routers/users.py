from http.client import HTTPException
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from starlette import status

from sae_backend.app.api.auth.auth import FAKE_USERS_DB
from sae_backend.app.auth.jwt_bearer import get_current_user, get_current_user_with_roles
from sae_backend.app.core.database.database import get_db
from sae_backend.app.models.user import User
from sae_backend.app.repository.user_repository import get_all_users

fake_users_db = {
    "john@example.com": {
        "id": 1,
        "email": "john@example.com",
        "full_name": "John Doe",
        "roles": ["user"],
        "is_active": True,
    },
    "admin@example.com": {
        "id": 2,
        "email": "admin@example.com",
        "full_name": "Admin User",
        "roles": ["user", "admin"],
        "is_active": True,
    },
}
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
    return FAKE_USERS_DB.get(user_number)