from models.horde import Horde


def test_horde_creation():
    """Création basique d'une horde."""
    horde = Horde(
        id=1,
        horde_name="Horde Alpha",
        cohort_course="BUT Informatique",
    )

    assert horde.id == 1
    assert horde.horde_name == "Horde Alpha"
    assert horde.cohort_course == "BUT Informatique"


def test_horde_without_id():
    """Une horde peut exister sans id (cas base de données)."""
    horde = Horde(
        id=None,
        horde_name="Horde Beta",
        cohort_course="BUT Réseaux",
    )

    assert horde.id is None
    assert horde.horde_name == "Horde Beta"


def test_horde_types():
    """Vérifie les types des champs."""
    horde = Horde(
        id=10,
        horde_name="Horde Gamma",
        cohort_course="BUT Info",
    )

    assert isinstance(horde.id, int)
    assert isinstance(horde.horde_name, str)
    assert isinstance(horde.cohort_course, str)


def test_horde_equality():
    """Les dataclasses sont comparables automatiquement."""
    h1 = Horde(
        id=1,
        horde_name="Same Horde",
        cohort_course="BUT Info",
    )

    h2 = Horde(
        id=1,
        horde_name="Same Horde",
        cohort_course="BUT Info",
    )

    assert h1 == h2
