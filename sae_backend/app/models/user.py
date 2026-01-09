from dataclasses import dataclass
from typing import Optional  # , List


@dataclass
class User:
    id: Optional[int]
    user_number: str
    last_name: str
    first_name: str
    email: str
    password: str
    roles: list[str]
