import pytest
from fastapi.testclient import TestClient


@pytest.mark.skip(reason="need a user in DB")
def test_login_success(client: TestClient):
    """Test successful login"""
    login_data = {"username": "john@example.com", "password": "secret"}
    response = client.post("/api/auth/login", data=login_data)
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert "refresh_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_login_wrong_password(client: TestClient):
    """Test login with wrong password"""
    login_data = {"username": "john@example.com", "password": "wrong"}
    response = client.post("/api/auth/login", data=login_data)
    assert response.status_code == 401
    assert "detail" in response.json()


@pytest.mark.skip(reason="need a user in DB")
def test_protected_route(client: TestClient, normal_user_token: str):
    """Test accessing protected route with valid token"""
    headers = {"Authorization": f"Bearer {normal_user_token}"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "john@example.com"


def test_admin_route_with_normal_user(client: TestClient, normal_user_token: str):
    """Test accessing admin route with normal user token"""
    headers = {"Authorization": f"Bearer {normal_user_token}"}
    response = client.get("/api/users/", headers=headers)
    assert response.status_code == 403


def test_admin_route_with_admin_user(client: TestClient, admin_user_token: str):
    """Test accessing admin route with admin token"""
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    response = client.get("/api/users/", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_login_unknown_user(client: TestClient):
    """Unknown user number returns 401"""
    response = client.post(
        "/api/auth/login", data={"username": "unknown", "password": "x"}
    )
    assert response.status_code == 401


def test_login_missing_fields(client: TestClient):
    """Missing password field returns 422"""
    response = client.post("/api/auth/login", data={"username": "john@example.com"})
    assert response.status_code == 422


def test_login_empty_body(client: TestClient):
    """Empty body returns 422"""
    response = client.post("/api/auth/login", data={})
    assert response.status_code == 422


def test_refresh_with_invalid_token(client: TestClient):
    """Garbage refresh token returns 403"""
    response = client.post("/api/auth/refresh", json={"refresh_token": "not.a.token"})
    assert response.status_code == 403


def test_refresh_with_access_token_instead_of_refresh(
    client: TestClient, normal_user_token: str
):
    """Passing an access token as refresh token returns 403 (wrong token_type)"""
    response = client.post(
        "/api/auth/refresh", json={"refresh_token": normal_user_token}
    )
    assert response.status_code == 403
    assert response.json()["detail"] == "Invalid token type"


def test_refresh_with_empty_token(client: TestClient):
    """Empty refresh token string returns 403"""
    response = client.post("/api/auth/refresh", json={"refresh_token": ""})
    assert response.status_code == 403


def test_refresh_missing_body(client: TestClient):
    """Missing refresh_token field returns 422"""
    response = client.post("/api/auth/refresh", json={})
    assert response.status_code == 422


def test_protected_route_without_token(client: TestClient):
    """No token returns 401"""
    response = client.get("/api/users/me")
    assert response.status_code == 401


def test_protected_route_with_malformed_token(client: TestClient):
    """Malformed bearer token returns 403"""
    headers = {"Authorization": "Bearer this.is.garbage"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 403


def test_protected_route_with_wrong_scheme(client: TestClient):
    """Basic auth scheme instead of Bearer returns 401"""
    headers = {"Authorization": "Basic dXNlcjpwYXNz"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 401
