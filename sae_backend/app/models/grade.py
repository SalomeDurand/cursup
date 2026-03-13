from datetime import date
from typing import Optional

from sae_backend.app.models.subject import Subject


class Grade:
    id: Optional[int]
    subject: Subject
    value: str
    date: date
