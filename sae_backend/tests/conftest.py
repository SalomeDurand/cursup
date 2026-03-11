import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text

from auth.jwt_handler import create_access_token
from main import router as app
from core.database.database import get_db, Base

# test DB
TEST_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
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
        conn.execute(text("""
                          CREATE TABLE IF NOT EXISTS Tickets (
                                                                 id INTEGER PRIMARY KEY AUTOINCREMENT,
                                                                 objet VARCHAR(255) NOT NULL,
                              demandeur VARCHAR(255) NOT NULL,
                              status VARCHAR(100) NOT NULL,
                              priorite VARCHAR(100) NOT NULL,
                              assigne VARCHAR(255) NOT NULL,
                              description TEXT,
                              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                              )
                          """))
        conn.commit()
    yield
    with engine.connect() as conn:
        conn.execute(text("DROP TABLE IF EXISTS Tickets"))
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