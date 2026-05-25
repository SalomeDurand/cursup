from models.subject import Subject


def test_subject_creation():
    """Création basique d'une matière."""
    subject = Subject(
        id=1,
        subject_name="Maths",
    )

    assert subject.id == 1
    assert subject.subject_name == "Maths"


def test_subject_without_id():
    """Une matière peut exister sans id (cas base de données)."""
    subject = Subject(
        id=None,
        subject_name="Informatique",
    )

    assert subject.id is None
    assert subject.subject_name == "Informatique"


def test_subject_types():
    """Vérifie les types des champs."""
    subject = Subject(
        id=10,
        subject_name="Physique",
    )

    assert isinstance(subject.id, int)
    assert isinstance(subject.subject_name, str)


def test_subject_equality():
    """Les dataclasses sont comparables automatiquement."""
    s1 = Subject(
        id=1,
        subject_name="Same Subject",
    )

    s2 = Subject(
        id=1,
        subject_name="Same Subject",
    )

    assert s1 == s2
