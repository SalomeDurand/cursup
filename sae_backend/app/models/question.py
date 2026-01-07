from dataclasses import dataclass
from typing import Optional


@dataclass
class Question:
    id: Optional[int]
    question_type: str
    question_content: str

