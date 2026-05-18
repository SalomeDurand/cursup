from auth.jwt_bearer import get_current_user, get_current_user_with_roles
from fastapi import APIRouter, Depends, HTTPException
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
async def get_admin_status(
    current_user: str = Depends(get_current_user_with_roles(required_roles=["admin"])),
):
    return {
        "status": "OK",
        "user_email": current_user,
        "message": "Accès administrateur accordé.",
    }
