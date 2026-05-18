import asyncio
from unittest.mock import Mock

import pytest
from fastapi import HTTPException
from routers.student_data import (
    get_my_all_data,
    get_my_grades,
    get_my_internships,
    get_my_projects,
    get_student_grades_by_email,
)


def test_get_my_grades_requires_student_email():
    with pytest.raises(HTTPException) as exc:
        asyncio.run(get_my_grades(None, None, Mock()))
    assert exc.value.status_code == 400


def test_get_my_grades_builds_hierarchy(monkeypatch):
    monkeypatch.setattr(
        "routers.student_data.get_grades_by_email",
        lambda db, student_email, school_year: [{"code": "A1"}],
    )
    monkeypatch.setattr(
        "routers.student_data.build_student_grade_hierarchy",
        lambda grades: [{"studentName": "Alice"}],
    )

    result = asyncio.run(get_my_grades("alice@etu.iut.fr", None, Mock()))
    assert result["studentName"] == "Alice"


def test_get_my_grades_returns_empty_message(monkeypatch):
    monkeypatch.setattr(
        "routers.student_data.get_grades_by_email",
        lambda db, student_email, school_year: [],
    )

    result = asyncio.run(get_my_grades("alice@etu.iut.fr", None, Mock()))
    assert result["message"] == "No grades found"


def test_get_my_all_data_counts_items(monkeypatch):
    monkeypatch.setattr(
        "routers.student_data.get_grades_by_email",
        lambda db, student_email, school_year: [{"code": "A1"}],
    )
    monkeypatch.setattr(
        "routers.student_data.get_internships_by_email",
        lambda db, student_email, education_level_id=None: [
            {"company_name": "Capgemini"}
        ],
    )
    monkeypatch.setattr(
        "routers.student_data.get_projects_by_email",
        lambda db, student_email, school_year=None: [{"description": "Projet"}],
    )

    result = asyncio.run(get_my_all_data("alice@etu.iut.fr", "2024-2025", Mock()))
    assert result["summary"]["total_grades"] == 1
    assert result["summary"]["total_internships"] == 1
    assert result["summary"]["total_projects"] == 1


def test_get_my_internships_requires_student_email():
    with pytest.raises(HTTPException) as exc:
        asyncio.run(get_my_internships(None, None, Mock()))
    assert exc.value.status_code == 400


def test_get_my_projects_requires_student_email():
    with pytest.raises(HTTPException) as exc:
        asyncio.run(get_my_projects(None, None, Mock()))
    assert exc.value.status_code == 400


def test_get_student_grades_by_email_returns_data(monkeypatch):
    monkeypatch.setattr(
        "routers.student_data.get_grades_by_email",
        lambda db, student_email, school_year: [{"code": "A1"}],
    )
    result = asyncio.run(get_student_grades_by_email("alice@etu.iut.fr", None, Mock()))
    assert result["student_email"] == "alice@etu.iut.fr"
    assert result["count"] == 1
