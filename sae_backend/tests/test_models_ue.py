from models.ue import UE


def test_ue_creation():
    """Création basique d'une UE."""
    ue = UE(
        id=1,
        ue_name="UE Mathématiques",
    )

    assert ue.id == 1
    assert ue.ue_name == "UE Mathématiques"


def test_ue_without_id():
    """Une UE peut exister sans id (cas base de données)."""
    ue = UE(
        id=None,
        ue_name="UE Informatique",
    )

    assert ue.id is None
    assert ue.ue_name == "UE Informatique"


def test_ue_types():
    """Vérifie les types des champs."""
    ue = UE(
        id=10,
        ue_name="UE Physique",
    )

    assert isinstance(ue.id, int)
    assert isinstance(ue.ue_name, str)


def test_ue_equality():
    """Les dataclasses sont comparables automatiquement."""
    u1 = UE(
        id=1,
        ue_name="Same UE",
    )

    u2 = UE(
        id=1,
        ue_name="Same UE",
    )

    assert u1 == u2
