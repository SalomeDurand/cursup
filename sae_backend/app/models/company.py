from dataclasses import dataclass
from typing import Optional


@dataclass
class Company:
    id: Optional[int]
    company_name: str
    sector: str
    contact: str
