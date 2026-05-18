import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from utils.student_matcher import (
    find_student_by_name,
    get_student_email_by_name,
    normalize_api_data,
    normalize_name,
    upsert_student_profile,
)

engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db():
    session = TestingSessionLocal()
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS StudentProfile (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email VARCHAR(255) NOT NULL UNIQUE,
                last_name VARCHAR(255) NOT NULL,
                first_name VARCHAR(255) NOT NULL,
                last_name_normalized VARCHAR(255) NOT NULL,
                first_name_normalized VARCHAR(255) NOT NULL
            )
        """))
        conn.commit()
    try:
        yield session
    finally:
        session.close()
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE IF EXISTS StudentProfile"))
            conn.commit()


# --- normalize_name ---


class TestNormalizeName:
    def test_lowercase(self):
        assert normalize_name("DUPONT") == "dupont"

    def test_strips_whitespace(self):
        assert normalize_name("  alice  ") == "alice"

    def test_removes_accents(self):
        assert normalize_name("Éléonore") == "eleonore"
        assert normalize_name("Ançois") == "ancois"
        assert normalize_name("Héloïse") == "heloise"

    def test_preserves_hyphen(self):
        assert normalize_name("Jean-Pierre") == "jean-pierre"

    def test_empty_string(self):
        assert normalize_name("") == ""

    def test_none_returns_empty(self):
        assert normalize_name(None) == ""

    def test_already_normalized(self):
        assert normalize_name("dupont") == "dupont"

    def test_mixed_case_and_accents(self):
        assert normalize_name("BÉATRICE") == "beatrice"


# --- upsert_student_profile ---


class TestUpsertStudentProfile:
    def test_insert_new_profile(self, db):
        student_id = upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        assert isinstance(student_id, int)
        assert student_id > 0

    def test_insert_stores_normalized_names(self, db):
        upsert_student_profile(db, "alice@test.fr", "Éléonore", "Dupont")
        with engine.connect() as conn:
            row = conn.execute(
                text(
                    "SELECT first_name_normalized, last_name_normalized FROM "
                    "StudentProfile WHERE email = 'alice@test.fr'"
                )
            ).fetchone()
        assert row[0] == "eleonore"
        assert row[1] == "dupont"

    def test_update_existing_profile(self, db):
        id1 = upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        id2 = upsert_student_profile(db, "alice@test.fr", "Alice", "Martin")
        assert id1 == id2
        with engine.connect() as conn:
            row = conn.execute(
                text(
                    "SELECT last_name FROM StudentProfile WHERE email = 'alice@test.fr'"
                )
            ).fetchone()
        assert row[0] == "Martin"

    def test_two_different_students(self, db):
        id1 = upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        id2 = upsert_student_profile(db, "bob@test.fr", "Bob", "Martin")
        assert id1 != id2


# --- find_student_by_name ---


class TestFindStudentByName:
    def test_found(self, db):
        upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        result = find_student_by_name(db, "Alice", "Dupont")
        assert result is not None
        assert result[1] == "alice@test.fr"

    def test_not_found(self, db):
        result = find_student_by_name(db, "Inconnu", "Personne")
        assert result is None

    def test_case_insensitive(self, db):
        upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        result = find_student_by_name(db, "ALICE", "DUPONT")
        assert result is not None
        assert result[1] == "alice@test.fr"

    def test_accent_insensitive(self, db):
        upsert_student_profile(db, "eleo@test.fr", "Éléonore", "Dupont")
        result = find_student_by_name(db, "Eleonore", "Dupont")
        assert result is not None
        assert result[1] == "eleo@test.fr"

    def test_returns_tuple_with_id_and_email(self, db):
        upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        result = find_student_by_name(db, "Alice", "Dupont")
        assert isinstance(result, tuple)
        assert len(result) == 2


# --- get_student_email_by_name ---


class TestGetStudentEmailByName:
    def test_found(self, db):
        upsert_student_profile(db, "alice@test.fr", "Alice", "Dupont")
        email = get_student_email_by_name(db, "Alice", "Dupont")
        assert email == "alice@test.fr"

    def test_not_found_returns_none(self, db):
        email = get_student_email_by_name(db, "Inconnu", "Personne")
        assert email is None

    def test_accent_insensitive(self, db):
        upsert_student_profile(db, "heloise@test.fr", "Héloïse", "Bernard")
        email = get_student_email_by_name(db, "Heloise", "Bernard")
        assert email == "heloise@test.fr"


# --- normalize_api_data ---


class TestNormalizeApiData:
    def test_basic_mapping(self):
        data = {"studentFirstName": "Alice", "studentName": "Dupont"}
        mapping = {"first_name": "studentFirstName", "last_name": "studentName"}
        result = normalize_api_data(data, mapping)
        assert result["first_name"] == "Alice"
        assert result["last_name"] == "Dupont"

    def test_default_keys_when_no_mapping(self):
        data = {"first_name": "Alice", "last_name": "Dupont"}
        result = normalize_api_data(data, {})
        assert result["first_name"] == "Alice"
        assert result["last_name"] == "Dupont"

    def test_missing_field_returns_empty_string(self):
        data = {"studentFirstName": "Alice"}
        mapping = {"first_name": "studentFirstName", "last_name": "studentName"}
        result = normalize_api_data(data, mapping)
        assert result["first_name"] == "Alice"
        assert result["last_name"] == ""

    def test_empty_data(self):
        result = normalize_api_data({}, {})
        assert result["first_name"] == ""
        assert result["last_name"] == ""

    def test_partial_mapping(self):
        data = {"nom": "Dupont", "first_name": "Alice"}
        mapping = {"last_name": "nom"}
        result = normalize_api_data(data, mapping)
        assert result["last_name"] == "Dupont"
        assert result["first_name"] == "Alice"
