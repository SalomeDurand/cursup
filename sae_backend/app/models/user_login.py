# from dataclasses import dataclass

from pydantic import BaseModel


class UserLogin(BaseModel):
    user_number: str
    password: str
