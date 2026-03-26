from core.security import create_access_token as _create_access_token
from core.security import verify_password
from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session


def login(identifier: str, password: str, db: Session) -> dict:
    # Cherche d'abord dans Student
    user = db.execute(
        text("SELECT * FROM Student WHERE email = :id OR student_number = :id"),
        {"id": identifier},
    ).fetchone()

    is_student = user is not None

    # Sinon dans User (Teacher)
    if not user:
        user = db.execute(
            text("SELECT * FROM User WHERE email = :id"), {"id": identifier}
        ).fetchone()

    if not user:
        raise HTTPException(
            status_code=401, detail="Identifiant ou mot de passe incorrect"
        )

    # Compte créé via GitLab — pas de mot de passe
    if not user.password:
        raise HTTPException(
            status_code=400, detail="Ce compte utilise la connexion GitLab"
        )

    if not verify_password(password, user.password):
        raise HTTPException(
            status_code=401, detail="Identifiant ou mot de passe incorrect"
        )

    roles = (
        user.roles.split(",")
        if user.roles
        else (["student"] if is_student else ["teacher"])
    )

    token = _create_access_token(data={"sub": str(user.id), "roles": roles})

    return {
        "token": token,
        "user": {
            "id": user.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "roles": roles,
        },
    }
