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

from typing import List

from core.database.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from repository.company_repository import (
    ensure_company_resource_table,
    replace_company_records,
)
from repository.project_repository import bulk_insert_projects, ensure_project_table
from repository.student_grade_repository import (
    bulk_insert_grades,
    ensure_student_grade_table,
)
from sqlalchemy.orm import Session
from utils.api_adapters import (
    parse_grades_api,
    parse_internships_api,
    parse_student_list_api,
)

router = APIRouter(prefix="/api/data-import", tags=["Data Import"])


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

        adapted_data = parse_grades_api(payload, db)

        matched = sum(1 for d in adapted_data if d.get("student_email"))
        unmatched = len(adapted_data) - matched

        if unmatched > 0:
            raise HTTPException(
                status_code=400,
                detail=f"Could not match {unmatched} students. "
                f"Please ensure StudentProfiles exist for all students.",
            )

        bulk_insert_grades(db, adapted_data)

        return {
            "status": "success",
            "imported": len(adapted_data),
            "message": f"Successfully imported {len(adapted_data)} grades",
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

        matched = sum(1 for d in adapted_data if d.get("student_email"))
        unmatched = len(adapted_data) - matched

        if unmatched > 0:
            raise HTTPException(
                status_code=400, detail=f"Could not match {unmatched} students."
            )

        replace_company_records(db, adapted_data, education_level_id)

        return {
            "status": "success",
            "imported": len(adapted_data),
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

        bulk_insert_projects(db, adapted_data)

        return {
            "status": "success",
            "imported": len(adapted_data),
            "message": f"Successfully imported {len(adapted_data)} projects",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")
