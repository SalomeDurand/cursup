import datetime

from models.campaign import Campaign


def test_campaign_creation():
    """Création basique d'une campagne."""
    campaign = Campaign(
        id=1,
        campaign_name="Campagne test",
        start_date=datetime.date(2025, 1, 1),
        end_date=datetime.date(2025, 12, 31),
    )

    assert campaign.id == 1
    assert campaign.campaign_name == "Campagne test"
    assert campaign.start_date == datetime.date(2025, 1, 1)
    assert campaign.end_date == datetime.date(2025, 12, 31)


def test_campaign_without_id():
    """Une campagne peut exister sans id (cas DB)."""
    campaign = Campaign(
        id=None,
        campaign_name="Sans id",
        start_date=datetime.date(2025, 1, 1),
        end_date=datetime.date(2025, 12, 31),
    )

    assert campaign.id is None
    assert campaign.campaign_name == "Sans id"


def test_campaign_types():
    """Vérifie les types des champs."""
    campaign = Campaign(
        id=10,
        campaign_name="Type test",
        start_date=datetime.date(2024, 6, 1),
        end_date=datetime.date(2024, 6, 30),
    )

    assert isinstance(campaign.id, int)
    assert isinstance(campaign.campaign_name, str)
    assert isinstance(campaign.start_date, datetime.date)
    assert isinstance(campaign.end_date, datetime.date)


def test_campaign_equality():
    """Les dataclasses supportent l'égalité automatiquement."""
    c1 = Campaign(
        id=1,
        campaign_name="Equal",
        start_date=datetime.date(2025, 1, 1),
        end_date=datetime.date(2025, 12, 31),
    )

    c2 = Campaign(
        id=1,
        campaign_name="Equal",
        start_date=datetime.date(2025, 1, 1),
        end_date=datetime.date(2025, 12, 31),
    )

    assert c1 == c2
