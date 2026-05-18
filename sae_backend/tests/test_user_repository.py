import json

import pytest
from repository.user_repository import (
    create_user,
    delete_user,
    get_all_users,
    get_user_by_email,
    update_user,
)
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db():
    session = TestingSessionLocal()
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS User (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                last_name VARCHAR(255),
                first_name VARCHAR(255),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255),
                roles TEXT
            )
        """))
        conn.commit()
    try:
        yield session
    finally:
        session.close()
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE IF EXISTS User"))
            conn.commit()


SAMPLE_USER = {
    "last_name": "Dupont",
    "first_name": "Alice",
    "email": "alice@test.fr",
    "password": "hashed_pw",
    "roles": json.dumps(["admin"]),
}


# --- get_all_users ---


def test_get_all_users_empty(db):
    result = get_all_users(db)
    assert result == []


def test_get_all_users_returns_list_of_dicts(db):
    create_user(db, SAMPLE_USER)
    result = get_all_users(db)
    assert len(result) == 1
    assert isinstance(result[0], dict)
    assert result[0]["email"] == "alice@test.fr"


def test_get_all_users_multiple(db):
    create_user(db, SAMPLE_USER)
    create_user(db, {**SAMPLE_USER, "email": "bob@test.fr"})
    result = get_all_users(db)
    assert len(result) == 2


# --- create_user ---


def test_create_user(db):
    create_user(db, SAMPLE_USER)
    result = get_all_users(db)
    assert len(result) == 1
    assert result[0]["last_name"] == "Dupont"
    assert result[0]["first_name"] == "Alice"


def test_create_user_stores_roles_as_json(db):
    create_user(db, SAMPLE_USER)
    result = get_all_users(db)
    assert result[0]["roles"] == json.dumps(["admin"])


# --- get_user_by_email ---


def test_get_user_by_email_found(db):
    create_user(db, SAMPLE_USER)
    user = get_user_by_email(db, "alice@test.fr")
    assert user is not None
    assert user["email"] == "alice@test.fr"
    assert user["hashed_password"] == "hashed_pw"
    assert user["full_name"] == "Alice Dupont"
    assert user["roles"] == ["admin"]
    assert user["is_active"] is True


def test_get_user_by_email_not_found(db):
    result = get_user_by_email(db, "unknown@test.fr")
    assert result is None


def test_get_user_by_email_roles_parsed_as_list(db):
    create_user(db, {**SAMPLE_USER, "roles": json.dumps(["admin", "teacher"])})
    user = get_user_by_email(db, "alice@test.fr")
    assert isinstance(user["roles"], list)
    assert "teacher" in user["roles"]


# --- update_user ---


def test_update_user(db):
    create_user(db, SAMPLE_USER)
    user_id = get_all_users(db)[0]["id"]
    update_user(
        db,
        user_id,
        {
            "last_name": "Martin",
            "first_name": "Alice",
            "email": "alice@test.fr",
            "password": "new_pw",
            "roles": json.dumps(["student"]),
        },
    )
    user = get_user_by_email(db, "alice@test.fr")
    assert user["hashed_password"] == "new_pw"
    assert user["roles"] == ["student"]
    assert user["full_name"] == "Alice Martin"


def test_update_user_nonexistent(db):
    update_user(
        db,
        9999,
        {
            "last_name": "Ghost",
            "first_name": "Nobody",
            "email": "ghost@test.fr",
            "password": "pw",
            "roles": json.dumps([]),
        },
    )


# --- delete_user ---


def test_delete_user(db):
    create_user(db, SAMPLE_USER)
    user_id = get_all_users(db)[0]["id"]
    delete_user(db, user_id)
    assert get_all_users(db) == []


def test_delete_user_nonexistent(db):
    delete_user(db, 9999)
