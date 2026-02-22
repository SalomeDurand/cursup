from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass
class ProfessionalExperience:
    company_name: str
    job_title: str
    start_date: date
    end_date: Optional[date] = None
    description: Optional[str] = None
    id: Optional[int] = None
    skills_details: Optional[str] = None
    improvement: Optional[str] = None
