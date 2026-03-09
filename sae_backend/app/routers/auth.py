from datetime import timedelta
from typing import Any

from fastapi import APIRouter, Body, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import ValidationError

from sae_backend.app.auth.jwt_handler import decode_token, create_refresh_token
from sae_backend.app.core.config import settings
from sae_backend.app.core.security import ALGORITHM, SECRET_KEY, verify_password, create_access_token
from sae_backend.app.models.token import Token
from sae_backend.app.models.user import User
from sae_backend.app.models.user_login import UserLogin
from sae_backend.app.routers.users import get_user_by_number

fake_users_db = {
    "student@example.com": {
        "id": 1,
        "email": "student@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn9"
        "6p36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "Student Doe",
        "roles": ["student"],
        "is_active": True,
    },
    "admin@example.com": {
        "id": 2,
        "email": "admin@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p"
        "36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "Admin User",
        "roles": ["admin"],
        "is_active": True,
    },
    "teacher@example.com": {
        "id": 3,
        "email": "teacher@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p"
        "36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "teacher User",
        "roles": ["teacher"],
        "is_active": True,
    },
    "headteacher@example.com": {
        "id": 4,
        "email": "headteacher@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96"
        "p36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "headteacher User",
        "roles": ["headteacher"],
        "is_active": True,
    },
    "director@example.com": {
        "id": 5,
        "email": "director@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p"
        "36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "director User",
        "roles": ["director"],
        "is_active": True,
    },
    "secretariat@example.com": {
        "id": 6,
        "email": "secretariat@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p3"
        "6WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "secretariat User",
        "roles": ["secretariat"],
        "is_active": True,
    },
    "alumni@example.com": {
        "id": 7,
        "email": "alumni@example.com",
        "hashed_password": "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn"
        "96p36WQoeG6Lruj3vjPGga31lW",  # "secret"
        "full_name": "alumni User",
        "roles": ["alumni"],
        "is_active": True,
    },
}
router = APIRouter(prefix=f"{settings.API_STR}/auth", tags=["auth"])


@router.post("/login", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
) -> Any:
    try:
        user = fake_users_db.get(form_data.username)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        is_valid = verify_password(form_data.password, user["hashed_password"])

        if not is_valid:
            raise HTTPException(status_code=401, detail="Wrong password")

        access_token = create_access_token(subject=user["email"], roles=user["roles"])

        return {
            "access_token": access_token,
            "refresh_token": "fake_refresh",
            "token_type": "bearer",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/refresh", response_model=Token)
async def refresh_token(refresh_token: str = Body(...)) -> Any:
    try:
        payload = decode_token(refresh_token)
        # Verify this is a refresh token
        if "token_type" not in payload or payload["token_type"] != "refresh":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid refresh token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        email = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        user = fake_users_db.get(email)
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )
        if not user["is_active"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user"
            )
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            subject=email, roles=user["roles"], expires_delta=access_token_expires
        )
        new_refresh_token = create_refresh_token(subject=email)
        return {
            "access_token": access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer",
        }
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


def authenticate_user(user_number: str, password: str):
    user = get_user_by_number(user_number)
    if user and verify_password(password, user.password):
        return user
    return None


def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Impossible de valider les identifiants",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_str: str = payload.get("sub")
        if user_id_str is None:
            raise credentials_exception

        user_id = int(user_id_str)

    except JWTError:
        raise credentials_exception
    except ValueError:
        raise credentials_exception

    user = get_user_by_number(user_id)
    if user is None:
        raise credentials_exception
    return user

@router.post("/token", response_model=Token)
async def login_for_access_token(form_data: UserLogin):
    user = authenticate_user("p2301778", form_data.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants incorrects",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email, "roles": user.roles})
    return {"access_token": access_token, "token_type": "bearer"}

