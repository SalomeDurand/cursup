from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass
class ProfessionalExperience:
    id: Optional[int]
    company_name: str
    job_title: str
    start_date: date
    end_date: date
    description: str
