import json
import os

import pytest
import requests
from urllib3.exceptions import InsecureRequestWarning

requests.packages.urllib3.disable_warnings(InsecureRequestWarning)

BASE_URL = "https://localhost:8000"
VERIFY_SSL = False

pytestmark = pytest.mark.skipif(
    os.getenv("CI") == "true", reason="E2E tests require a running server"
)


def test_import_grades():
    """POST /api/data-import/grades/import"""
    print("\n" + "=" * 70)
    print("TEST 1: Import Grades (Format 1)")
    print("=" * 70)

    grades_api_data = [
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
                            "evaluations": [{"value": 15.5}],
                        }
                    ],
                }
            ],
        }
    ]

    response = requests.post(
        f"{BASE_URL}/api/data-import/grades/import",
        json=grades_api_data,
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200


def test_import_internships():
    """POST /api/data-import/internships/import"""
    print("\n" + "=" * 70)
    print("TEST 2: Import Internships (Format 2)")
    print("=" * 70)

    internships_data = [
        {
            "external_student_id": "101",
            "student_last_name": "Martin",
            "student_first_name": "Bob",
            "status": "Validé",
            "company_name": "Google",
            "tutors": "Alice Martin",
            "start_date": "2024-01-15",
            "end_date": "2024-06-15",
        }
    ]

    response = requests.post(
        f"{BASE_URL}/api/data-import/internships/import",
        json=internships_data,
        params={"education_level_id": "L3"},
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200


def test_import_student_list():
    """POST /api/data-import/students/import"""
    print("\n" + "=" * 70)
    print("TEST 3: Import Student List (Format 3)")
    print("=" * 70)

    student_list_data = [
        {"lastName": "Bernard", "firstName": "Clara"},
        {"lastName": "Dupont", "firstName": "Alice"},
        {"lastName": "Unknown", "firstName": "NoMatch"},
    ]

    response = requests.post(
        f"{BASE_URL}/api/data-import/students/import",
        json=student_list_data,
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Response: {json.dumps(result, indent=2)}")

    matched_count = len(result.get("matched", []))
    unmatched_count = len(result.get("unmatched", []))
    print(f"\nSummary: {matched_count} matched, {unmatched_count} unmatched")

    return response.status_code == 200


def test_import_projects():
    """POST /api/data-import/projects/import"""
    print("\n" + "=" * 70)
    print("TEST 4: Import Projects")
    print("=" * 70)

    projects_data = [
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

    response = requests.post(
        f"{BASE_URL}/api/data-import/projects/import",
        json=projects_data,
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200


def test_get_student_data():
    """GET /api/student/me/all-data"""
    print("\n" + "=" * 70)
    print("TEST 5: Retrieve Student Data (All)")
    print("=" * 70)

    response = requests.get(
        f"{BASE_URL}/api/student/me/all-data",
        params={"student_email": "alice.dupont@etu.iut.fr"},
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Student Email: {result.get('student_email')}")
    print("Data Summary:")
    summary = result.get("summary", {})
    for key, value in summary.items():
        print(f"  - {key}: {value}")

    return response.status_code == 200


def test_get_specific_data():
    """GET /api/student/me/{grades,internships,projects}"""
    print("\n" + "=" * 70)
    print("TEST 6: Retrieve Specific Data Types")
    print("=" * 70)

    alice_email = "alice.dupont@etu.iut.fr"

    response_grades = requests.get(
        f"{BASE_URL}/api/student/me/grades",
        params={"student_email": alice_email},
        verify=VERIFY_SSL,
    )
    grades_count = len(response_grades.json().get("grades", []))
    print(f"  - Grades: {grades_count} records")

    response_internships = requests.get(
        f"{BASE_URL}/api/student/me/internships",
        params={"student_email": alice_email},
        verify=VERIFY_SSL,
    )
    internships_count = len(response_internships.json().get("internships", []))
    print(f"  - Internships: {internships_count} records")

    response_projects = requests.get(
        f"{BASE_URL}/api/student/me/projects",
        params={"student_email": alice_email},
        verify=VERIFY_SSL,
    )
    projects_count = len(response_projects.json().get("projects", []))
    print(f"  - Projects: {projects_count} records")

    return (
        response_grades.status_code == 200
        and response_internships.status_code == 200
        and response_projects.status_code == 200
    )


def test_admin_endpoints():
    """GET /api/student/email/{email}/{grades,internships,projects}"""
    print("\n" + "=" * 70)
    print("TEST 7: Admin Endpoints (Query Any Student)")
    print("=" * 70)

    bob_email = "bob.martin@etu.iut.fr"

    response = requests.get(
        f"{BASE_URL}/api/student/email/{bob_email}/grades",
        verify=VERIFY_SSL,
    )

    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Student: {result.get('student_email')}")
    print(f"Grades Count: {result.get('count')}")

    return response.status_code == 200


if __name__ == "__main__":
    print("\n" + "" * 35)
    print("API ENDPOINT TEST RECIPE")
    print("Testing Student Matching Strategy Implementation")
    print("" * 35)

    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code != 200:
            print("API is not responding correctly")
            exit(1)
    except requests.ConnectionError:
        print(f"Cannot connect to API at {BASE_URL}")
        print("   Make sure backend is running: docker-compose up backend")
        exit(1)

    results = []

    results.append(("Import Grades (Format 1)", test_import_grades()))
    results.append(("Import Internships (Format 2)", test_import_internships()))
    results.append(("Import Student List (Format 3)", test_import_student_list()))
    results.append(("Import Projects", test_import_projects()))
    results.append(("Get All Student Data", test_get_student_data()))
    results.append(("Get Specific Data Types", test_get_specific_data()))
    results.append(("Admin Endpoints", test_admin_endpoints()))

    print("\n" + "=" * 70)
    print("TEST SUMMARY")
    print("=" * 70)

    passed = sum(1 for _, result in results if result)
    total = len(results)

    for test_name, result in results:
        status = "PASS" if result else "FAIL"
        print(f"{status}: {test_name}")

    print(f"\nTotal: {passed}/{total} tests passed")

    if passed == total:
        print("\n ALL TESTS PASSED! API is ready for production!")
    else:
        print(f"\n  {total - passed} test(s) failed. Check output above.")
