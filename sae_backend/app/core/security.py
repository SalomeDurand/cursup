from datetime import datetime, timedelta

from jose import jwt  # , JWTError
from passlib.context import CryptContext

# from typing import Optional


SECRET_KEY = "59bfa1e18249e207de0456b68780990f2f8bebd557c839d09eb9141f11570db9"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Vérifie si le mot de passe simple correspond au haché."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hache le mot de passe pour le stockage."""
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta=None):
    """Crée un token d'accès JWT."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow()
        +timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
