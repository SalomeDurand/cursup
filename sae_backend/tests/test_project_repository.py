import pytest
from repository.project_repository import (
    bulk_insert_projects,
    get_all_projects,
    get_projects_by_email,
    get_projects_by_student,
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
            CREATE TABLE IF NOT EXISTS Project (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                student_last_name VARCHAR(255) NOT NULL,
                student_first_name VARCHAR(255) NOT NULL,
                description TEXT,
                progression VARCHAR(255),
                note FLOAT,
                tutor VARCHAR(255),
                deliverables TEXT,
                school_year VARCHAR(20)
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
            conn.execute(text("DROP TABLE IF EXISTS Project"))
            conn.execute(text("DROP TABLE IF EXISTS StudentProfile"))
            conn.commit()


SAMPLE_PROJECT = {
    "student_email": "alice@test.fr",
    "student_last_name": "Dupont",
    "student_first_name": "Alice",
    "description": "Application web",
    "progression": "80%",
    "note": 15.5,
    "tutor": "M. Leclerc",
    "deliverables": "Rapport",
    "school_year": "2024-2025",
}


def test_bulk_insert_projects(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_all_projects(db)
    assert len(result) == 1
    assert result[0]["student_last_name"] == "Dupont"


def test_bulk_insert_empty_list(db):
    bulk_insert_projects(db, [])
    result = get_all_projects(db)
    assert len(result) == 0


def test_get_all_projects_without_filter(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_all_projects(db)
    assert len(result) == 1


def test_get_all_projects_with_year_filter(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_all_projects(db, school_year="2024-2025")
    assert len(result) == 1
    result_empty = get_all_projects(db, school_year="2099-2100")
    assert len(result_empty) == 0


def test_get_projects_by_student(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_projects_by_student(db, "Dupont", "Alice")
    assert len(result) == 1
    assert result[0]["note"] == 15.5


def test_get_projects_by_student_wrong_name(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_projects_by_student(db, "Inconnu", "Personne")
    assert len(result) == 0


def test_get_projects_by_student_with_year(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_projects_by_student(db, "Dupont", "Alice", school_year="2024-2025")
    assert len(result) == 1


def test_get_projects_by_email(db):
    bulk_insert_projects(db, [SAMPLE_PROJECT])
    result = get_projects_by_email(db, "alice@test.fr")
    assert len(result) == 1


def test_get_projects_by_email_not_found(db):
    result = get_projects_by_email(db, "unknown@test.fr")
    assert len(result) == 0
