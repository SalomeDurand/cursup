from typing import Annotated
from fastapi import Depends, HTTPException, status

from auth.jwt_bearer import oauth2_scheme
from auth.jwt_handler import decode_token


class RoleChecker:
    def __init__(self, allowed_roles):
        self.allowed_roles = allowed_roles

    def __call__(self, token: str = Depends(oauth2_scheme)):
        playload = decode_token(token)
        user_roles = playload.get("roles", [])

        for role in user_roles:
            if not (role in self.allowed_roles):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED, detail="Accès interdit"
                )
