from http.client import HTTPException

from fastapi import Depends, APIRouter
from starlette import status

from sae_backend.app.auth.jwt_bearer import get_current_user
from sae_backend.app.models.user import User

router = APIRouter(prefix="/admin", tags=["admin"])
def check_admin_role(current_user: User = Depends(get_current_user)):
    if "admin" not in current_user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès refusé. Nécessite le rôle 'admin'."
        )
    return current_user

@router.get("/admin/status")
async def get_admin_status(user: User = Depends(check_admin_role)):
    return {
        "status": "OK",
        "user_email": user.email,
        "message": "Accès administrateur accordé.",
    }