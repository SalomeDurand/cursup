from datetime import timedelta
from typing import Any

import httpx
from auth.jwt_handler import create_access_token, create_refresh_token, decode_token
from auth.utils import verify_password
from core.config import settings
from fastapi import APIRouter, Body, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordRequestForm
from jose import JWTError
from models.token import Token
from pydantic import ValidationError
from fastapi.responses import RedirectResponse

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


@router.get("/data-student")
def get_data():
    return {"data": "Donnée étudiant, accessible par étudiant et admin"}

# URL pour la redirection du NAVIGATEUR (ce que tu vois dans la barre d'adresse)
CAS_SERVER_URL = "http://localhost:8888/cas"

# URL de retour via le PROXY de Vue.js (port 8080)
# C'est cette URL que CAS doit autoriser dans son fichier JSON
SERVICE_URL = "http://localhost:8080/api/auth/cas-callback"

# URL pour la communication INTERNE (Backend -> CAS)
# On utilise le nom du service Docker et le port interne 8080
CAS_INTERNAL_VALIDATE_URL = "http://cas-server:8080/cas/p3/serviceValidate"

# 2. Cette URL est celle que ton BACKEND utilise pour parler au CAS (inter-docker)
CAS_INTERNAL_VALIDATE_URL = "http://cas-server:8080/cas/p3/serviceValidate"


@router.get("/login-cas")
def cas_login():
    # Ton navigateur quitte ton site pour aller sur le CAS
    return RedirectResponse(f"{CAS_SERVER_URL}/login?service={SERVICE_URL}")

@router.get("/cas-callback")
async def cas_callback(ticket: str = Query(...)):
    # 1. URL de validation interne (Docker à Docker)
    validate_url = f"http://cas-server:8080/cas/p3/serviceValidate?service={SERVICE_URL}&ticket={ticket}&format=JSON"

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(validate_url)
            data = response.json()
        except Exception as e:
            # Si le DNS 'cas-server' ne répond pas, on attrape l'erreur ici
            raise HTTPException(status_code=500, detail=f"Erreur connexion CAS: {str(e)}")

        # 2. Vérification du succès (Note le 'n' à authenticationSuccess)
        success = data.get("serviceResponse", {}).get("authenticationSuccess")
        if not success:
            raise HTTPException(status_code=401, detail="Ticket CAS invalide")

        # 3. Récupération de l'utilisateur avec .get()
        username = success["user"]
        usermail = f"{username}@example.com"
        user = fake_users_db.get(usermail) # <--- CROCHETS ICI

        if not user:
            raise HTTPException(status_code=403, detail=f"User {usermail} non trouvé en DB")

        access_token = create_access_token(subject=user["email"], roles=user["roles"])
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user_info": user
        }