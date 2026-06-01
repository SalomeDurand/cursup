from unittest.mock import patch

import pytest
from repository.student_grade_repository import (
    get_all_student_grades,
    get_available_years,
    get_distinct_students,
    get_grades_by_email,
    get_grades_by_student,
)
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db():
    session = TestingSessionLocal()
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS StudentProfile (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email VARCHAR(255) UNIQUE NOT NULL,
                first_name VARCHAR(255),
                last_name VARCHAR(255)
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS StudentGrade (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                student_last_name VARCHAR(255) NOT NULL,
                student_first_name VARCHAR(255) NOT NULL,
                code VARCHAR(100) NOT NULL,
                label VARCHAR(255) NOT NULL,
                ue_code VARCHAR(50),
                ue_label VARCHAR(255),
                parent_subject_code VARCHAR(100),
                value REAL,
                school_year VARCHAR(20) DEFAULT '2025-2026',
                UNIQUE (student_email, code, school_year)
            )
        """))
        conn.execute(text("""
            INSERT OR IGNORE INTO StudentProfile (email, first_name, last_name)
            VALUES ('alice@test.fr', 'Alice', 'Dupont')
        """))
        conn.commit()
    try:
        yield session
    finally:
        session.close()
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE IF EXISTS StudentGrade"))
            conn.execute(text("DROP TABLE IF EXISTS StudentProfile"))
            conn.commit()


def insert_grade(db, overrides=None):
    """Helper pour insérer une note directement en SQLite (évite ON DUPLICATE KEY)."""
    base = {
        "student_email": "alice@test.fr",
        "student_last_name": "Dupont",
        "student_first_name": "Alice",
        "code": "MATH01",
        "label": "Mathématiques",
        "ue_code": "UE1",
        "ue_label": "Sciences",
        "parent_subject_code": None,
        "value": 14.5,
        "school_year": "2024-2025",
    }
    if overrides:
        base.update(overrides)
    with engine.connect() as conn:
        conn.execute(
            text("""
                INSERT OR IGNORE INTO StudentGrade
                    (student_email, student_last_name, student_first_name, code, label,
                     ue_code, ue_label, parent_subject_code, value, school_year)
                VALUES
                    (:student_email, :student_last_name, :student_first_name,
                     :code, :label, :ue_code, :ue_label, :parent_subject_code,
                     :value, :school_year)
            """),
            base,
        )
        conn.commit()


# --- bulk_insert_grades ---


def test_bulk_insert_grades_calls_execute(db):
    """Vérifie que bulk_insert_grades appelle bien db.execute et db.commit."""
    from repository.student_grade_repository import bulk_insert_grades

    grade = {
        "student_email": "alice@test.fr",
        "last_name": "Dupont",
        "first_name": "Alice",
        "code": "MATH01",
        "label": "Mathématiques",
        "ue_code": "UE1",
        "ue_label": "Sciences",
        "parent_code": None,
        "value": 14.5,
        "year": "2024-2025",
    }

    with (
        patch.object(db, "execute") as mock_execute,
        patch.object(db, "commit") as mock_commit,
    ):
        bulk_insert_grades(db, [grade])
        assert mock_execute.call_count == 1
        assert mock_commit.call_count == 1


def test_bulk_insert_grades_empty_list(db):
    """Une liste vide ne doit rien exécuter."""
    from repository.student_grade_repository import bulk_insert_grades

    with (
        patch.object(db, "execute") as mock_execute,
        patch.object(db, "commit") as mock_commit,
    ):
        bulk_insert_grades(db, [])
        assert mock_execute.call_count == 0
        assert mock_commit.call_count == 1


# --- get_grades_by_student ---


def test_get_grades_by_student_found(db):
    insert_grade(db)
    result = get_grades_by_student(db, "Dupont", "Alice")
    assert len(result) == 1
    assert result[0]["code"] == "MATH01"


def test_get_grades_by_student_not_found(db):
    result = get_grades_by_student(db, "Inconnu", "Personne")
    assert len(result) == 0


def test_get_grades_by_student_with_year(db):
    insert_grade(db)
    result = get_grades_by_student(db, "Dupont", "Alice", school_year="2024-2025")
    assert len(result) == 1


def test_get_grades_by_student_wrong_year(db):
    insert_grade(db)
    result = get_grades_by_student(db, "Dupont", "Alice", school_year="2099-2100")
    assert len(result) == 0


def test_get_grades_by_student_multiple_grades(db):
    insert_grade(db, {"code": "MATH01"})
    insert_grade(db, {"code": "INFO01", "label": "Informatique"})
    result = get_grades_by_student(db, "Dupont", "Alice")
    assert len(result) == 2


# --- get_all_student_grades ---


def test_get_all_student_grades_empty(db):
    result = get_all_student_grades(db)
    assert len(result) == 0


def test_get_all_student_grades_returns_all(db):
    insert_grade(db, {"student_email": "alice@test.fr", "code": "MATH01"})
    insert_grade(
        db, {"student_email": "alice@test.fr", "code": "INFO01", "label": "Info"}
    )
    result = get_all_student_grades(db)
    assert len(result) == 2


def test_get_all_student_grades_with_year(db):
    insert_grade(db, {"code": "MATH01", "school_year": "2024-2025"})
    insert_grade(db, {"code": "INFO01", "label": "Info", "school_year": "2023-2024"})
    result = get_all_student_grades(db, school_year="2024-2025")
    assert len(result) == 1
    assert result[0]["school_year"] == "2024-2025"


def test_get_all_student_grades_wrong_year(db):
    insert_grade(db)
    result = get_all_student_grades(db, school_year="2099-2100")
    assert len(result) == 0


# --- get_distinct_students ---


def test_get_distinct_students_empty(db):
    result = get_distinct_students(db)
    assert len(result) == 0


def test_get_distinct_students_no_duplicates(db):
    insert_grade(db, {"code": "MATH01"})
    insert_grade(db, {"code": "INFO01", "label": "Info"})
    result = get_distinct_students(db)
    assert len(result) == 1
    assert result[0]["student_last_name"] == "Dupont"


def test_get_distinct_students_ordered(db):
    insert_grade(
        db,
        {
            "student_email": "alice@test.fr",
            "student_last_name": "Zola",
            "student_first_name": "Emile",
            "code": "MATH01",
        },
    )
    insert_grade(
        db,
        {
            "student_email": "alice@test.fr",
            "student_last_name": "Aubert",
            "student_first_name": "Jean",
            "code": "INFO01",
            "label": "Info",
        },
    )
    result = get_distinct_students(db)
    assert result[0]["student_last_name"] == "Aubert"
    assert result[1]["student_last_name"] == "Zola"


def test_get_distinct_students_with_year(db):
    insert_grade(db, {"code": "MATH01", "school_year": "2024-2025"})
    insert_grade(
        db,
        {
            "student_last_name": "Martin",
            "student_first_name": "Bob",
            "code": "INFO01",
            "label": "Info",
            "school_year": "2023-2024",
        },
    )
    result = get_distinct_students(db, school_year="2024-2025")
    assert len(result) == 1
    assert result[0]["student_last_name"] == "Dupont"


# --- get_available_years ---


def test_get_available_years_empty(db):
    result = get_available_years(db)
    assert result == []


def test_get_available_years_returns_years(db):
    insert_grade(db, {"code": "MATH01", "school_year": "2024-2025"})
    insert_grade(db, {"code": "INFO01", "label": "Info", "school_year": "2023-2024"})
    result = get_available_years(db)
    assert "2024-2025" in result
    assert "2023-2024" in result


def test_get_available_years_ordered_desc(db):
    insert_grade(db, {"code": "MATH01", "school_year": "2023-2024"})
    insert_grade(db, {"code": "INFO01", "label": "Info", "school_year": "2024-2025"})
    result = get_available_years(db)
    assert result[0] == "2024-2025"
    assert result[1] == "2023-2024"


def test_get_available_years_no_duplicates(db):
    insert_grade(db, {"code": "MATH01", "school_year": "2024-2025"})
    insert_grade(db, {"code": "INFO01", "label": "Info", "school_year": "2024-2025"})
    result = get_available_years(db)
    assert result.count("2024-2025") == 1


# --- get_grades_by_email ---


def test_get_grades_by_email_found(db):
    insert_grade(db)
    result = get_grades_by_email(db, "alice@test.fr")
    assert len(result) == 1


def test_get_grades_by_email_not_found(db):
    result = get_grades_by_email(db, "unknown@test.fr")
    assert len(result) == 0


def test_get_grades_by_email_with_year(db):
    insert_grade(db)
    result = get_grades_by_email(db, "alice@test.fr", school_year="2024-2025")
    assert len(result) == 1


def test_get_grades_by_email_wrong_year(db):
    insert_grade(db)
    result = get_grades_by_email(db, "alice@test.fr", school_year="2099-2100")
    assert len(result) == 0


def test_get_grades_by_email_multiple_grades(db):
    insert_grade(db, {"code": "MATH01"})
    insert_grade(db, {"code": "INFO01", "label": "Info"})
    result = get_grades_by_email(db, "alice@test.fr")
    assert len(result) == 2
