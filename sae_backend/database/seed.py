import json
from datetime import datetime

from core.database.database import get_db
from passlib.context import CryptContext
from repository.company_repository import (
    ensure_company_resource_table,
    replace_company_records,
)
from repository.project_repository import bulk_insert_projects, ensure_project_table
from repository.student_grade_repository import (
    bulk_insert_grades,
    ensure_student_grade_table,
)
from repository.teacher_repository import (
    bulk_insert_teacher_resources,
    ensure_teacher_table,
)
from sqlalchemy import text
from utils.student_matcher import (
    create_student_profile_index,
    upsert_student_profile,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

STUDENTS = {
    "alice": {
        "first_name": "Alice",
        "last_name": "Dupont",
        "email": "alice.dupont@etu.iut.fr",
    },
    "bob": {
        "first_name": "Bob",
        "last_name": "Martin",
        "email": "bob.martin@etu.iut.fr",
    },
    "clara": {
        "first_name": "Clara",
        "last_name": "Bernard",
        "email": "clara.bernard@etu.iut.fr",
    },
}


def seed_users(db):
    users = [
        ("Student", "Doe", "student@example.com", ["student"]),
        ("Admin", "User", "admin@example.com", ["admin"]),
        ("Teacher", "User", "teacher@example.com", ["teacher"]),
        ("Headteacher", "User", "headteacher@example.com", ["headteacher"]),
        ("Director", "User", "director@example.com", ["director"]),
        ("Secretariat", "User", "secretariat@example.com", ["secretariat"]),
        ("Alumni", "User", "alumni@example.com", ["alumni"]),
        ("Dupont", "Alice", "alice.dupont@etu.iut.fr", ["student"]),
        ("Martin", "Bob", "bob.martin@etu.iut.fr", ["student"]),
        ("Bernard", "Clara", "clara.bernard@etu.iut.fr", ["student"]),
        (
            "Teacher",
            "Headteacher",
            "teacher.headteacher@example.com",
            ["teacher", "headteacher"],
        ),
        (
            "Director",
            "Teacher",
            "director.teacher@example.com",
            ["director", "teacher"],
        ),
        (
            "Headteacher",
            "Director",
            "headteacher.director@example.com",
            ["headteacher", "director"],
        ),
        (
            "Super",
            "Staff",
            "super.staff@example.com",
            ["teacher", "headteacher", "director", "secretariat"],
        ),
    ]

    for last, first, email, roles in users:
        hashed = pwd_context.hash("secret")
        db.execute(
            text(
                """
            INSERT IGNORE INTO User (last_name, first_name, email, password, roles)
            VALUES (:last, :first, :email, :pwd, :roles)
        """
            ),
            {
                "last": last,
                "first": first,
                "email": email,
                "pwd": hashed,
                "roles": json.dumps(roles),
            },
        )
    print("Users seeded")


def seed_grades(db):
    ensure_student_grade_table(db)
    bulk_insert_grades(
        db,
        [
            {
                "student_email": STUDENTS["alice"]["email"],
                "last_name": "Dupont",
                "first_name": "Alice",
                "code": "A6BRS101",
                "label": "Mathématiques",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": None,
                "value": 14.5,
                "year": "2024-2025",
            },
            {
                "student_email": STUDENTS["alice"]["email"],
                "last_name": "Dupont",
                "first_name": "Alice",
                "code": "A6BR1011",
                "label": "DS Maths",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": "A6BRS101",
                "value": 14.5,
                "year": "2024-2025",
            },
            {
                "student_email": STUDENTS["alice"]["email"],
                "last_name": "Dupont",
                "first_name": "Alice",
                "code": "A6BRS102",
                "label": "Algorithmique",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": None,
                "value": 16.0,
                "year": "2024-2025",
            },
            {
                "student_email": STUDENTS["bob"]["email"],
                "last_name": "Martin",
                "first_name": "Bob",
                "code": "A6BRS101",
                "label": "Mathématiques",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": None,
                "value": 8.0,
                "year": "2024-2025",
            },
            {
                "student_email": STUDENTS["bob"]["email"],
                "last_name": "Martin",
                "first_name": "Bob",
                "code": "A6BRS102",
                "label": "Algorithmique",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": None,
                "value": 9.5,
                "year": "2024-2025",
            },
            {
                "student_email": STUDENTS["clara"]["email"],
                "last_name": "Bernard",
                "first_name": "Clara",
                "code": "A6BRS101",
                "label": "Mathématiques",
                "ue_code": "A6BUE01",
                "ue_label": "UE1 - Fondamentaux",
                "parent_code": None,
                "value": 18.0,
                "year": "2024-2025",
            },
        ],
    )
    print("Grades seeded")


def seed_company(db):
    ensure_company_resource_table(db)
    replace_company_records(
        db,
        [
            {
                "student_email": STUDENTS["alice"]["email"],
                "external_student_id": "1",
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "status": "Validé",
                "company_name": "Capgemini",
                "tutors": "Mme Dupont",
                "start_date": "2024-01-15",
                "end_date": "2024-06-30",
                "education_level_id": None,
                "raw_payload_json": "{}",
                "fetched_at": datetime.utcnow(),
            },
            {
                "student_email": STUDENTS["bob"]["email"],
                "external_student_id": "2",
                "student_last_name": "Martin",
                "student_first_name": "Bob",
                "status": "En cours",
                "company_name": "Thales",
                "tutors": "M. Martin",
                "start_date": "2024-09-01",
                "end_date": "2025-02-28",
                "education_level_id": None,
                "raw_payload_json": "{}",
                "fetched_at": datetime.utcnow(),
            },
        ],
    )
    print("Company data seeded")


def seed_projects(db):
    ensure_project_table(db)
    bulk_insert_projects(
        db,
        [
            {
                "student_email": STUDENTS["alice"]["email"],
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "description": "Application web de gestion de stock",
                "progression": "80%",
                "note": 15.5,
                "tutor": "M. Leclerc",
                "deliverables": "Rapport, Code source",
                "school_year": "2024-2025",
            },
            {
                "student_email": STUDENTS["bob"]["email"],
                "student_last_name": "Martin",
                "student_first_name": "Bob",
                "description": "API REST avec FastAPI",
                "progression": "60%",
                "note": 12.0,
                "tutor": "Mme Rousseau",
                "deliverables": "Code source, Documentation",
                "school_year": "2024-2025",
            },
        ],
    )
    print("Projects seeded")


def seed_teachers(db):
    ensure_teacher_table(db)
    bulk_insert_teacher_resources(
        db,
        [
            {
                "student_email": STUDENTS["alice"]["email"],
                "firstname_teacher": "Jean",
                "name_teacher": "Leclerc",
                "mail_teacher": "j.leclerc@iut.fr",
                "name_module": "Mathématiques",
                "type": "CM",
                "name_skill": "Algorithmique",
                "code_skill": "A6BRS101",
                "name_groupe": "G1",
                "name_student": "Dupont",
                "surname_student": "Alice",
                "mail_student": STUDENTS["alice"]["email"],
                "school_year": "2024-2025",
            },
            {
                "student_email": STUDENTS["bob"]["email"],
                "firstname_teacher": "Sophie",
                "name_teacher": "Rousseau",
                "mail_teacher": "s.rousseau@iut.fr",
                "name_module": "Algorithmique",
                "type": "TD",
                "name_skill": "Programmation",
                "code_skill": "A6BRS102",
                "name_groupe": "G2",
                "name_student": "Martin",
                "surname_student": "Bob",
                "mail_student": STUDENTS["bob"]["email"],
                "school_year": "2024-2025",
            },
        ],
    )
    print("Teachers seeded")


def seed_student_profiles(db):
    """Crée les profils centralisés des étudiants pour le matching."""
    create_student_profile_index(db)

    for student_key, student_data in STUDENTS.items():
        upsert_student_profile(
            db,
            email=student_data["email"],
            first_name=student_data["first_name"],
            last_name=student_data["last_name"],
        )
    print("StudentProfiles seeded")


def run_seed():
    db = next(get_db())
    try:
        seed_student_profiles(db)

        seed_grades(db)
        seed_company(db)
        seed_projects(db)
        seed_users(db)
        seed_teachers(db)
        db.commit()
        print("Seed terminé avec succès")
    except Exception as e:
        db.rollback()
        print(f"Erreur seed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
