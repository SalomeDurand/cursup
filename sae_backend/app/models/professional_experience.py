from datetime import date
from typing import Optional

from pydantic import BaseModel


class ProfessionalExperience(BaseModel):
    company_name: str
    job_title: str
    start_date: date
    end_date: Optional[date] = None
    description: Optional[str] = None
    id: Optional[int] = None
    skills_details: Optional[str] = None
    improvement: Optional[str] = None
