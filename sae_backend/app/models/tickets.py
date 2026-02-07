from dataclasses import dataclass
from typing import Optional
from datetime import datetime


@dataclass
class Ticket:
    objet: str
    demandeur: str
    status: str = "En attente"
    priorite: str = "Normale"
    assigne: str = "Non assigné"
    id: Optional[int] = None
    description: Optional[str] = None
    created_at: Optional[datetime] = None