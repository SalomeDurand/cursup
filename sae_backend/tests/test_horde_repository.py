from unittest.mock import MagicMock

import pytest
from repository.horde_repository import (
    create_horde,
    delete_horde,
    get_all_horde,
    update_horde,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_horde(db):
    db.execute.return_value.fetchall.return_value = [(1, "Horde Alpha", "BUT Info")]

    result = get_all_horde(db)

    assert result == [(1, "Horde Alpha", "BUT Info")]
    db.execute.assert_called_once()


def test_create_horde(db):
    create_horde(db, "Horde Alpha", "BUT Info")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_horde(db):
    update_horde(db, 1, "Horde Beta", "BUT Réseaux")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_horde(db):
    delete_horde(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
