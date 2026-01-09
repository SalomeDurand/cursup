from dataclasses import dataclass
from typing import Optional


@dataclass
class Horde:
    id: Optional[int]
    horde_name: str
    cohort_course: str
