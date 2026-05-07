import pytest
from auth.jwt_handler import create_access_token
from core.database.database import get_db
from fastapi.testclient import TestClient
from main import app
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# test DB
TEST_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_db():
    with engine.connect() as conn:
        conn.execute(
            text(
                "CREATE TABLE IF NOT EXISTS User ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "last_name VARCHAR(255) NOT NULL, "
                "first_name VARCHAR(255) NOT NULL, "
                "email VARCHAR(255) NOT NULL UNIQUE, "
                "password VARCHAR(255) NOT NULL, "
                "roles TEXT NOT NULL"
                ")"
            )
        )
        conn.execute(
            text(
                "CREATE TABLE IF NOT EXISTS Tickets ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "objet VARCHAR(255) NOT NULL, "
                "demandeur VARCHAR(255) NOT NULL, "
                "status VARCHAR(100) NOT NULL, "
                "priorite VARCHAR(100) NOT NULL, "
                "assigne VARCHAR(255) NOT NULL, "
                "description TEXT, "
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                ")"
            )
        )
        conn.execute(
            text(
                "CREATE TABLE IF NOT EXISTS ProfessionalExperience ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "company_name VARCHAR(255) NOT NULL, "
                "job_title VARCHAR(255) NOT NULL, "
                "start_date DATE, "
                "end_date DATE, "
                "description TEXT, "
                "skills_details TEXT, "
                "improvement TEXT"
                ")"
            )
        )
        conn.execute(
            text(
                "INSERT OR IGNORE INTO User (last_name,"
                "first_name, email, password, roles) "
                "VALUES ('User', 'Admin', 'admin@example.com', "
                "'$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', "
                '\'["user", "admin"]\')'
            )
        )
        conn.commit()
    yield
    with engine.connect() as conn:
        conn.execute(text("DROP TABLE IF EXISTS User"))
        conn.execute(text("DROP TABLE IF EXISTS Tickets"))
        conn.execute(text("DROP TABLE IF EXISTS ProfessionalExperience"))
        conn.commit()


@pytest.fixture
def client():
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def normal_user_token():
    return create_access_token(subject="john@example.com", roles=["user"])


@pytest.fixture
def admin_user_token():
    return create_access_token(subject="admin@example.com", roles=["user", "admin"])


# --- /users/get_all_users (route publique) ---


class TestGetAllUsersPublic:
    def test_returns_list(self, client):
        response = client.get("/api/users/get_all_users")
        assert response.status_code == 200
        assert isinstance(response.json(), list)

    def test_contains_seeded_user(self, client):
        response = client.get("/api/users/get_all_users")
        emails = [u["email"] for u in response.json()]
        assert "admin@example.com" in emails


# --- GET /users/ (admin only) ---


class TestGetAllUsersAdmin:
    def test_admin_can_access(self, client, admin_user_token):
        response = client.get(
            "/api/users/",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        assert isinstance(response.json(), list)

    def test_no_token_is_rejected(self, client):
        response = client.get("/api/users/")
        assert response.status_code in (401, 403)

    def test_non_admin_is_rejected(self, client, normal_user_token):
        response = client.get(
            "/api/users/",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 403


# --- GET /users/me ---


class TestGetMe:
    def test_me_returns_user_info(self, client, admin_user_token):
        response = client.get(
            "/api/users/me",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "admin@example.com"
        assert "full_name" in data
        assert "roles" in data

    def test_me_no_token_is_rejected(self, client):
        response = client.get("/api/users/me")
        assert response.status_code in (401, 403)

    def test_me_unknown_user_returns_404(self, client, normal_user_token):
        # normal_user_token est pour john@example.com qui n'est pas en base
        response = client.get(
            "/api/users/me",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 404


# --- GET /admin/status ---


class TestAdminStatus:
    def test_admin_gets_status(self, client, admin_user_token):
        response = client.get(
            "/admin/status",
            headers={"Authorization": f"Bearer {admin_user_token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "OK"
        assert data["user_email"] == "admin@example.com"
        assert "message" in data

    def test_no_token_is_rejected(self, client):
        response = client.get("/admin/status")
        assert response.status_code in (401, 403)

    def test_non_admin_is_rejected(self, client, normal_user_token):
        response = client.get(
            "/admin/status",
            headers={"Authorization": f"Bearer {normal_user_token}"},
        )
        assert response.status_code == 403


# --- GET / et /health (routes de base) ---


class TestBaseRoutes:
    def test_root(self, client):
        response = client.get("/")
        assert response.status_code == 200
        assert response.json() == {"message": "Welcome to FastAPI Project"}

    def test_health(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}
