import pytest
from auth.jwt_handler import create_refresh_token
from fastapi.testclient import TestClient

# ─── Login ────────────────────────────────────────────────────────────────────


@pytest.mark.skip(reason="need a user in DB")
def test_login_success(client: TestClient):
    login_data = {"username": "john@example.com", "password": "secret"}
    response = client.post("/api/auth/login", data=login_data)
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert "refresh_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_login_wrong_password(client: TestClient):
    login_data = {"username": "john@example.com", "password": "wrong"}
    response = client.post("/api/auth/login", data=login_data)
    assert response.status_code == 401
    assert "detail" in response.json()


def test_login_unknown_user(client: TestClient):
    response = client.post(
        "/api/auth/login", data={"username": "unknown", "password": "x"}
    )
    assert response.status_code == 401


def test_login_missing_fields(client: TestClient):
    response = client.post("/api/auth/login", data={"username": "john@example.com"})
    assert response.status_code == 422


def test_login_empty_body(client: TestClient):
    response = client.post("/api/auth/login", data={})
    assert response.status_code == 422


def test_login_with_existing_admin_user(client: TestClient):
    """L'admin créé en DB doit pouvoir se connecter avec le bon mot de passe."""
    response = client.post(
        "/api/auth/login",
        data={"username": "admin@example.com", "password": "secret"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


def test_login_admin_wrong_password(client: TestClient):
    response = client.post(
        "/api/auth/login",
        data={"username": "admin@example.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401


# ─── Refresh token ────────────────────────────────────────────────────────────


def test_refresh_with_invalid_token(client: TestClient):
    response = client.post("/api/auth/refresh", json={"refresh_token": "not.a.token"})
    assert response.status_code == 403


def test_refresh_with_access_token_instead_of_refresh(
    client: TestClient, normal_user_token: str
):
    """Passer un access token comme refresh token doit retourner 403."""
    response = client.post(
        "/api/auth/refresh", json={"refresh_token": normal_user_token}
    )
    assert response.status_code == 403
    assert response.json()["detail"] == "Invalid token type"


def test_refresh_with_empty_token(client: TestClient):
    response = client.post("/api/auth/refresh", json={"refresh_token": ""})
    assert response.status_code == 403


def test_refresh_missing_body(client: TestClient):
    response = client.post("/api/auth/refresh", json={})
    assert response.status_code == 422


def test_refresh_with_valid_refresh_token(client: TestClient):
    """Un refresh token valide pour un user existant en DB doit retourner un nouveau
    token."""
    refresh_token = create_refresh_token(subject="admin@example.com")
    response = client.post("/api/auth/refresh", json={"refresh_token": refresh_token})
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


def test_refresh_with_unknown_user(client: TestClient):
    """Un refresh token valide mais pour un user inexistant doit retourner 404."""
    refresh_token = create_refresh_token(subject="nobody@example.com")
    response = client.post("/api/auth/refresh", json={"refresh_token": refresh_token})
    assert response.status_code == 404


def test_refresh_token_is_different_from_access_token(client: TestClient):
    """Le refresh token retourné ne doit pas être identique à l'access token."""
    refresh_token = create_refresh_token(subject="admin@example.com")
    response = client.post("/api/auth/refresh", json={"refresh_token": refresh_token})
    assert response.status_code == 200
    data = response.json()
    assert data["access_token"] != data["refresh_token"]


# ─── Routes protégées ─────────────────────────────────────────────────────────


@pytest.mark.skip(reason="need a user in DB")
def test_protected_route(client: TestClient, normal_user_token: str):
    headers = {"Authorization": f"Bearer {normal_user_token}"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "john@example.com"


def test_admin_route_with_normal_user(client: TestClient, normal_user_token: str):
    headers = {"Authorization": f"Bearer {normal_user_token}"}
    response = client.get("/api/users/", headers=headers)
    assert response.status_code == 403


def test_admin_route_with_admin_user(client: TestClient, admin_user_token: str):
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    response = client.get("/api/users/", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_protected_route_without_token(client: TestClient):
    response = client.get("/api/users/me")
    assert response.status_code == 401


def test_protected_route_with_malformed_token(client: TestClient):
    headers = {"Authorization": "Bearer this.is.garbage"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 403


def test_protected_route_with_wrong_scheme(client: TestClient):
    headers = {"Authorization": "Basic dXNlcjpwYXNz"}
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 401


def test_protected_route_with_admin_token(client: TestClient, admin_user_token: str):
    """Un admin token valide doit accéder aux routes protégées."""
    headers = {"Authorization": f"Bearer {admin_user_token}"}
    response = client.get("/api/users/", headers=headers)
    assert response.status_code == 200


# ─── authenticate_user (tests unitaires) ─────────────────────────────────────


def test_authenticate_user_not_found(client: TestClient):
    """authenticate_user retourne None si l'email n'existe pas."""
    from routers.auth import authenticate_user
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(
        "sqlite:///./test.db", connect_args={"check_same_thread": False}
    )
    Session = sessionmaker(bind=engine)
    db = Session()
    try:
        result = authenticate_user("notfound@example.com", "password", db)
        assert result is None
    finally:
        db.close()


def test_authenticate_user_wrong_password(client: TestClient):
    """authenticate_user retourne None si le mot de passe est incorrect."""
    from routers.auth import authenticate_user
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(
        "sqlite:///./test.db", connect_args={"check_same_thread": False}
    )
    Session = sessionmaker(bind=engine)
    db = Session()
    try:
        result = authenticate_user("admin@example.com", "wrongpassword", db)
        assert result is None
    finally:
        db.close()


def test_authenticate_user_success(client: TestClient):
    """authenticate_user retourne le user si les credentials sont corrects."""
    from routers.auth import authenticate_user
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(
        "sqlite:///./test.db", connect_args={"check_same_thread": False}
    )
    Session = sessionmaker(bind=engine)
    db = Session()
    try:
        result = authenticate_user("admin@example.com", "secret", db)
        assert result is not None
        assert result["email"] == "admin@example.com"
    finally:
        db.close()


# ─── get_current_user (tests unitaires) ──────────────────────────────────────


def test_get_current_user_invalid_token(client: TestClient):
    """get_current_user lève 401 avec un token invalide."""
    import asyncio

    from fastapi import HTTPException
    from routers.auth import get_current_user

    with pytest.raises(HTTPException) as exc:
        asyncio.get_event_loop().run_until_complete(
            get_current_user(token="garbage.token.here")
        )
    assert exc.value.status_code == 401


def test_get_current_user_token_without_sub(client: TestClient):
    """get_current_user lève 401 si le token n'a pas de sub."""
    import asyncio

    from core.config import settings
    from fastapi import HTTPException
    from jose import jwt
    from routers.auth import get_current_user

    token = jwt.encode(
        {"data": "no_sub"}, settings.SECRET_KEY, algorithm=settings.ALGORITHM
    )

    with pytest.raises(HTTPException) as exc:
        asyncio.get_event_loop().run_until_complete(get_current_user(token=token))
    assert exc.value.status_code == 401
