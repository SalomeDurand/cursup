from unittest.mock import MagicMock

import pytest
from repository.question_repository import (
    create_question,
    delete_question,
    get_all_question,
    update_question,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_question(db):
    db.execute.return_value.fetchall.return_value = [(1, "MCQ", "What is Python?")]

    result = get_all_question(db)

    assert result == [(1, "MCQ", "What is Python?")]
    db.execute.assert_called_once()


def test_create_question(db):
    create_question(db, "MCQ", "What is FastAPI?")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_question(db):
    update_question(db, 1, "TEXT", "Explain SQLAlchemy")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_question(db):
    delete_question(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
