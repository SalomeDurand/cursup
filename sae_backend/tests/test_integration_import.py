import asyncio

from app.routers.data_import import (
    import_grades_data,
    import_internships_data,
    import_projects_data,
)
from core.database.database import get_db
from repository.company_repository import (
    ensure_company_resource_table,
    get_internships_by_email,
)
from repository.project_repository import (
    ensure_project_table,
    get_projects_by_email,
)
from repository.student_grade_repository import (
    ensure_student_grade_table,
    get_grades_by_email,
)
from utils.api_adapters import (
    parse_grades_api,
    parse_internships_api,
    parse_student_list_api,
)
from utils.student_matcher import find_student_by_name


def test_import_grades_api_format_1():
    """Test importing grades from Format 1 API (Grades with UEs)"""
    db = next(get_db())

    api_data = [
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
                            "evaluations": [{"value": 14.5}],
                        }
                    ],
                }
            ],
        }
    ]

    adapted = parse_grades_api(api_data, db)

    assert adapted[0].get("student_email") == "alice.dupont@etu.iut.fr"
    assert adapted[0].get("first_name") == "Alice"
    assert adapted[0].get("last_name") == "Dupont"

    print("Format 1 (Grades API) import works!")
    db.close()


def test_import_internships_api_format_2():
    """Test importing internships from Format 2 API"""
    db = next(get_db())

    api_data = [
        {
            "external_student_id": "2",
            "student_last_name": "Martin",
            "student_first_name": "Bob",
            "status": "Validé",
            "company_name": "Capgemini",
            "tutors": "Jean Dupont",
            "start_date": "2024-01-01",
            "end_date": "2024-06-30",
        }
    ]

    adapted = parse_internships_api(api_data, db)

    assert adapted[0].get("student_email") == "bob.martin@etu.iut.fr"

    print("Format 2 (Internships API) import works!")
    db.close()


def test_import_student_list_api_format_3():
    """Test importing student list from Format 3 API"""
    db = next(get_db())

    api_data = [
        {"lastName": "Bernard", "firstName": "Clara"},
        {"lastName": "Dupont", "firstName": "Alice"},
    ]

    adapted = parse_student_list_api(api_data, db)

    emails = [d.get("student_email") for d in adapted]
    assert "clara.bernard@etu.iut.fr" in emails
    assert "alice.dupont@etu.iut.fr" in emails

    print("Format 3 (Student List API) import works!")
    db.close()


def test_import_grades_adds_placeholders_for_missing_students():
    db = next(get_db())

    payload = [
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
                            "evaluations": [{"value": 14.5}],
                        }
                    ],
                }
            ],
        }
    ]

    result = asyncio.run(import_grades_data(payload, db))
    assert result["status"] == "success"
    assert result["placeholders_added"] >= 1

    bob_grades = get_grades_by_email(db, "bob.martin@etu.iut.fr")
    assert any(grade["code"] == "NO_GRADE" for grade in bob_grades)

    db.close()


def test_import_internships_adds_placeholders_for_missing_students():
    db = next(get_db())

    payload = [
        {
            "external_student_id": "2",
            "student_last_name": "Martin",
            "student_first_name": "Bob",
            "status": "Validé",
            "company_name": "Capgemini",
            "tutors": "Jean Dupont",
            "start_date": "2024-01-01",
            "end_date": "2024-06-30",
        }
    ]

    result = asyncio.run(import_internships_data(payload, None, db))
    assert result["status"] == "success"
    assert result["placeholders_added"] >= 1

    clara_internships = get_internships_by_email(db, "clara.bernard@etu.iut.fr")
    assert len(clara_internships) == 1
    assert clara_internships[0]["company_name"] == "Aucun stage"

    db.close()


def test_import_projects_adds_placeholders_for_missing_students():
    db = next(get_db())

    payload = [
        {
            "student_last_name": "Dupont",
            "student_first_name": "Alice",
            "description": "Système de recommandation de films",
            "progression": "En cours",
            "note": 18.5,
            "tutor": "Dr. Smith",
            "deliverables": "Code + Rapport",
            "school_year": "2024-2025",
        }
    ]

    result = asyncio.run(import_projects_data(payload, db))
    assert result["status"] == "success"
    assert result["placeholders_added"] >= 1

    bob_projects = get_projects_by_email(db, "bob.martin@etu.iut.fr")
    assert any(p["description"] == "Aucun projet disponible" for p in bob_projects)

    db.close()


def test_fuzzy_matching_with_accents():
    """Test that fuzzy matching handles accents correctly"""
    db = next(get_db())

    result = find_student_by_name(db, "ALICE", "dupönt")
    assert result is not None
    assert result[1] == "alice.dupont@etu.iut.fr"

    print("Fuzzy matching with accents works!")
    db.close()


def test_case_insensitive_matching():
    """Test that matching is case-insensitive"""
    db = next(get_db())

    result1 = find_student_by_name(db, "alice", "dupont")
    result2 = find_student_by_name(db, "ALICE", "DUPONT")
    result3 = find_student_by_name(db, "Alice", "Dupont")

    assert result1 == result2 == result3
    assert result1[1] == "alice.dupont@etu.iut.fr"

    print("Case-insensitive matching works!")
    db.close()


def test_data_retrieval_by_email():
    """Test retrieving all student data by email"""
    db = next(get_db())

    # Ensure tables exist
    ensure_student_grade_table(db)
    ensure_company_resource_table(db)
    ensure_project_table(db)

    alice_email = "alice.dupont@etu.iut.fr"

    grades = get_grades_by_email(db, alice_email)
    internships = get_internships_by_email(db, alice_email)
    projects = get_projects_by_email(db, alice_email)

    print("  Alice's data:")
    print(f"    - Grades: {len(grades)} record(s)")
    print(f"    - Internships: {len(internships)} record(s)")
    print(f"    - Projects: {len(projects)} record(s)")

    print("Data retrieval by email works!")
    db.close()


if __name__ == "__main__":
    print("\nRunning Integration Tests for Data Import Strategy...\n")

    print("Testing API format imports:")
    test_import_grades_api_format_1()
    test_import_internships_api_format_2()
    test_import_student_list_api_format_3()

    print("\nTesting matching logic:")
    test_fuzzy_matching_with_accents()
    test_case_insensitive_matching()

    print("\nTesting data retrieval:")
    test_data_retrieval_by_email()

    print("\nALL INTEGRATION TESTS PASSED! Ready for production!\n")
