"""
Adaptateurs pour différents formats d'API.
Chaque adaptateur normalise les données et les mappe pour le matching.
"""

from datetime import datetime
from typing import Dict, List

from utils.student_matcher import get_student_email_by_name, normalize_api_data

GRADES_API_FIELD_MAPPING = {
    "first_name": "studentFirstName",
    "last_name": "studentName",
}


def parse_grades_api(api_response: List[Dict], db=None) -> List[Dict]:
    """
    Adapte le format Grades API pour le storing en base.

    Input: [{"studentName": "Dupont", "studentFirstName": "Alice", "ues": [...]}]
    Output: [{"student_email": "alice.dupont@etu.iut.fr", "first_name": "Alice", ...}]
    """
    results = []

    for student_data in api_response:
        normalized = normalize_api_data(student_data, GRADES_API_FIELD_MAPPING)

        student_email = get_student_email_by_name(
            db, normalized["first_name"], normalized["last_name"]
        )

        adapted = {
            "student_email": student_email,
            "first_name": normalized["first_name"],
            "last_name": normalized["last_name"],
            "raw_data": student_data,
        }

        results.append(adapted)

    return results


INTERNSHIPS_API_FIELD_MAPPING = {
    "first_name": "student_first_name",
    "last_name": "student_last_name",
}


def parse_internships_api(api_response: List[Dict], db=None) -> List[Dict]:
    """
    Adapte le format Internships API.

    Input: [{"external_student_id": "1", "student_last_name": "Dupont", ...}]
    Output: [{"student_email": "alice.dupont@etu.iut.fr",
    "external_student_id": "1", ...}]
    """
    results = []

    for internship_data in api_response:
        normalized = normalize_api_data(internship_data, INTERNSHIPS_API_FIELD_MAPPING)

        student_email = get_student_email_by_name(
            db, normalized["first_name"], normalized["last_name"]
        )

        adapted = {
            **internship_data,
            "student_email": student_email,
            "fetched_at": datetime.utcnow(),
            "raw_payload_json": "{}",
        }

        results.append(adapted)

    return results


STUDENT_LIST_API_FIELD_MAPPING = {
    "first_name": "firstName",
    "last_name": "lastName",
}


def parse_student_list_api(api_response: List[Dict], db=None) -> List[Dict]:
    """
    Adapte le format Student List API.

    Input: [{"lastName": "Dupont", "firstName": "Alice"}]
    Output: [{"student_email": "alice.dupont@etu.iut.fr", "lastName": "Dupont", ...}]
    """
    results = []

    for student_data in api_response:
        normalized = normalize_api_data(student_data, STUDENT_LIST_API_FIELD_MAPPING)

        student_email = get_student_email_by_name(
            db, normalized["first_name"], normalized["last_name"]
        )

        adapted = {
            **student_data,
            "student_email": student_email,
        }

        results.append(adapted)

    return results


if __name__ == "__main__":
    grades_data = [
        {
            "studentName": "Dupont",
            "studentFirstName": "Alice",
            "ues": [
                {
                    "ueCode": "A6BUE01",
                    "ueLabel": "UE1 - Fondamentaux",
                    "ueStatus": "valid",
                    "subjects": [],
                }
            ],
        }
    ]

    adapted_grades = parse_grades_api(grades_data)
    print("Grades API adapted:")
    print(f"  student_email: {adapted_grades[0]['student_email']}")
    print(f"  first_name: {adapted_grades[0]['first_name']}")
    print()

    internships_data = [
        {
            "external_student_id": "1",
            "student_last_name": "Dupont",
            "student_first_name": "Alice",
            "status": "Validé",
            "company_name": "Capgemini",
        }
    ]

    adapted_internships = parse_internships_api(internships_data)
    print("Internships API adapted:")
    print(f"  student_email: {adapted_internships[0]['student_email']}")
    print(f"  external_student_id: {adapted_internships[0]['external_student_id']}")
    print()

    students_list = [{"lastName": "Dupont", "firstName": "Alice"}]

    adapted_list = parse_student_list_api(students_list)
    print("Student List API adapted:")
    print(f"  student_email: {adapted_list[0]['student_email']}")
    print(f"  firstName: {adapted_list[0]['firstName']}")
