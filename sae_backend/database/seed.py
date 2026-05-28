# Seed data expanded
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

from .seed_fetchers import print_api_config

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
                        "evaluations": [
                            {
                                "code": "A6BR1021",
                                "label": "TP Algo",
                                "value": 16.0,
                            }
                        ],
                    },
                ],
            },
            {
                "ueCode": "A6BUE02",
                "ueLabel": "UE2 - Développement",
                "subjects": [
                    {
                        "code": "A6BRS201",
                        "label": "Programmation Web",
                        "value": 15.0,
                        "evaluations": [
                            {
                                "code": "A6BR2011",
                                "label": "Projet Web",
                                "value": 15.0,
                            }
                        ],
                    },
                ],
            },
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
                        "evaluations": [
                            {
                                "code": "A6BR1011",
                                "label": "DS Maths",
                                "value": 8.0,
                            }
                        ],
                    },
                    {
                        "code": "A6BRS102",
                        "label": "Algorithmique",
                        "value": 9.5,
                        "evaluations": [
                            {
                                "code": "A6BR1021",
                                "label": "TP Algo",
                                "value": 9.5,
                            }
                        ],
                    },
                ],
            },
            {
                "ueCode": "A6BUE02",
                "ueLabel": "UE2 - Développement",
                "subjects": [
                    {
                        "code": "A6BRS201",
                        "label": "Programmation Web",
                        "value": 10.5,
                        "evaluations": [
                            {
                                "code": "A6BR2011",
                                "label": "Projet Web",
                                "value": 10.5,
                            }
                        ],
                    },
                ],
            },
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
                        "evaluations": [
                            {
                                "code": "A6BR1011",
                                "label": "DS Maths",
                                "value": 18.0,
                            }
                        ],
                    },
                    {
                        "code": "A6BRS102",
                        "label": "Algorithmique",
                        "value": 17.5,
                        "evaluations": [
                            {
                                "code": "A6BR1021",
                                "label": "TP Algo",
                                "value": 17.5,
                            }
                        ],
                    },
                ],
            },
            {
                "ueCode": "A6BUE02",
                "ueLabel": "UE2 - Développement",
                "subjects": [
                    {
                        "code": "A6BRS201",
                        "label": "Programmation Web",
                        "value": 19.0,
                        "evaluations": [
                            {
                                "code": "A6BR2011",
                                "label": "Projet Web",
                                "value": 19.0,
                            }
                        ],
                    },
                ],
            },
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
    {
        "student_last_name": "Bernard",
        "student_first_name": "Clara",
        "external_student_id": "3",
        "status": "Validé",
        "company_name": "Airbus",
        "tutors": "M. Moreau",
        "start_date": "2024-02-01",
        "end_date": "2024-07-31",
        "education_level_id": None,
        "raw_payload_json": "{}",
        "fetched_at": datetime.utcnow(),
    },
    {
        "student_last_name": "User",
        "student_first_name": "Alumni",
        "external_student_id": "4",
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
        "student_last_name": "Dupont",
        "student_first_name": "Marie",
        "external_student_id": "5",
        "status": "En cours",
        "company_name": "Sopra Steria",
        "tutors": "Mme Leroy",
        "start_date": "Septembre 2023",
        "end_date": "Août 2024",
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
    {
        "student_last_name": "Bernard",
        "student_first_name": "Clara",
        "description": "Dashboard de visualisation de données avec React",
        "progression": "95%",
        "note": 18.0,
        "tutor": "M. Moreau",
        "deliverables": "Rapport, Code source, Présentation",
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
    {
        "student_last_name": "Bernard",
        "student_first_name": "Clara",
        "firstname_teacher": "Thomas",
        "name_teacher": "Moreau",
        "mail_teacher": "t.moreau@iut.fr",
        "name_module": "Programmation Web",
        "type": "TP",
        "name_skill": "Développement Frontend",
        "code_skill": "A6BRS201",
        "name_groupe": "G1",
        "school_year": "2024-2025",
    },
    {
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "firstname_teacher": "Thomas",
        "name_teacher": "Moreau",
        "mail_teacher": "t.moreau@iut.fr",
        "name_module": "Programmation Web",
        "type": "TP",
        "name_skill": "Développement Frontend",
        "code_skill": "A6BRS201",
        "name_groupe": "G1",
        "school_year": "2024-2025",
    },
    {
        "student_last_name": "Martin",
        "student_first_name": "Bob",
        "firstname_teacher": "Jean",
        "name_teacher": "Leclerc",
        "mail_teacher": "j.leclerc@iut.fr",
        "name_module": "Mathématiques",
        "type": "CM",
        "name_skill": "Algorithmique",
        "code_skill": "A6BRS101",
        "name_groupe": "G2",
        "school_year": "2024-2025",
    },
]


def seed_users(db, students_data, teachers_data):
    """Crée les utilisateurs de base + étudiants."""
    users = [
        ("Student", "Doe", "student@example.com", ["student"]),
        ("Admin", "User", "admin@example.com", ["admin"]),
        ("Teacher", "User", "teacher@example.com", ["teacher"]),
        ("Headteacher", "User", "headteacher@example.com", ["headteacher"]),
        ("Director", "User", "director@example.com", ["director"]),
        ("Secretariat", "User", "secretariat@example.com", ["secretariat"]),
        ("Alumni", "User", "alumni@example.com", ["alumni"]),
        ("Alumni", "Dupont", "marie.dupont@alumni.iut.fr", ["alumni"]),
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

    seen_mails = set()
    for teacher in teachers_data:
        mail = teacher.get("mail_teacher")
        if not mail or mail in seen_mails:
            continue
        seen_mails.add(mail)
        hashed = pwd_context.hash("secret")
        db.execute(
            text("""
            INSERT IGNORE INTO User (last_name, first_name, email, password, roles)
            VALUES (:last, :first, :email, :pwd, :roles)
        """),
            {
                "last": teacher.get("name_teacher", ""),
                "first": teacher.get("firstname_teacher", ""),
                "email": mail,
                "pwd": hashed,
                "roles": json.dumps(["teacher"]),
            },
        )

    total = len(users) + len(students_data) + len(seen_mails)
    print("\n=== Comptes créés ===")

    print("\nÉtudiants :")
    for student in students_data:
        print(f" - {student['email']} / secret")

    print("\nEnseignants :")
    for teacher in teachers_data:
        mail = teacher.get("mail_teacher")
        if mail:
            print(f" - {mail} / secret")

    print("\nComptes système :")
    for _, _, email, roles in users:
        print(f" - {email} ({', '.join(roles)}) / secret")

    print(f"\nUsers seeded ({total} users)")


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

    alumni_profiles = [
        {
            "email": "alumni@example.com",
            "first_name": "Alumni",
            "last_name": "User",
        },
        {
            "email": "marie.dupont@alumni.iut.fr",
            "first_name": "Marie",
            "last_name": "Dupont",
        },
    ]

    for profile in alumni_profiles:
        upsert_student_profile(
            db,
            email=profile["email"],
            first_name=profile["first_name"],
            last_name=profile["last_name"],
        )

    print(
        f"StudentProfiles seeded ({len(students_data)} students + "
        f"{len(alumni_profiles)} alumni profiles)"
    )


def seed_teacher_profiles_from_users(db, teachers_data):
    """
    Crée les profils d'enseignants à partir des données teachers.
    Lie chaque teacher au User correspondant.
    """
    seen_mails = set()
    teacher_count = 0

    for teacher in teachers_data:
        mail = teacher.get("mail_teacher")
        if not mail or mail in seen_mails:
            continue
        seen_mails.add(mail)

        firstname = teacher.get("firstname_teacher", "")
        lastname = teacher.get("name_teacher", "")

        user_result = db.execute(
            text("SELECT id FROM User WHERE email = :email"), {"email": mail}
        ).fetchone()

        if user_result:
            user_id = user_result[0]
            db.execute(
                text("""
                    INSERT IGNORE INTO TeacherProfile (user_id, firstname,
                    lastname, email)
                    VALUES (:user_id, :firstname, :lastname, :email)
                """),
                {
                    "user_id": user_id,
                    "firstname": firstname,
                    "lastname": lastname,
                    "email": mail,
                },
            )
            teacher_count += 1

    print(f"TeacherProfiles seeded ({teacher_count} teachers)")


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


def seed_teachers(db, teachers_data):
    ensure_teacher_table(db)
    if not teachers_data:
        print("Aucune ressource d'enseignement à insérer")
        return
    db.execute(text("TRUNCATE TABLE Teacher"))
    db.commit()
    bulk_insert_teacher_resources(db, teachers_data)
    print(f"Teachers seeded ({len(teachers_data)} records)")


def seed_education(db):
    users_education = [
        {
            "email": "alumni@example.com",
            "education": [
                {
                    "etablissement": "Lycée Victor Hugo",
                    "type": "lycee",
                    "adresse": "12 rue de la République, Paris",
                    "diplome": "Baccalauréat",
                    "option_label": "Sciences de l'Ingénieur",
                    "mention": "",
                    "annee": 2020,
                },
                {
                    "etablissement": "IUT de Lyon",
                    "type": "superieur",
                    "adresse": None,
                    "diplome": "BUT Informatique",
                    "option_label": "Réalisation d'applications",
                    "mention": "Très bien",
                    "annee": 2023,
                },
            ],
        },
        {
            "email": "marie.dupont@alumni.iut.fr",
            "education": [
                {
                    "etablissement": "Lycée Ampère",
                    "type": "lycee",
                    "adresse": "Lyon",
                    "diplome": "Baccalauréat",
                    "option_label": None,
                    "mention": "Bien",
                    "annee": 2021,
                },
                {
                    "etablissement": "IUT de Lyon",
                    "type": "superieur",
                    "adresse": None,
                    "diplome": "BUT Informatique",
                    "option_label": "Déploiement d'applications",
                    "mention": "Très bien",
                    "annee": 2024,
                },
            ],
        },
        {
            "email": "alice.dupont@etu.iut.fr",
            "education": [
                {
                    "etablissement": "Lycée Jean Moulin",
                    "type": "lycee",
                    "adresse": "Lyon",
                    "diplome": "Baccalauréat",
                    "option_label": None,
                    "mention": "Bien",
                    "annee": 2022,
                },
                {
                    "etablissement": "IUT de Lyon",
                    "type": "superieur",
                    "adresse": None,
                    "diplome": "BUT Informatique (en cours)",
                    "option_label": "Réalisation d'applications",
                    "mention": None,
                    "annee": 2025,
                },
            ],
        },
    ]

    edu_count = 0
    for entry in users_education:
        user_result = db.execute(
            text("SELECT id FROM User WHERE email = :email"),
            {"email": entry["email"]},
        ).fetchone()
        if not user_result:
            continue

        user_id = user_result[0]
        for edu in entry["education"]:
            db.execute(
                text("""
                    INSERT IGNORE INTO Education
                        (user_id, etablissement, type, adresse,
                         diplome, option_label, mention, annee)
                    VALUES
                        (:user_id, :etablissement, :type, :adresse,
                         :diplome, :option_label, :mention, :annee)
                """),
                {"user_id": user_id, **edu},
            )
            edu_count += 1

    print(f"Education seeded ({edu_count} records)")


def seed_alumni_experiences(db):
    """
    Crée des expériences professionnelles pour les alumni de démo
    et les lie à leur utilisateur via AlumniProfile.
    """
    alumni_users = [
        {
            "email": "alumni@example.com",
            "experiences": [
                {
                    "company_name": "Capgemini",
                    "job_title": "Développeur Backend",
                    "start_date": "2024-09-01",
                    "end_date": None,
                    "description": "Développement d'APIs REST avec FastAPI et Python",
                    "skills_details": "Python, FastAPI, SQL, Docker",
                    "improvement": "Améliorer mes compétences en architecture"
                    + "microservices",
                },
            ],
        },
        {
            "email": "marie.dupont@alumni.iut.fr",
            "experiences": [
                {
                    "company_name": "Thales",
                    "job_title": "Stagiaire Développeur",
                    "start_date": "2024-01-15",
                    "end_date": "2024-06-30",
                    "description": "Stage de fin d'études"
                    + "sur un projet de cybersécurité",
                    "skills_details": "Python, Java, Linux",
                    "improvement": "Approfondir les connaissances en sécurité réseau",
                },
                {
                    "company_name": "Orange",
                    "job_title": "Développeuse Full Stack",
                    "start_date": "2024-09-01",
                    "end_date": None,
                    "description": "Développement et maintenance d'une "
                    + "application interne de gestion RH",
                    "skills_details": "React, Node.js, PostgreSQL, Docker",
                    "improvement": "Monter en compétences sur le DevOps et le CI/CD",
                },
            ],
        },
    ]

    exp_count = 0
    for alumni in alumni_users:
        user_result = db.execute(
            text("SELECT id FROM User WHERE email = :email"),
            {"email": alumni["email"]},
        ).fetchone()

        if not user_result:
            print(f"⚠️  Alumni non trouvé : {alumni['email']}")
            continue

        user_id = user_result[0]

        db.execute(
            text("""
                INSERT IGNORE INTO AlumniProfile (user_id)
                VALUES (:user_id)
            """),
            {"user_id": user_id},
        )

        alumni_profile_result = db.execute(
            text("SELECT id FROM AlumniProfile WHERE user_id = :user_id"),
            {"user_id": user_id},
        ).fetchone()

        if not alumni_profile_result:
            continue

        alumni_profile_id = alumni_profile_result[0]

        for exp in alumni["experiences"]:
            db.execute(
                text("""
                    INSERT IGNORE INTO ProfessionalExperience
                        (alumni_profile_id, company_name, job_title,
                         start_date, end_date, description,
                         skills_details, improvement)
                    VALUES
                        (:alumni_profile_id, :company_name, :job_title,
                         :start_date, :end_date, :description,
                         :skills_details, :improvement)
                """),
                {
                    "alumni_profile_id": alumni_profile_id,
                    "company_name": exp["company_name"],
                    "job_title": exp["job_title"],
                    "start_date": exp["start_date"],
                    "end_date": exp["end_date"],
                    "description": exp["description"],
                    "skills_details": exp["skills_details"],
                    "improvement": exp["improvement"],
                },
            )
            exp_count += 1

    print(f"Alumni experiences seeded ({exp_count} records)")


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

        print("Phase 1 : Récupération des données sources...")
        print("Données sources récupérées\n")

        print("Phase 2 : Création des utilisateurs et profils étudiants...")
        seed_users(db, STUDENTS_LIST_API_DATA, TEACHERS_DATA)
        seed_students_from_api(db, STUDENTS_LIST_API_DATA)
        seed_teacher_profiles_from_users(db, TEACHERS_DATA)
        print()

        print("Phase 3 : Import des données relationnelles...")
        seed_grades(db)
        seed_internships(db)
        seed_education(db)
        seed_projects(db, STUDENTS_LIST_API_DATA)
        seed_teachers(db, TEACHERS_DATA)
        seed_alumni_experiences(db)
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
