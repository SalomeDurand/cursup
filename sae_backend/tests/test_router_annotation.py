from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from main import app


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_get_all_annotation_success(client):
    """Retourne la liste des annotations."""

    fake_annotations = [
        {
            "id": 1,
            "title": "Annotation 1",
        },
        {
            "id": 2,
            "title": "Annotation 2",
        },
    ]

    with patch(
        "routers.annotation.get_all_annotation",
        return_value=fake_annotations,
    ):
        response = client.get("/annotation/get_all_annotation")

    assert response.status_code == 200
    assert response.json() == fake_annotations


def test_get_all_annotation_empty_list(client):
    """Retourne une liste vide si aucune annotation."""

    with patch(
        "routers.annotation.get_all_annotation",
        return_value=[],
    ):
        response = client.get("/annotation/get_all_annotation")

    assert response.status_code == 200
    assert response.json() == []


def test_get_all_annotation_exception(client):
    """Erreur interne → retourne 500."""

    with patch(
        "routers.annotation.get_all_annotation",
        side_effect=Exception("DB error"),
    ):
        response = client.get("/annotation/get_all_annotation")

    assert response.status_code == 500
