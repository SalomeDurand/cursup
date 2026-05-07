import pytest
from fastapi.testclient import TestClient
from auth.jwt_handler import create_access_token
from main import app


@pytest.fixture
def client(client):
    return client


def admin_token():
    return create_access_token(subject="admin@example.com", roles=["admin"])


def student_token():
    return create_access_token(subject="student@example.com", roles=["student"])


def test_admin_status_with_admin_token(client: TestClient):
    headers = {"Authorization": f"Bearer {admin_token()}"}
    response = client.get("/admin/status", headers=headers)
    assert response.status_code == 200
    assert response.json()["user_email"] == "admin@example.com"


def test_admin_status_with_student_token(client: TestClient):
    headers = {"Authorization": f"Bearer {student_token()}"}
    response = client.get("/admin/status", headers=headers)
    assert response.status_code == 403


def test_admin_status_without_token(client: TestClient):
    response = client.get("/admin/status")
    assert response.status_code == 401