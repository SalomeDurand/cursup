import pytest
from unittest.mock import MagicMock

from repository.grade_repository import (
    get_all_grade,
    create_grade,
    update_grade,
    delete_grade,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_grade(db):
    db.execute.return_value.fetchall.return_value = [
        (1, 1, "15", "2024-01-01")
    ]

    result = get_all_grade(db)

    assert result == [(1, 1, "15", "2024-01-01")]
    db.execute.assert_called_once()


def test_create_grade(db):
    create_grade(db, 1, "18", "2024-05-01")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_grade(db):
    update_grade(db, 1, "20")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_grade(db):
    delete_grade(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()