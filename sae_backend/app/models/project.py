from dataclasses import dataclass
from typing import Optional


@dataclass
class Project:
    id: Optional[int]
    project_name: str
    project_description: str
