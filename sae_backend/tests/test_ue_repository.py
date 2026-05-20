from unittest.mock import MagicMock

import pytest
from repository.ue_repository import (
    create_ue,
    delete_ue,
    get_all_ue,
    update_ue,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_ue(db):
    db.execute.return_value.fetchall.return_value = [
        (1, "UE Math"),
        (2, "UE Info"),
    ]

    result = get_all_ue(db)

    assert result == [(1, "UE Math"), (2, "UE Info")]
    db.execute.assert_called_once()


def test_create_ue(db):
    create_ue(db, "UE Physique")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_ue(db):
    update_ue(db, 1, "UE Chimie")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_ue(db):
    delete_ue(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
