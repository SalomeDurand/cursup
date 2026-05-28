from models.company import Company


def test_company_creation():
    """Création basique d'une entreprise."""
    company = Company(
        id=1,
        company_name="OpenAI",
        sector="IA",
        contact="contact@openai.com",
    )

    assert company.id == 1
    assert company.company_name == "OpenAI"
    assert company.sector == "IA"
    assert company.contact == "contact@openai.com"


def test_company_without_id():
    """Une entreprise peut exister sans id (cas base de données)."""
    company = Company(
        id=None,
        company_name="Startup",
        sector="Tech",
        contact="startup@mail.com",
    )

    assert company.id is None
    assert company.company_name == "Startup"


def test_company_types():
    """Vérifie les types des champs."""
    company = Company(
        id=10,
        company_name="TestCorp",
        sector="Finance",
        contact="test@corp.com",
    )

    assert isinstance(company.id, int)
    assert isinstance(company.company_name, str)
    assert isinstance(company.sector, str)
    assert isinstance(company.contact, str)


def test_company_equality():
    """Les dataclasses sont comparables automatiquement."""
    c1 = Company(
        id=1,
        company_name="Same",
        sector="IT",
        contact="a@b.com",
    )

    c2 = Company(
        id=1,
        company_name="Same",
        sector="IT",
        contact="a@b.com",
    )

    assert c1 == c2
