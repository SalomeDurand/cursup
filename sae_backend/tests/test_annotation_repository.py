from unittest.mock import MagicMock

from repository.annotation_repository import (
    create_annotation,
    delete_annotation,
    get_all_annotation,
    update_annotation,
)


def test_get_all_annotation_returns_results():
    db = MagicMock()

    fake_rows = [
        {"id": 1, "content": "Test 1"},
        {"id": 2, "content": "Test 2"},
    ]

    mock_result = MagicMock()
    mock_result.fetchall.return_value = fake_rows

    db.execute.return_value = mock_result

    result = get_all_annotation(db)

    assert result == fake_rows
    db.execute.assert_called_once()


def test_create_annotation_executes_insert_and_commit():
    db = MagicMock()

    create_annotation(
        db,
        content="Nouvelle annotation",
        date="2025-05-20",
    )

    db.execute.assert_called_once()
    db.commit.assert_called_once()

    args, kwargs = db.execute.call_args

    assert "INSERT INTO Annotation" in str(args[0])
    assert kwargs == {}


def test_update_annotation_executes_update_and_commit():
    db = MagicMock()

    update_annotation(
        db,
        id=1,
        content="Annotation modifiée",
        date="2025-05-21",
    )

    db.execute.assert_called_once()
    db.commit.assert_called_once()

    args, kwargs = db.execute.call_args

    assert "UPDATE Annotation" in str(args[0])
    assert kwargs == {}


def test_delete_annotation_executes_delete_and_commit():
    db = MagicMock()

    delete_annotation(db, id=1)

    db.execute.assert_called_once()
    db.commit.assert_called_once()

    args, kwargs = db.execute.call_args

    assert "DELETE FROM Annotation" in str(args[0])
    assert kwargs == {}
