from dataclasses import dataclass
from typing import Optional
from datetime import date


@dataclass
class ProfessionalExperience:
    id: Optional[int]
    company_name: str
    job_title: str
    start_date: date
