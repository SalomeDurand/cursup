from dataclasses import dataclass
from datetime import datetime
from typing import Optional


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
