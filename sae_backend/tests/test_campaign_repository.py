from unittest.mock import MagicMock

import pytest
from repository.campaign_repository import (
    create_campaign,
    delete_campaign,
    get_all_campaign,
    update_campaign,
)


@pytest.fixture
def db():
    db = MagicMock()
    db.execute.return_value.fetchall.return_value = []
    return db


def test_get_all_campaign(db):
    db.execute.return_value.fetchall.return_value = [
        (1, "Campagne A", "2025-01-01", "2025-06-01"),
        (2, "Campagne B", "2025-02-01", "2025-07-01"),
    ]

    result = get_all_campaign(db)

    assert result == [
        (1, "Campagne A", "2025-01-01", "2025-06-01"),
        (2, "Campagne B", "2025-02-01", "2025-07-01"),
    ]
    db.execute.assert_called_once()


def test_create_campaign(db):
    create_campaign(db, "Campagne X", "2025-01-01", "2025-12-31")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_update_campaign(db):
    update_campaign(db, 1, "Campagne Y", "2025-03-01", "2025-09-01")

    db.execute.assert_called_once()
    db.commit.assert_called_once()


def test_delete_campaign(db):
    delete_campaign(db, 1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()
