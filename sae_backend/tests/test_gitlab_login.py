import pytest
from auth.gitlab.login import login
from auth.utils import get_password_hash
from fastapi import HTTPException
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker


def create_temp_db():
    engine = create_engine(
        "sqlite:///:memory:", connect_args={"check_same_thread": False}
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    with engine.connect() as conn:
        conn.execute(
            text(
                "CREATE TABLE Student ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "email VARCHAR(255), "
                "student_number VARCHAR(255), "
                "first_name VARCHAR(255), "
                "last_name VARCHAR(255), "
                "password VARCHAR(255), "
                "roles VARCHAR(255)"
                ")"
            )
        )
        conn.execute(
            text(
                "CREATE TABLE User ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, "
                "email VARCHAR(255), "
                "first_name VARCHAR(255), "
                "last_name VARCHAR(255), "
                "password VARCHAR(255), "
                "roles VARCHAR(255)"
                ")"
            )
        )
        conn.commit()
    return SessionLocal


def test_login_student_success():
    SessionLocal = create_temp_db()
    hashed = get_password_hash("secret")
    db = SessionLocal()
    db.execute(
        text(
            "INSERT INTO Student (email, student_number, "
            "first_name, last_name, password, roles) "
            "VALUES (:email, :student_number, :first_name, :last_name, "
            ":password, :roles)"
        ),
        {
            "email": "student@example.com",
            "student_number": "S123",
            "first_name": "Alice",
            "last_name": "Dupont",
            "password": hashed,
            "roles": "student",
        },
    )
    db.commit()

    result = login("student@example.com", "secret", db)
    assert result["user"]["email"] == "student@example.com"
    assert "token" in result
    db.close()


def test_login_user_without_password_raises():
    SessionLocal = create_temp_db()
    db = SessionLocal()
    db.execute(
        text(
            "INSERT INTO User (email, first_name, "
            "last_name, password, roles) "
            "VALUES (:email, :first_name, :last_name, :password, :roles)"
        ),
        {
            "email": "teacher@example.com",
            "first_name": "Jean",
            "last_name": "Dupont",
            "password": None,
            "roles": "teacher",
        },
    )
    db.commit()

    with pytest.raises(HTTPException) as exc:
        login("teacher@example.com", "secret", db)
    assert exc.value.status_code == 400
    db.close()


def test_login_wrong_password_raises():
    SessionLocal = create_temp_db()
    hashed = get_password_hash("secret")
    db = SessionLocal()
    db.execute(
        text(
            "INSERT INTO User (email, first_name, "
            "last_name, password, roles) "
            "VALUES (:email, :first_name, :last_name, :password, :roles)"
        ),
        {
            "email": "teacher@example.com",
            "first_name": "Jean",
            "last_name": "Dupont",
            "password": hashed,
            "roles": "teacher",
        },
    )
    db.commit()

    with pytest.raises(HTTPException) as exc:
        login("teacher@example.com", "wrong", db)
    assert exc.value.status_code == 401
    db.close()


def test_login_unknown_user_raises():
    SessionLocal = create_temp_db()
    db = SessionLocal()
    with pytest.raises(HTTPException) as exc:
        login("unknown@example.com", "secret", db)
    assert exc.value.status_code == 401
    db.close()
