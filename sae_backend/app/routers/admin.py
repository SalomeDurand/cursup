from http.client import HTTPException

from auth.jwt_bearer import get_current_user
from fastapi import APIRouter, Depends
from models.user import User
from starlette import status

router = APIRouter(prefix="/admin")


def check_admin_role(current_user: User = Depends(get_current_user)):
    if "admin" not in current_user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès refusé. Nécessite le rôle 'admin'.",
        )
    return current_user


@router.get("/status")
async def get_admin_status(user: User = Depends(check_admin_role)):
    return {
        "status": "OK",
        "user_email": user.email,
        "message": "Accès administrateur accordé.",
    }
