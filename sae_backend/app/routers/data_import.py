"""
Router for data import from external APIs with automatic student matching.

This router provides endpoints to import data from various external APIs
using the fuzzy matching strategy based on normalized student names.

Each endpoint:
1. Receives raw API data
2. Adapts it using format-specific parser
3. Matches students via email using normalized names
4. Stores data with student_email FK
"""

from datetime import datetime
from typing import List

from core.database.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from repository.company_repository import (
    ensure_company_resource_table,
    replace_company_records,
)
from repository.project_repository import (
    bulk_insert_projects,
    ensure_project_table,
    get_projects_by_email,
)
from repository.student_grade_repository import (
    bulk_insert_grades,
    ensure_student_grade_table,
)
from sqlalchemy import text
from sqlalchemy.orm import Session
from utils.api_adapters import (
    parse_grades_api,
    parse_internships_api,
    parse_student_list_api,
)

router = APIRouter(prefix="/api/data-import", tags=["Data Import"])


def _get_all_student_profiles(db: Session) -> list[dict]:
    result = db.execute(text("SELECT email, first_name, last_name FROM StudentProfile"))
    return [dict(row._mapping) for row in result.fetchall()]


def _build_grade_placeholders(
    db: Session,
    imported_emails: set[str],
    school_year: str = "2024-2025",
) -> list[dict]:
    placeholders = []
    for student in _get_all_student_profiles(db):
        if student["email"] in imported_emails:
            continue
        placeholders.append(
            {
                "student_email": student["email"],
                "last_name": student["last_name"],
                "first_name": student["first_name"],
                "code": "NO_GRADE",
                "label": "Aucune note disponible",
                "ue_code": None,
                "ue_label": None,
                "parent_code": None,
                "value": 0.0,
                "year": school_year,
            }
        )
    return placeholders


def _build_internship_placeholders(
    db: Session,
    imported_emails: set[str],
    education_level_id: str | None = None,
) -> list[dict]:
    placeholders = []
    for student in _get_all_student_profiles(db):
        if student["email"] in imported_emails:
            continue
        placeholders.append(
            {
                "student_email": student["email"],
                "external_student_id": f"placeholder-{student['email']}",
                "student_last_name": student["last_name"],
                "student_first_name": student["first_name"],
                "status": "Non renseigné",
                "company_name": "Aucun stage",
                "tutors": "",
                "start_date": None,
                "end_date": None,
                "education_level_id": education_level_id,
                "raw_payload_json": "{}",
                "fetched_at": datetime.utcnow(),
            }
        )
    return placeholders


def _build_project_placeholders(
    db: Session,
    imported_emails: set[str],
    school_year: str = "2024-2025",
) -> list[dict]:
    placeholders = []
    for student in _get_all_student_profiles(db):
        if student["email"] in imported_emails:
            continue
        if get_projects_by_email(db, student["email"], school_year):
            continue
        placeholders.append(
            {
                "student_email": student["email"],
                "student_last_name": student["last_name"],
                "student_first_name": student["first_name"],
                "description": "Aucun projet disponible",
                "progression": "0%",
                "note": 0.0,
                "tutor": "N/A",
                "deliverables": "Aucun",
                "school_year": school_year,
            }
        )
    return placeholders


@router.post("/grades/import")
async def import_grades_data(
    payload: List[dict],
    db: Session = Depends(get_db),
):
    """
    Import grades from external API (Format 1: Grades with UEs/Subjects).

    Expected input:
    ```json
    [
      {
        "studentName": "Dupont",
        "studentFirstName": "Alice",
        "ues": [
          {
            "ueCode": "A6BUE01",
            "subjects": [...]
          }
        ]
      }
    ]
    ```

    Process:
    1. Normalize student names from API
    2. Find matching StudentProfile via email
    3. Add student_email to each record
    4. Store in StudentGrade table

    Returns: Import summary with success/failure counts
    """
    try:
        ensure_student_grade_table(db)

        raw_data = parse_grades_api(payload, db)

        matched = sum(1 for d in raw_data if d.get("student_email"))
        unmatched = len(raw_data) - matched

        if unmatched > 0:
            raise HTTPException(
                status_code=400,
                detail=f"Could not match {unmatched} students. "
                f"Please ensure StudentProfiles exist for all students.",
            )

        flattened = []
        for student_record in raw_data:
            student_email = student_record["student_email"]
            first_name = student_record["first_name"]
            last_name = student_record["last_name"]
            raw_payload = student_record.get("raw_data", {})
            school_year = raw_payload.get("school_year", "2024-2025")

            for ue in raw_payload.get("ues", []):
                for subject in ue.get("subjects", []):
                    flattened.append(
                        {
                            "student_email": student_email,
                            "last_name": last_name,
                            "first_name": first_name,
                            "code": subject["code"],
                            "label": subject["label"],
                            "ue_code": ue.get("ueCode"),
                            "ue_label": ue.get("ueLabel"),
                            "parent_code": None,
                            "value": subject.get("value"),
                            "year": school_year,
                        }
                    )
                    for evaluation in subject.get("evaluations", []):
                        if "code" in evaluation:
                            flattened.append(
                                {
                                    "student_email": student_email,
                                    "last_name": last_name,
                                    "first_name": first_name,
                                    "code": evaluation.get("code"),
                                    "label": evaluation.get("label"),
                                    "ue_code": ue.get("ueCode"),
                                    "ue_label": ue.get("ueLabel"),
                                    "parent_code": subject["code"],
                                    "value": evaluation.get("value"),
                                    "year": school_year,
                                }
                            )

        imported_emails = {
            student_record["student_email"]
            for student_record in raw_data
            if student_record.get("student_email")
        }
        year = (
            raw_data[0].get("raw_data", {}).get("school_year")
            if raw_data
            else "2024-2025"
        )
        placeholders = _build_grade_placeholders(db, imported_emails, year)
        flattened.extend(placeholders)

        bulk_insert_grades(db, flattened)

        return {
            "status": "success",
            "imported": len(flattened),
            "placeholders_added": len(placeholders),
            "message": f"Successfully imported {len(flattened)} grades",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")


@router.post("/internships/import")
async def import_internships_data(
    payload: List[dict],
    education_level_id: str = None,
    db: Session = Depends(get_db),
):
    """
    Import internship data from external API (Format 2: Internships).

    Expected input:
    ```json
    [
      {
        "external_student_id": "1",
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "status": "Validé",
        "company_name": "Capgemini"
      }
    ]
    ```

    Process:
    1. Normalize student names from API
    2. Find matching StudentProfile via email
    3. Add student_email to each record
    4. Replace existing internship records for education level
    5. Store in StudentInternship table

    Returns: Import summary
    """
    try:
        ensure_company_resource_table(db)

        adapted_data = parse_internships_api(payload, db)

        for record in adapted_data:
            record["education_level_id"] = education_level_id

        matched = sum(1 for d in adapted_data if d.get("student_email"))
        unmatched = len(adapted_data) - matched

        if unmatched > 0:
            raise HTTPException(
                status_code=400, detail=f"Could not match {unmatched} students."
            )

        imported_emails = {
            record["student_email"]
            for record in adapted_data
            if record.get("student_email")
        }
        placeholders = _build_internship_placeholders(
            db, imported_emails, education_level_id
        )
        adapted_data.extend(placeholders)

        replace_company_records(db, adapted_data, education_level_id)

        return {
            "status": "success",
            "imported": len(adapted_data),
            "placeholders_added": len(placeholders),
            "education_level_id": education_level_id,
            "message": f"Successfully imported {len(adapted_data)} internships",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")


@router.post("/students/import")
async def import_student_list(
    payload: List[dict],
    db: Session = Depends(get_db),
):
    """
    Import simple student list from external API (Format 3: Student List).

    Expected input:
    ```json
    [
      {
        "lastName": "Dupont",
        "firstName": "Alice"
      }
    ]
    ```

    Process:
    1. Normalize student names from API
    2. Find matching StudentProfile via email
    3. Return matched students with their emails

    Returns: List of matched students with emails
    """
    try:
        adapted_data = parse_student_list_api(payload, db)

        matched = [d for d in adapted_data if d.get("student_email")]
        unmatched = [d for d in adapted_data if not d.get("student_email")]

        return {
            "status": "success" if unmatched == 0 else "partial",
            "matched": matched,
            "unmatched": unmatched,
            "match_rate": f"{len(matched)}/{len(adapted_data)}",
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")


@router.post("/projects/import")
async def import_projects_data(
    payload: List[dict],
    db: Session = Depends(get_db),
):
    """
    Import project data from external API (Projects with student matching).

    Expected input:
    ```json
    [
      {
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "description": "...",
        "progression": "En cours",
        "note": 85.0,
        "school_year": "2024-2025"
      }
    ]
    ```

    Process:
    1. Normalize student names from API
    2. Find matching StudentProfile via email
    3. Add student_email to each record
    4. Store in Project table

    Returns: Import summary
    """
    try:
        ensure_project_table(db)

        from utils.student_matcher import get_student_email_by_name

        adapted_data = []
        unmatched_students = []

        for record in payload:
            first_name = record.get("student_first_name", "")
            last_name = record.get("student_last_name", "")

            student_email = get_student_email_by_name(db, first_name, last_name)

            if student_email:
                adapted_record = dict(record)
                adapted_record["student_email"] = student_email
                adapted_data.append(adapted_record)
            else:
                unmatched_students.append(
                    {
                        "first_name": first_name,
                        "last_name": last_name,
                        "reason": "No matching StudentProfile",
                    }
                )

        if unmatched_students:
            raise HTTPException(
                status_code=400,
                detail=f"Could not match {len(unmatched_students)} students: "
                f"{unmatched_students}",
            )

        imported_emails = {
            record["student_email"]
            for record in adapted_data
            if record.get("student_email")
        }
        payload_year = payload[0].get("school_year") if payload else None
        placeholders = _build_project_placeholders(
            db,
            imported_emails,
            payload_year or "2024-2025",
        )
        adapted_data.extend(placeholders)

        bulk_insert_projects(db, adapted_data)

        return {
            "status": "success",
            "imported": len(adapted_data),
            "placeholders_added": len(placeholders),
            "message": f"Successfully imported {len(adapted_data)} projects",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")
