from datetime import datetime

import pytest
from repository.company_repository import (
    create_company,
    delete_company,
    get_all_company,
    get_company_records,
    get_internships_by_email,
    replace_company_records,
    update_company,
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
            CREATE TABLE IF NOT EXISTS StudentInternship (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                external_student_id VARCHAR(255),
                student_last_name VARCHAR(255),
                student_first_name VARCHAR(255),
                status VARCHAR(255),
                company_name VARCHAR(255),
                sector VARCHAR(255),
                tutors TEXT,
                start_date VARCHAR(50),
                end_date VARCHAR(50),
                education_level_id VARCHAR(50),
                raw_payload_json TEXT,
                fetched_at DATETIME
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
            conn.execute(text("DROP TABLE IF EXISTS StudentInternship"))
            conn.execute(text("DROP TABLE IF EXISTS StudentProfile"))
            conn.commit()


SAMPLE_RECORD = {
    "student_email": "alice@test.fr",
    "external_student_id": "EXT001",
    "student_last_name": "Dupont",
    "student_first_name": "Alice",
    "status": "En cours",
    "company_name": "Acme Corp",
    "tutors": "M. Martin",
    "start_date": "2024-09-01",
    "end_date": "2025-02-28",
    "education_level_id": "BUT2",
    "raw_payload_json": "{}",
    "fetched_at": datetime(2024, 9, 1, 10, 0, 0),
}


def test_get_all_company_empty(db):
    result = get_all_company(db)
    assert result == []


def test_get_all_company_returns_rows(db):
    create_company(db, "Acme Corp", "Tech")
    result = get_all_company(db)
    assert len(result) == 1


def test_create_company(db):
    create_company(db, "Acme Corp", "Tech")
    result = get_all_company(db)
    assert len(result) == 1
    row = dict(result[0]._mapping)
    assert row["company_name"] == "Acme Corp"
    assert row["sector"] == "Tech"


def test_create_multiple_companies(db):
    create_company(db, "Acme Corp", "Tech")
    create_company(db, "Globex", "Industry")
    result = get_all_company(db)
    assert len(result) == 2


def test_update_company(db):
    create_company(db, "Acme Corp", "Tech")
    row = dict(get_all_company(db)[0]._mapping)
    update_company(db, row["id"], "Acme Updated", "Finance")
    updated = dict(get_all_company(db)[0]._mapping)
    assert updated["company_name"] == "Acme Updated"
    assert updated["sector"] == "Finance"


def test_update_company_nonexistent(db):
    update_company(db, 9999, "Ghost", "Unknown")


def test_delete_company(db):
    create_company(db, "Acme Corp", "Tech")
    row = dict(get_all_company(db)[0]._mapping)
    delete_company(db, row["id"])
    assert get_all_company(db) == []


def test_delete_company_nonexistent(db):
    delete_company(db, 9999)


def test_replace_company_records_inserts(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_company_records(db)
    assert len(result) == 1
    assert result[0]["company_name"] == "Acme Corp"


def test_replace_company_records_clears_all_without_filter(db):
    replace_company_records(db, [SAMPLE_RECORD])
    replace_company_records(db, [])
    result = get_company_records(db)
    assert len(result) == 0


def test_replace_company_records_filters_by_education_level(db):
    replace_company_records(db, [SAMPLE_RECORD])

    other_record = {
        **SAMPLE_RECORD,
        "education_level_id": "BUT3",
        "external_student_id": "EXT002",
    }
    replace_company_records(db, [other_record], education_level_id="BUT3")

    result_but2 = get_company_records(db, education_level_id="BUT2")
    result_but3 = get_company_records(db, education_level_id="BUT3")
    assert len(result_but2) == 1
    assert len(result_but3) == 1
    assert result_but3[0]["external_student_id"] == "EXT002"


def test_replace_company_records_empty_with_filter(db):
    replace_company_records(db, [SAMPLE_RECORD])
    replace_company_records(db, [], education_level_id="BUT2")
    result = get_company_records(db, education_level_id="BUT2")
    assert len(result) == 0


def test_get_company_records_no_filter(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_company_records(db)
    assert len(result) == 1


def test_get_company_records_with_matching_filter(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_company_records(db, education_level_id="BUT2")
    assert len(result) == 1


def test_get_company_records_with_non_matching_filter(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_company_records(db, education_level_id="BUT9")
    assert len(result) == 0


def test_get_company_records_ordered_by_name(db):
    record_b = {
        **SAMPLE_RECORD,
        "student_last_name": "Zola",
        "external_student_id": "EXT002",
    }
    record_a = {
        **SAMPLE_RECORD,
        "student_last_name": "Aubert",
        "external_student_id": "EXT003",
    }
    replace_company_records(db, [record_b, record_a])
    result = get_company_records(db)
    assert result[0]["student_last_name"] == "Aubert"
    assert result[1]["student_last_name"] == "Zola"


def test_get_internships_by_email_found(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_internships_by_email(db, "alice@test.fr")
    assert len(result) == 1


def test_get_internships_by_email_not_found(db):
    result = get_internships_by_email(db, "unknown@test.fr")
    assert len(result) == 0


def test_get_internships_by_email_with_education_level(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_internships_by_email(db, "alice@test.fr", education_level_id="BUT2")
    assert len(result) == 1


def test_get_internships_by_email_wrong_education_level(db):
    replace_company_records(db, [SAMPLE_RECORD])
    result = get_internships_by_email(db, "alice@test.fr", education_level_id="BUT9")
    assert len(result) == 0
