from datetime import timedelta
from typing import Any, Optional

from auth.jwt_handler import create_access_token, create_refresh_token, decode_token
from auth.utils import verify_password
from core.config import settings
from core.database.database import get_db
from fastapi import APIRouter, Body, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from models.user import User
from pydantic import ValidationError
from repository.user_repository import get_user_by_email
from sqlalchemy.orm import Session

SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM

router = APIRouter(prefix=f"{settings.API_STR}/auth")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_STR}/auth/login")


def authenticate_user(user_number: str, password: str, db: Session) -> Optional[User]:
    print(f"Tentative de connexion pour : {user_number}")
    user = get_user_by_email(db, user_number)

    if not user:
        print("Utilisateur non trouvé")
        return None

    try:
        hashed_pw = user["hashed_password"]
    except KeyError:
        return None

    if not verify_password(password, hashed_pw):
        print("Mot de passe incorrect")
        return None

    return user


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Dépendance pour protéger les routes et récupérer l'utilisateur courant."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except (JWTError, ValueError):
        raise credentials_exception

    user = get_user_by_email(db, username)
    if user is None:
        raise credentials_exception
    return user


@router.post("/login")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> Any:
    """Route de connexion standard (OAuth2)."""
    user = authenticate_user(form_data.username, form_data.password, db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    return {
        "access_token": create_access_token(
            subject=user["email"],
            roles=user.get("roles", []),
            expires_delta=access_token_expires,
        ),
        "refresh_token": create_refresh_token(subject=user["email"]),
        "token_type": "bearer",
    }


@router.post("/refresh")
async def refresh_access_token(
    refresh_token: str = Body(..., embed=True),
    db: Session = Depends(get_db),
) -> Any:
    """Génère un nouvel access_token à partir d'un refresh_token valide."""
    try:
        payload = decode_token(refresh_token)
        if payload.get("token_type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, detail="Invalid token type"
            )

        email = payload.get("sub")
        if not email:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, detail="Invalid token payload"
            )

        user = get_user_by_email(db, email)
        if not user or not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User unavailable"
            )

        return {
            "access_token": create_access_token(
                subject=user["email"], roles=user.get("roles", [])
            ),
            "refresh_token": create_refresh_token(subject=user["email"]),
            "token_type": "bearer",
        }
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
