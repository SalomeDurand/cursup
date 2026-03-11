import pytest
from auth.jwt_handler import create_access_token
from core.database.database import get_db
from fastapi.testclient import TestClient
from main import router as app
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
        conn.commit()
    yield
    with engine.connect() as conn:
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
