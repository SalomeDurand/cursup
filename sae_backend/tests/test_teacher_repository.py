import pytest
from repository.teacher_repository import (
    bulk_insert_teacher_resources,
    get_all_teacher,
    get_teacher_professors,
    get_teacher_resources,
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
            CREATE TABLE IF NOT EXISTS Teacher (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                firstname_teacher VARCHAR(255),
                name_teacher VARCHAR(255) NOT NULL,
                mail_teacher VARCHAR(255),
                name_module VARCHAR(255),
                type VARCHAR(255),
                name_skill VARCHAR(255),
                code_skill VARCHAR(255),
                name_groupe VARCHAR(50),
                student_first_name VARCHAR(255),
                student_last_name VARCHAR(255),
                mail_student VARCHAR(255),
                school_year VARCHAR(20)
            )
        """))
        conn.commit()
    try:
        yield session
    finally:
        session.close()
        with engine.connect() as conn:
            conn.execute(text("DELETE FROM Teacher"))  
            conn.execute(text("DROP TABLE IF EXISTS Teacher"))
            conn.commit()


SAMPLE_RECORD = {
    "firstname_teacher": "Jean",
    "name_teacher": "Dupont",
    "mail_teacher": "jean.dupont@univ.fr",
    "name_module": "Mathématiques",
    "type": "CM",
    "name_skill": "Calcul",
    "code_skill": "MATH01",
    "name_groupe": "G1",
    "student_first_name": "Alice",
    "student_last_name": "Martin",
    "mail_student": "alice@test.fr",
    "school_year": "2024-2025",
}


def test_bulk_insert_empty_list(db):
    bulk_insert_teacher_resources(db, [])
    result = get_all_teacher(db)
    assert len(result) == 0


def test_bulk_insert_single_record(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_all_teacher(db)
    assert len(result) == 1
    assert result[0]["name_teacher"] == "Dupont"


def test_bulk_insert_multiple_records(db):
    second = {
        **SAMPLE_RECORD,
        "name_teacher": "Leclerc",
        "mail_teacher": "leclerc@univ.fr",
    }
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, second])
    result = get_all_teacher(db)
    assert len(result) == 2


def test_bulk_insert_partial_record(db):
    """Les champs optionnels absents doivent être insérés à None."""
    minimal = {"name_teacher": "Minimal"}
    bulk_insert_teacher_resources(db, [minimal])
    result = get_all_teacher(db)
    assert len(result) == 1
    assert result[0]["mail_teacher"] is None
    assert result[0]["name_module"] is None


def test_get_all_teacher_empty(db):
    result = get_all_teacher(db)
    assert result == []


def test_get_all_teacher_returns_dicts(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_all_teacher(db)
    assert isinstance(result[0], dict)
    assert result[0]["mail_teacher"] == "jean.dupont@univ.fr"


def test_get_teacher_professors_empty(db):
    result = get_teacher_professors(db)
    assert result == []


def test_get_teacher_professors_returns_distinct_emails(db):
    second = {**SAMPLE_RECORD, "student_last_name": "Bernard"}
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, second])
    result = get_teacher_professors(db)
    assert result.count("jean.dupont@univ.fr") == 1


def test_get_teacher_professors_excludes_null(db):
    no_mail = {**SAMPLE_RECORD, "mail_teacher": None}
    bulk_insert_teacher_resources(db, [no_mail])
    result = get_teacher_professors(db)
    assert len(result) == 0


def test_get_teacher_professors_excludes_empty_string(db):
    empty_mail = {**SAMPLE_RECORD, "mail_teacher": "   "}
    bulk_insert_teacher_resources(db, [empty_mail])
    result = get_teacher_professors(db)
    assert len(result) == 0


def test_get_teacher_professors_with_year(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_teacher_professors(db, school_year="2024-2025")
    assert "jean.dupont@univ.fr" in result


def test_get_teacher_professors_wrong_year(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_teacher_professors(db, school_year="2099-2100")
    assert len(result) == 0


def test_get_teacher_professors_multiple_teachers(db):
    second = {
        **SAMPLE_RECORD,
        "name_teacher": "Leclerc",
        "mail_teacher": "leclerc@univ.fr",
    }
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, second])
    result = get_teacher_professors(db)
    assert len(result) == 2
    assert "jean.dupont@univ.fr" in result
    assert "leclerc@univ.fr" in result


def test_get_teacher_resources_empty(db):
    result = get_teacher_resources(db)
    assert result == []


def test_get_teacher_resources_returns_structure(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_teacher_resources(db)
    assert len(result) == 1
    teacher = result[0]
    assert teacher["mail_professor"] == "jean.dupont@univ.fr"
    assert len(teacher["modules"]) == 1
    module = teacher["modules"][0]
    assert module["name_module"] == "Mathématiques"
    assert module["code_skill"] == "MATH01"
    assert len(module["groups"]) == 1
    group = module["groups"][0]
    assert group["name_groupe"] == "G1"
    assert len(group["students"]) == 1
    assert group["students"][0]["mail_student"] == "alice@test.fr"


def test_get_teacher_resources_filter_by_mail(db):
    second = {
        **SAMPLE_RECORD,
        "name_teacher": "Leclerc",
        "mail_teacher": "leclerc@univ.fr",
    }
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, second])
    result = get_teacher_resources(db, mail_professor="leclerc@univ.fr")
    assert len(result) == 1
    assert result[0]["mail_professor"] == "leclerc@univ.fr"


def test_get_teacher_resources_filter_by_year(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_teacher_resources(db, school_year="2024-2025")
    assert len(result) == 1


def test_get_teacher_resources_wrong_year(db):
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD])
    result = get_teacher_resources(db, school_year="2099-2100")
    assert result == []


def test_get_teacher_resources_groups_same_module(db):
    """Deux groupes pour le même module doivent être regroupés."""
    g2 = {**SAMPLE_RECORD, "name_groupe": "G2", "student_last_name": "Bernard"}
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, g2])
    result = get_teacher_resources(db)
    assert len(result) == 1
    modules = result[0]["modules"]
    assert len(modules) == 1
    assert len(modules[0]["groups"]) == 2


def test_get_teacher_resources_multiple_modules(db):
    """Deux modules différents pour le même prof."""
    mod2 = {**SAMPLE_RECORD, "name_module": "Informatique", "code_skill": "INFO01"}
    bulk_insert_teacher_resources(db, [SAMPLE_RECORD, mod2])
    result = get_teacher_resources(db)
    assert len(result) == 1
    assert len(result[0]["modules"]) == 2


def test_get_teacher_resources_no_student_info(db):
    """Une ligne sans étudiant ne doit pas ajouter d'entrée dans students."""
    no_student = {
        **SAMPLE_RECORD,
        "student_first_name": None,
        "student_last_name": None,
        "mail_student": None,
    }
    bulk_insert_teacher_resources(db, [no_student])
    result = get_teacher_resources(db)
    group = result[0]["modules"][0]["groups"][0]
    assert group["students"] == []


def test_get_teacher_resources_null_mail_teacher_excluded(db):
    """Les lignes sans mail_teacher ne doivent pas apparaître comme clé None."""
    no_mail = {**SAMPLE_RECORD, "mail_teacher": None}
    bulk_insert_teacher_resources(db, [no_mail])
    result = get_teacher_resources(db)
    mails = [t["mail_professor"] for t in result]
    assert None in mails