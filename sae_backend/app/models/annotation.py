import datetime
from dataclasses import dataclass
from typing import Optional


@dataclass
class Annotation:
    id: Optional[int]
    content: str
    date: datetime.date
