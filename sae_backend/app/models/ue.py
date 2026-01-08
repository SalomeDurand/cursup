from dataclasses import dataclass
from typing import Optional


@dataclass
class UE:
    id: Optional[int]
    ue_name: str
