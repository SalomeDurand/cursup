from typing import List, Optional

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: Optional[int] = None
    user_number: str
    last_name: str
    first_name: str
    email: EmailStr
    password: str
    roles: List[str] = []

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    user_number: str
    email: EmailStr
    first_name: str
    last_name: str
    roles: List[str]
