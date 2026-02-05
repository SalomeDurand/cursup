from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional


class User(BaseModel):
    id: Optional[int] = None
    user_number: str
    last_name: str
    first_name: str
    email: EmailStr  # Valide automatiquement le format de l'email
    password: str
    roles: List[str] = []

    class Config:
        from_attributes = True  # Permet de convertir des objets ORM (Base de données) en modèle Pydantic


class UserOut(BaseModel):
    user_number: str
    email: EmailStr
    first_name: str
    last_name: str
    roles: List[str]
