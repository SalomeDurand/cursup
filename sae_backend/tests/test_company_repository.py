from unittest.mock import MagicMock

import pytest
from repository.company_repository import (
    create_company,
    delete_company,
    ensure_company_resource_table,
    get_all_company,
    get_company_records,
    get_internships_by_email,
    replace_company_records,
    update_company,
)


@pytest.fixture
def db():
    db = MagicMock()

    db.execute.return_value.fetchall.return_value = []
    db.execute.return_value.mappings.return_value.fetchall.return_value = []

    return db


def test_get_all_company(db):
    db.execute.return_value.fetchall.return_value = [("Capgemini", "IT")]

    result = get_all_company(db)

    assert result == [("Capgemini", "IT")]


def test_create_company(db):
    create_company(db, "OpenAI", "AI")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_company(db):
    update_company(db, 1, "OpenAI", "AI")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_company(db):
    delete_company(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_ensure_company_resource_table_sqlite(db):
    db.bind = MagicMock()
    db.bind.dialect.name = "sqlite"

    ensure_company_resource_table(db)

    assert db.execute.called
    assert db.commit.called


def test_ensure_company_resource_table_mysql(db):
    db.bind = MagicMock()
    db.bind.dialect.name = "mysql"

    ensure_company_resource_table(db)

    assert db.execute.called
    assert db.commit.called


def test_replace_company_records_with_data(db):
    records = [
        {
            "student_email": "a@a.com",
            "external_student_id": "123",
            "student_last_name": "Dupont",
            "student_first_name": "Alice",
            "status": "OK",
            "company_name": "Capgemini",
            "tutors": "John",
            "start_date": "2024-01-01",
            "end_date": "2024-06-01",
            "education_level_id": "L3",
            "raw_payload_json": "{}",
            "fetched_at": "2024-01-01",
        }
    ]

    replace_company_records(db, records)

    assert db.execute.called
    assert db.commit.called


def test_replace_company_records_empty(db):
    replace_company_records(db, [])

    db.commit.assert_called_once()


def test_replace_company_records_with_filter(db):
    replace_company_records(db, [], education_level_id="L3")

    db.execute.assert_called()
    db.commit.assert_called_once()


def test_get_company_records(db):
    mock_row = MagicMock()
    mock_row._mapping = {"student_last_name": "Dupont"}

    db.execute.return_value.fetchall.return_value = [mock_row]

    result = get_company_records(db)

    assert isinstance(result, list)
    assert result[0]["student_last_name"] == "Dupont"


def test_get_company_records_with_filter(db):
    mock_row = MagicMock()
    mock_row._mapping = {"student_last_name": "Dupont"}

    db.execute.return_value.fetchall.return_value = [mock_row]

    result = get_company_records(db, education_level_id="L3")

    assert len(result) == 1


def test_get_internships_by_email(db):
    db.execute.return_value.mappings.return_value.fetchall.return_value = [
        {"student_email": "test@test.com"}
    ]

    result = get_internships_by_email(db, "test@test.com")

    assert result[0]["student_email"] == "test@test.com"


def test_get_internships_by_email_with_level(db):
    db.execute.return_value.mappings.return_value.fetchall.return_value = []

    get_internships_by_email(db, "a@a.com", "L3")

    db.execute.assert_called_once()
