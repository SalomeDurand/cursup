from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass
class Campaign:
    id: Optional[int]
    campaign_name: str
    start_date: date
    end_date: date
