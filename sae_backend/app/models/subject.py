from dataclasses import dataclass
from typing import Optional


@dataclass
class Subject:
    id: Optional[int]
    subject_name: str
