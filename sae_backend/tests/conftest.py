import os

# Use an isolated SQLite test database for tests.
os.environ["TEST_DATABASE_URL"] = "sqlite:///./test.db"

import pytest  # noqa: E402
from auth.jwt_handler import create_access_token  # noqa: E402
from core.database.database import get_db  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from main import app  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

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
                "CREATE TABLE IF NOT EXISTS AlumniProfile ("  
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "user_id INTEGER NOT NULL UNIQUE"
                ")"
            )
        )
        conn.execute(
            text(
                "CREATE TABLE IF NOT EXISTS ProfessionalExperience ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "alumni_profile_id INTEGER NOT NULL, "  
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
                "CREATE TABLE IF NOT EXISTS StudentProfile ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "email VARCHAR(255) NOT NULL UNIQUE, "
                "last_name VARCHAR(255) NOT NULL, "
                "first_name VARCHAR(255) NOT NULL, "
                "last_name_normalized VARCHAR(255) NOT NULL, "
                "first_name_normalized VARCHAR(255) NOT NULL"
                ")"
            )
        )
        conn.execute(
            text(
                "INSERT OR IGNORE INTO StudentProfile "
                "(email, first_name, last_name, first_name_normalized, "
                "last_name_normalized) "
                "VALUES "
                "('alice.dupont@etu.iut.fr', 'Alice', 'Dupont', 'alice', 'dupont'), "
                "('bob.martin@etu.iut.fr', 'Bob', 'Martin', 'bob', 'martin'), "
                "('clara.bernard@etu.iut.fr', 'Clara', 'Bernard', 'clara', 'bernard')"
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
        conn.execute(text("DROP TABLE IF EXISTS AlumniProfile"))        
        conn.execute(text("DROP TABLE IF EXISTS ProfessionalExperience"))
        conn.execute(text("DROP TABLE IF EXISTS StudentProfile"))
        conn.execute(text("DROP TABLE IF EXISTS StudentGrade"))
        conn.execute(text("DROP TABLE IF EXISTS StudentInternship"))
        conn.execute(text("DROP TABLE IF EXISTS Project"))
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
