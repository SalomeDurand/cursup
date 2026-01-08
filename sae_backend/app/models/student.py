from dataclasses import dataclass
from typing import Optional  # , List


@dataclass
class Student:
    id: Optional[int]
    student_number: str
    last_name: str
    first_name: str
    email: str
    password: str
    roles: list[str]
