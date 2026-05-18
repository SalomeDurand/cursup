from auth.jwt_bearer import oauth2_scheme
from auth.jwt_handler import decode_token
from fastapi import Depends, HTTPException, status
from jose import JWTError


class RoleChecker:
    def __init__(self, allowed_roles):
        self.allowed_roles = allowed_roles

    def __call__(self, token: str = Depends(oauth2_scheme)):
        try:
            payload = decode_token(token)
        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token invalide",
            )
        user_roles = payload.get("roles", [])

        if not any(role in self.allowed_roles for role in user_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, detail="Accès interdit"
            )
