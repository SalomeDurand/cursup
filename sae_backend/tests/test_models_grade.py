import datetime

from app.models.grade import Grade
from app.models.subject import Subject


def test_grade_attribute_assignment():
    """Vérifie qu'on peut assigner les attributs manuellement."""
    subject = Subject()

    grade = Grade()
    grade.id = 1
    grade.subject = subject
    grade.value = "15"
    grade.date = datetime.date(2025, 5, 20)

    assert grade.id == 1
    assert grade.subject == subject
    assert grade.value == "15"
    assert grade.date == datetime.date(2025, 5, 20)


def test_grade_optional_id():
    """L'id peut être None."""
    subject = Subject()

    grade = Grade()
    grade.id = None
    grade.subject = subject
    grade.value = "12"
    grade.date = datetime.date(2025, 1, 1)

    assert grade.id is None


def test_grade_types():
    """Vérifie les types des champs."""
    subject = Subject()

    grade = Grade()
    grade.id = 10
    grade.subject = subject
    grade.value = "18"
    grade.date = datetime.date(2024, 6, 1)

    assert isinstance(grade.id, int)
    assert isinstance(grade.subject, Subject)
    assert isinstance(grade.value, str)
    assert isinstance(grade.date, datetime.date)
