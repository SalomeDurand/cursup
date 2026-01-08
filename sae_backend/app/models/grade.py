from typing import Optional
from sae_backend.app.models.subject import Subject
from datetime import date


class Grade:
    id: Optional[int]
    subject: Subject
    value: str
    date: date
