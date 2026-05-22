from unittest.mock import MagicMock

import pytest
from repository.subject_repository import (
    create_subject,
    delete_subject,
    get_all_subject,
    update_subject,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_subject(db):
    db.execute.return_value.fetchall.return_value = [
        (1, "Maths"),
        (2, "Informatique"),
    ]

    result = get_all_subject(db)

    assert result == [(1, "Maths"), (2, "Informatique")]
    db.execute.assert_called_once()


def test_create_subject(db):
    create_subject(db, "Physics")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_subject(db):
    update_subject(db, 1, "Advanced Maths")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_subject(db):
    delete_subject(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
