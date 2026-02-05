from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, List
from core.config import settings
from jose import jwt


def create_access_token(
    subject: str, roles: List[str], expires_delta: Optional[timedelta] = None
) -> str:
    # Utilisation de timezone.utc pour éviter les bugs Python 3.12
    now = datetime.now(timezone.utc)

    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode = {
        "sub": str(subject),
        "exp": int(expire.timestamp()),  # Convertir en timestamp entier
        "iat": int(now.timestamp()),  # Convertir en timestamp entier
        "roles": roles,
    }

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(subject: str) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

    to_encode = {
        "sub": str(subject),
        "exp": int(expire.timestamp()),
        "iat": int(now.timestamp()),
        "token_type": "refresh",
    }

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Dict[str, Any]:
    # Pas de changement ici, mais assure-toi que SECRET_KEY est une string
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
