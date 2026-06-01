import pytest
from models.user_login import UserLogin
from pydantic import ValidationError


def test_user_login_valid():
    """Cas valide : tous les champs sont fournis."""
    user = UserLogin(
        user_number="2024001",
        password="securepwd",
    )

    assert user.user_number == "2024001"
    assert user.password == "securepwd"


def test_user_login_missing_field():
    """Erreur si un champ est manquant."""
    with pytest.raises(ValidationError):
        UserLogin(user_number="2024001")


def test_user_login_types():
    """Vérifie que les types sont respectés."""
    user = UserLogin(
        user_number="2024002",
        password="pwd123",
    )

    assert isinstance(user.user_number, str)
    assert isinstance(user.password, str)


def test_user_login_equality():
    """Les modèles Pydantic sont comparables."""
    u1 = UserLogin(user_number="123", password="abc")
    u2 = UserLogin(user_number="123", password="abc")

    assert u1 == u2
