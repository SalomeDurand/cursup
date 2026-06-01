from sqlalchemy import text
from sqlalchemy.orm import Session


def get_alumni_profile_by_user_id(db: Session, user_id: int):
    result = db.execute(
        text("SELECT id FROM AlumniProfile WHERE user_id = :user_id"),
        {"user_id": user_id},
    ).fetchone()
    if result:
        return result.id
    return None


def create_alumni_profile(db: Session, user_id: int):
    db.execute(
        text("INSERT INTO AlumniProfile (user_id) VALUES (:user_id)"),
        {"user_id": user_id},
    )
    db.commit()
    return get_alumni_profile_by_user_id(db, user_id)


def get_or_create_alumni_profile(db: Session, user_id: int):
    profile_id = get_alumni_profile_by_user_id(db, user_id)
    if profile_id:
        return profile_id
    return create_alumni_profile(db, user_id)
