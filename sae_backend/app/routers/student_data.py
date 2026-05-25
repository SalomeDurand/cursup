"""
Router for retrieving student data using the new student_email strategy.

This router provides endpoints to retrieve:
- Student grades
- Student internships
- Student projects

All using the unified student_email identifier from StudentProfile.
"""

from core.database.database import get_db
from data.fetchData import build_student_grade_hierarchy
from fastapi import APIRouter, Depends, HTTPException
from repository.company_repository import get_internships_by_email
from repository.education_repository import get_education_by_email
from repository.project_repository import get_projects_by_email
from repository.student_grade_repository import (
    get_grades_by_email,
)
from sqlalchemy.orm import Session

router = APIRouter(prefix="/api/student", tags=["Student Data"])


@router.get("/me/grades")
async def get_my_grades(
    student_email: str = None,
    school_year: str = None,
    db: Session = Depends(get_db),
):
    """
    Retrieve grades for the connected student in UE hierarchy format.

    In a real app, student_email would come from JWT token.
    For testing, it can be passed as query parameter.

    Returns: Single student object with hierarchical UE > Subject > Evaluation structure
    """
    if not student_email:
        raise HTTPException(
            status_code=400,
            detail="student_email required (or should come from JWT in production)",
        )

    try:
        grades = get_grades_by_email(db, student_email, school_year)
        if not grades:
            return {
                "studentName": "",
                "studentFirstName": "",
                "ues": [],
                "message": "No grades found",
            }

        grades_list = [dict(g) for g in grades]

        hierarchy = build_student_grade_hierarchy(grades_list)

        if hierarchy:
            return hierarchy[0]

        return {
            "studentName": "",
            "studentFirstName": "",
            "ues": [],
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving grades: {str(e)}"
        )


@router.get("/me/internships")
async def get_my_internships(
    student_email: str = None,
    education_level_id: str = None,
    db: Session = Depends(get_db),
):
    """
    Retrieve internships for the connected student.

    In a real app, student_email would come from JWT token.
    For testing, it can be passed as query parameter.

    Returns: List of internship records with company details
    """
    if not student_email:
        raise HTTPException(status_code=400, detail="student_email required")

    try:
        internships = get_internships_by_email(db, student_email, education_level_id)
        if not internships:
            return {
                "student_email": student_email,
                "internships": [],
                "message": "No internships found",
            }

        return {
            "student_email": student_email,
            "internships": [dict(i) for i in internships],
            "count": len(internships),
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving internships: {str(e)}"
        )


@router.get("/me/projects")
async def get_my_projects(
    student_email: str = None,
    school_year: str = None,
    db: Session = Depends(get_db),
):
    """
    Retrieve projects for the connected student.

    In a real app, student_email would come from JWT token.
    For testing, it can be passed as query parameter.

    Returns: List of project records
    """
    if not student_email:
        raise HTTPException(status_code=400, detail="student_email required")

    try:
        projects = get_projects_by_email(db, student_email, school_year)
        if not projects:
            return {
                "student_email": student_email,
                "projects": [],
                "message": "No projects found",
            }

        return {
            "student_email": student_email,
            "projects": [dict(p) for p in projects],
            "count": len(projects),
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving projects: {str(e)}"
        )


@router.get("/me/all-data")
async def get_my_all_data(
    student_email: str = None,
    school_year: str = None,
    db: Session = Depends(get_db),
):
    """
    Retrieve all data (grades, internships, projects) for the connected student.

    Unified endpoint for student dashboard.

    Returns: Object with grades, internships, and projects
    """
    if not student_email:
        raise HTTPException(status_code=400, detail="student_email required")

    try:
        grades = get_grades_by_email(db, student_email, school_year)
        internships = get_internships_by_email(db, student_email)
        projects = get_projects_by_email(db, student_email, school_year)

        return {
            "student_email": student_email,
            "school_year": school_year,
            "data": {
                "grades": {"count": len(grades), "items": [dict(g) for g in grades]},
                "internships": {
                    "count": len(internships),
                    "items": [dict(i) for i in internships],
                },
                "projects": {
                    "count": len(projects),
                    "items": [dict(p) for p in projects],
                },
            },
            "summary": {
                "total_grades": len(grades),
                "total_internships": len(internships),
                "total_projects": len(projects),
            },
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving student data: {str(e)}"
        )


@router.get("/email/{student_email}/grades")
async def get_student_grades_by_email(
    student_email: str,
    school_year: str = None,
    db: Session = Depends(get_db),
):
    """Get grades for any student by their email (admin endpoint)"""
    try:
        grades = get_grades_by_email(db, student_email, school_year)
        return {
            "student_email": student_email,
            "school_year": school_year,
            "grades": [dict(g) for g in grades],
            "count": len(grades),
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving grades: {str(e)}"
        )


@router.get("/email/{student_email}/internships")
async def get_student_internships_by_email(
    student_email: str,
    db: Session = Depends(get_db),
):
    """Get internships for any student by their email (admin endpoint)"""
    try:
        internships = get_internships_by_email(db, student_email)
        return {
            "student_email": student_email,
            "internships": [dict(i) for i in internships],
            "count": len(internships),
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving internships: {str(e)}"
        )


@router.get("/email/{student_email}/projects")
async def get_student_projects_by_email(
    student_email: str,
    school_year: str = None,
    db: Session = Depends(get_db),
):
    """Get projects for any student by their email (admin endpoint)"""
    try:
        projects = get_projects_by_email(db, student_email, school_year)
        return {
            "student_email": student_email,
            "projects": [dict(p) for p in projects],
            "count": len(projects),
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving projects: {str(e)}"
        )


@router.get("/education")
def get_education(
    user_email: str,
    db: Session = Depends(get_db),
):
    try:
        return get_education_by_email(db, user_email)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error retrieving education: {str(e)}"
        )
