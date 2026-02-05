from passlib.context import CryptContext
from typing import Optional

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    print(f"DEBUG: Mot de passe clair reçu: {plain_password}")
    print(f"DEBUG: Hash stocké reçu: '{hashed_password}'")
    print(f"DEBUG: Longueur du hash: {len(hashed_password)}")
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
