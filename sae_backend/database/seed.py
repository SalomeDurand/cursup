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
from utils.api_adapters import (
    parse_grades_api,
    parse_internships_api,
)
from utils.student_matcher import (
    create_student_profile_index,
    upsert_student_profile,
)
from .seed_fetchers import fetch_students, fetch_teachers, print_api_config

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

STUDENTS_LIST_API_DATA = [
    {
        "firstName": "Alice",
        "lastName": "Dupont",
        "email": "alice.dupont@etu.iut.fr",
    },
    {
        "firstName": "Bob",
        "lastName": "Martin",
        "email": "bob.martin@etu.iut.fr",
    },
    {
        "firstName": "Clara",
        "lastName": "Bernard",
        "email": "clara.bernard@etu.iut.fr",
    },
]

GRADES_API_DATA = [
    {
        "studentName": "Dupont",
        "studentFirstName": "Alice",
        "ues": [
            {
                "ueCode": "A6BUE01",
                "ueLabel": "UE1 - Fondamentaux",
                "subjects": [
                    {
                        "code": "A6BRS101",
                        "label": "Mathématiques",
                        "value": 14.5,
                        "evaluations": [
                            {
                                "code": "A6BR1011",
                                "label": "DS Maths",
                                "value": 14.5,
                            }
                        ],
                    },
                    {
                        "code": "A6BRS102",
                        "label": "Algorithmique",
                        "value": 16.0,
                        "evaluations": [],
                    },
                ],
            }
        ],
        "school_year": "2024-2025",
    },
    {
        "studentName": "Martin",
        "studentFirstName": "Bob",
        "ues": [
            {
                "ueCode": "A6BUE01",
                "ueLabel": "UE1 - Fondamentaux",
                "subjects": [
                    {
                        "code": "A6BRS101",
                        "label": "Mathématiques",
                        "value": 8.0,
                        "evaluations": [],
                    },
                    {
                        "code": "A6BRS102",
                        "label": "Algorithmique",
                        "value": 9.5,
                        "evaluations": [],
                    },
                ],
            }
        ],
        "school_year": "2024-2025",
    },
    {
        "studentName": "Bernard",
        "studentFirstName": "Clara",
        "ues": [
            {
                "ueCode": "A6BUE01",
                "ueLabel": "UE1 - Fondamentaux",
                "subjects": [
                    {
                        "code": "A6BRS101",
                        "label": "Mathématiques",
                        "value": 18.0,
                        "evaluations": [],
                    }
                ],
            }
        ],
        "school_year": "2024-2025",
    },
]

INTERNSHIPS_API_DATA = [
    {
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "external_student_id": "1",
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
        "student_last_name": "Martin",
        "student_first_name": "Bob",
        "external_student_id": "2",
        "status": "En cours",
        "company_name": "Thales",
        "tutors": "M. Martin",
        "start_date": "2024-09-01",
        "end_date": "2025-02-28",
        "education_level_id": None,
        "raw_payload_json": "{}",
        "fetched_at": datetime.utcnow(),
    },
]

PROJECTS_DATA = [
    {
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
        "student_last_name": "Martin",
        "student_first_name": "Bob",
        "description": "API REST avec FastAPI",
        "progression": "60%",
        "note": 12.0,
        "tutor": "Mme Rousseau",
        "deliverables": "Code source, Documentation",
        "school_year": "2024-2025",
    },
]

TEACHERS_DATA = [
    {
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "firstname_teacher": "Jean",
        "name_teacher": "Leclerc",
        "mail_teacher": "j.leclerc@iut.fr",
        "name_module": "Mathématiques",
        "type": "CM",
        "name_skill": "Algorithmique",
        "code_skill": "A6BRS101",
        "name_groupe": "G1",
        "school_year": "2024-2025",
    },
    {
        "student_last_name": "Martin",
        "student_first_name": "Bob",
        "firstname_teacher": "Sophie",
        "name_teacher": "Rousseau",
        "mail_teacher": "s.rousseau@iut.fr",
        "name_module": "Algorithmique",
        "type": "TD",
        "name_skill": "Programmation",
        "code_skill": "A6BRS102",
        "name_groupe": "G2",
        "school_year": "2024-2025",
    },
]


def seed_users(db, students_data):
    """Crée les utilisateurs de base + étudiants."""
    users = [
        ("Student", "Doe", "student@example.com", ["student"]),
        ("Admin", "User", "admin@example.com", ["admin"]),
        ("Teacher", "User", "teacher@example.com", ["teacher"]),
        ("Headteacher", "User", "headteacher@example.com", ["headteacher"]),
        ("Director", "User", "director@example.com", ["director"]),
        ("Secretariat", "User", "secretariat@example.com", ["secretariat"]),
        ("Alumni", "User", "alumni@example.com", ["alumni"]),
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
            text("""
            INSERT IGNORE INTO User (last_name, first_name, email, password, roles)
            VALUES (:last, :first, :email, :pwd, :roles)
        """),
            {
                "last": last,
                "first": first,
                "email": email,
                "pwd": hashed,
                "roles": json.dumps(roles),
            },
        )

    for student in students_data:
        hashed = pwd_context.hash("secret")
        db.execute(
            text("""
            INSERT IGNORE INTO User (last_name, first_name, email, password, roles)
            VALUES (:last, :first, :email, :pwd, :roles)
        """),
            {
                "last": student["lastName"],
                "first": student["firstName"],
                "email": student["email"],
                "pwd": hashed,
                "roles": json.dumps(["student"]),
            },
        )
    print(f"Users seeded ({len(users) + len(students_data)} users)")


def seed_students_from_api(db, students_data):
    """
    Crée les profils d'étudiants à partir de la source API/Mock.
    C'est la source de vérité unique pour les étudiants.
    Les adaptateurs API utilisent ces profils pour matcher les données.
    """
    create_student_profile_index(db)

    for student_data in students_data:
        upsert_student_profile(
            db,
            email=student_data["email"],
            first_name=student_data["firstName"],
            last_name=student_data["lastName"],
        )
    print(f"StudentProfiles seeded ({len(students_data)} students)")


def seed_grades(db):
    """
    Importe les grades en utilisant l'adaptateur API.
    Les données proviennent du format API simulé qui est passé à parse_grades_api.
    """
    ensure_student_grade_table(db)

    adapted_data = parse_grades_api(GRADES_API_DATA, db)

    flattened_grades = []
    for student_record in adapted_data:
        if not student_record.get("student_email"):
            print(f"⚠️  Étudiant non matché: {student_record}")
            continue

        raw_data = student_record["raw_data"]
        student_email = student_record["student_email"]
        first_name = student_record["first_name"]
        last_name = student_record["last_name"]
        year = raw_data.get("school_year", "2024-2025")

        for ue in raw_data.get("ues", []):
            for subject in ue.get("subjects", []):
                flattened_grades.append(
                    {
                        "student_email": student_email,
                        "last_name": last_name,
                        "first_name": first_name,
                        "code": subject["code"],
                        "label": subject["label"],
                        "ue_code": ue["ueCode"],
                        "ue_label": ue["ueLabel"],
                        "parent_code": None,
                        "value": subject.get("value"),
                        "year": year,
                    }
                )

                for evaluation in subject.get("evaluations", []):
                    flattened_grades.append(
                        {
                            "student_email": student_email,
                            "last_name": last_name,
                            "first_name": first_name,
                            "code": evaluation["code"],
                            "label": evaluation["label"],
                            "ue_code": ue["ueCode"],
                            "ue_label": ue["ueLabel"],
                            "parent_code": subject["code"],
                            "value": evaluation.get("value"),
                            "year": year,
                        }
                    )

    bulk_insert_grades(db, flattened_grades)
    print(f"Grades seeded from API ({len(flattened_grades)} records)")


def seed_internships(db):
    """
    Importe les stages en utilisant l'adaptateur API parse_internships_api.
    Les profils étudiants doivent être créés avant cette étape.
    """
    ensure_company_resource_table(db)

    adapted_data = parse_internships_api(INTERNSHIPS_API_DATA, db)

    matched = sum(1 for d in adapted_data if d.get("student_email"))
    unmatched = len(adapted_data) - matched

    if unmatched > 0:
        print(f"{unmatched}/{len(adapted_data)} stages non assignés à des étudiants")

    valid_data = [d for d in adapted_data if d.get("student_email")]
    if valid_data:
        replace_company_records(db, valid_data)
        print(f"Internships seeded from API ({len(valid_data)} records)")
    else:
        print("Aucun stage n'a pu être matchés")


def seed_projects(db, students_data):
    """
    Importe les projets étudiants.
    Utilise les noms normalisés pour matcher aux étudiants.
    """
    ensure_project_table(db)

    projects_with_email = []
    for project in PROJECTS_DATA:
        student_last = project["student_last_name"]
        student_first = project["student_first_name"]

        student_email = None
        for student_data in students_data:
            if (
                student_data["firstName"].lower() == student_first.lower()
                and student_data["lastName"].lower() == student_last.lower()
            ):
                student_email = student_data["email"]
                break

        if student_email:
            projects_with_email.append(
                {
                    **project,
                    "student_email": student_email,
                }
            )
        else:
            print(f"⚠️  Projet: Étudiant {student_first} {student_last} non trouvé")

    if projects_with_email:
        bulk_insert_projects(db, projects_with_email)
        print(f"Projects seeded ({len(projects_with_email)} records)")


def seed_teachers(db, students_data):
    """
    Importe les ressources pédagogiques (enseignants, modules, skills).
    Utilise les noms normalisés pour matcher aux étudiants.
    """
    ensure_teacher_table(db)

    teachers_with_email = []
    for teacher_record in TEACHERS_DATA:
        student_last = teacher_record["student_last_name"]
        student_first = teacher_record["student_first_name"]

        student_email = None
        for student_data in students_data:
            if (
                student_data["firstName"].lower() == student_first.lower()
                and student_data["lastName"].lower() == student_last.lower()
            ):
                student_email = student_data["email"]
                break

        if student_email:
            teachers_with_email.append(
                {
                    **teacher_record,
                    "student_email": student_email,
                    "name_student": student_last,
                    "surname_student": student_first,
                    "mail_student": student_email,
                }
            )
        else:
            print(f"Teacher: Étudiant {student_first} {student_last} non trouvé")

    if teachers_with_email:
        bulk_insert_teacher_resources(db, teachers_with_email)
        print(f"Teachers seeded ({len(teachers_with_email)} records)")


def run_seed():
    """
    Exécute la seed complète en 3 phases :
    1. Récupère les données depuis les APIs (ou mock)
    2. Crée les utilisateurs de base + profils étudiants
    3. Importe les données relationnelles
    """
    print_api_config()
    
    db = next(get_db())
    try:
        print("=== Seed en cours ===\n")

        # Phase 1 : Récupère les données depuis les sources
        print("Phase 1 : Récupération des données sources...")
        students_data = fetch_students(STUDENTS_LIST_API_DATA)
        teachers_data = fetch_teachers(TEACHERS_DATA)
        print("Données sources récupérées\n")

        # Phase 2 : Fondations (Users + StudentProfiles)
        print("Phase 2 : Création des utilisateurs et profils étudiants...")
        seed_users(db, students_data)
        seed_students_from_api(db, students_data)
        print()

        # Phase 3 : Données relationnelles
        print("Phase 3 : Import des données relationnelles...")
        seed_grades(db)
        seed_internships(db)
        seed_projects(db, students_data)
        seed_teachers(db, students_data)
        print()

        db.commit()
        print("Seed terminée avec succès!\n")

    except Exception as e:
        db.rollback()
        print(f"\nErreur seed: {e}\n")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
