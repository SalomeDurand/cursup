from unittest.mock import MagicMock

import pytest
from repository.student_repository import (
    create_student,
    delete_student,
    get_all_student,
    update_student,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_student(db):
    db.execute.return_value.fetchall.return_value = [
        (1, "2024001", "Dupont", "Alice"),
        (2, "2024002", "Martin", "Bob"),
    ]

    result = get_all_student(db)

    assert result == [
        (1, "2024001", "Dupont", "Alice"),
        (2, "2024002", "Martin", "Bob"),
    ]
    db.execute.assert_called_once()


def test_create_student(db):
    data = {
        "student_number": "2024001",
        "last_name": "Dupont",
        "first_name": "Alice",
        "email": "alice@test.com",
        "password": "pwd",
        "group": "A1",
        "roles": "student",
    }

    create_student(db, data)

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_student(db):
    data = {
        "student_number": "2024002",
        "last_name": "Martin",
        "first_name": "Bob",
        "email": "bob@test.com",
        "password": "pwd2",
        "group": "B1",
        "roles": "student",
    }

    update_student(db, 1, data)

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_student(db):
    delete_student(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
