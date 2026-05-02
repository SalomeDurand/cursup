"""
Utilitaire pour matcher les données d'API externes aux profils étudiants locaux.
Stratégie : Normalisation + Fuzzy matching sur nom/prénom.
"""

import unicodedata
from typing import Optional, Tuple

from sqlalchemy import text
from sqlalchemy.orm import Session


def normalize_name(name: str) -> str:
    """
    Normalise un nom/prénom pour la recherche fuzzy.
    - Minuscules
    - Supprime les accents
    - Supprime les espaces inutiles

    Exemples:
        "Dupont" → "dupont"
        "BERNARD" → "bernard"
        "Jean-Pierre" → "jean-pierre"
    """
    if not name:
        return ""

    name = name.lower().strip()

    name_normalized = unicodedata.normalize("NFD", name)
    name_normalized = "".join(
        char for char in name_normalized if unicodedata.category(char) != "Mn"
    )

    return name_normalized


def create_student_profile_index(db: Session):
    """
    Crée les index pour la recherche efficace sur nom/prénom normalisés.
    À appeler une fois au démarrage.
    """
    try:
        db.execute(
            text(
                """
            CREATE TABLE IF NOT EXISTS StudentProfile (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(255) NOT NULL UNIQUE,
                last_name VARCHAR(255) NOT NULL,
                first_name VARCHAR(255) NOT NULL,
                last_name_normalized VARCHAR(255) NOT NULL,
                first_name_normalized VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_name_search (last_name_normalized, first_name_normalized)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
        """
            )
        )
        db.commit()
    except Exception as e:
        print(f"Table StudentProfile existe déjà: {e}")


def upsert_student_profile(
    db: Session, email: str, first_name: str, last_name: str
) -> int:
    """
    Crée ou met à jour un profil étudiant.

    Returns:
        L'ID du profil étudiant
    """
    normalized_first = normalize_name(first_name)
    normalized_last = normalize_name(last_name)

    result = db.execute(
        text(
            """
        SELECT id FROM StudentProfile WHERE email = :email
        """
        ),
        {"email": email},
    )
    existing = result.fetchone()

    if existing:
        db.execute(
            text(
                """
            UPDATE StudentProfile
            SET first_name = :first_name,
                last_name = :last_name,
                first_name_normalized = :first_name_normalized,
                last_name_normalized = :last_name_normalized
            WHERE email = :email
            """
            ),
            {
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "first_name_normalized": normalized_first,
                "last_name_normalized": normalized_last,
            },
        )
        db.commit()
        return existing[0]
    else:
        db.execute(
            text(
                """
            INSERT INTO StudentProfile
            (email, first_name, last_name, first_name_normalized, last_name_normalized)
            VALUES (:email, :first_name, :last_name,
            :first_name_normalized, :last_name_normalized)
            """
            ),
            {
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "first_name_normalized": normalized_first,
                "last_name_normalized": normalized_last,
            },
        )
        db.commit()

        result = db.execute(
            text("SELECT id FROM StudentProfile WHERE email = :email"), {"email": email}
        )
        return result.fetchone()[0]


def find_student_by_name(
    db: Session, first_name: str, last_name: str
) -> Optional[Tuple[int, str]]:
    """
    Trouve un étudiant par nom/prénom normalisés.

    Returns:
        Tuple(student_id, email) ou None si non trouvé
    """
    normalized_first = normalize_name(first_name)
    normalized_last = normalize_name(last_name)

    result = db.execute(
        text(
            """
        SELECT id, email FROM StudentProfile
        WHERE first_name_normalized = :first_name_normalized
        AND last_name_normalized = :last_name_normalized
        LIMIT 1
        """
        ),
        {
            "first_name_normalized": normalized_first,
            "last_name_normalized": normalized_last,
        },
    )
    row = result.fetchone()

    if row:
        return (row[0], row[1])
    return None


def get_student_email_by_name(
    db: Session, first_name: str, last_name: str
) -> Optional[str]:
    """
    Récupère l'email d'un étudiant par nom/prénom.
    Utile pour associer les données d'API externes.
    """
    result = find_student_by_name(db, first_name, last_name)
    if result:
        return result[1]
    return None


def normalize_api_data(data: dict, field_mapping: dict) -> dict:
    """
    Normalise les données reçues d'une API pour le matching.

    Args:
        data: Les données brutes de l'API
        field_mapping: Dict mappant les champs attendus vers les clés de l'API
                      Ex: {"first_name": "studentFirstName", "last_name": "studentName"}

    Returns:
        Dict normalisé avec les champs standardisés
    """
    normalized = {
        "first_name": data.get(field_mapping.get("first_name", "first_name"), ""),
        "last_name": data.get(field_mapping.get("last_name", "last_name"), ""),
    }
    return normalized
