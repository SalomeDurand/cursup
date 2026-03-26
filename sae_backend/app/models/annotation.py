from dataclasses import dataclass
from typing import Optional
import datetime


@dataclass
class Annotation:
    id: Optional[int]
    content: str
    date: datetime.date
