import datetime

from models.annotation import Annotation


def test_annotation_creation():
    """Création simple d'une annotation."""
    ann = Annotation(
        id=1,
        content="Test annotation",
        date=datetime.date(2025, 5, 20),
    )

    assert ann.id == 1
    assert ann.content == "Test annotation"
    assert ann.date == datetime.date(2025, 5, 20)


def test_annotation_without_id():
    """Une annotation peut être créée sans id (cas DB)."""
    ann = Annotation(
        id=None,
        content="Sans id",
        date=datetime.date(2025, 5, 20),
    )

    assert ann.id is None
    assert ann.content == "Sans id"


def test_annotation_type_validation():
    """Vérifie que les types sont bien stockés."""
    ann = Annotation(
        id=10,
        content="Type test",
        date=datetime.date(2024, 1, 1),
    )

    assert isinstance(ann.id, int)
    assert isinstance(ann.content, str)
    assert isinstance(ann.date, datetime.date)


def test_annotation_equality():
    """Les dataclasses supportent l'égalité automatiquement."""
    a1 = Annotation(
        id=1,
        content="Same",
        date=datetime.date(2024, 1, 1),
    )

    a2 = Annotation(
        id=1,
        content="Same",
        date=datetime.date(2024, 1, 1),
    )

    assert a1 == a2
