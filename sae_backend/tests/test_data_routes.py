from datetime import datetime
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


# ─── Tests _as_text ───────────────────────────────────────────────────────────


def test_as_text_none():
    from api.data.data_routes import _as_text

    assert _as_text(None) is None


def test_as_text_empty_string():
    from api.data.data_routes import _as_text

    assert _as_text("") is None


def test_as_text_whitespace():
    from api.data.data_routes import _as_text

    assert _as_text("   ") is None


def test_as_text_normal():
    from api.data.data_routes import _as_text

    assert _as_text("hello") == "hello"


def test_as_text_strips_whitespace():
    from api.data.data_routes import _as_text

    assert _as_text("  hello  ") == "hello"


def test_as_text_integer():
    from api.data.data_routes import _as_text

    assert _as_text(42) == "42"


# ─── Tests _extract_company_record ───────────────────────────────────────────


def test_extract_company_record_basic():
    from api.data.data_routes import _extract_company_record

    item = {
        "lastName": "Dupont",
        "firstName": "Alice",
        "relationStatus": "Validé",
        "company": "Capgemini",
        "companyTutor": "M. Martin",
        "startDate": "2024-01-01",
        "endDate": "2024-06-30",
    }
    fetched_at = datetime.utcnow()
    result = _extract_company_record(item, "L3", fetched_at)

    assert result["student_last_name"] == "Dupont"
    assert result["student_first_name"] == "Alice"
    assert result["company_name"] == "Capgemini"
    assert result["status"] == "Validé"
    assert result["tutors"] == "M. Martin"
    assert result["education_level_id"] == "L3"


def test_extract_company_record_no_company():
    from api.data.data_routes import _extract_company_record

    item = {"lastName": "Martin", "firstName": "Bob"}
    result = _extract_company_record(item, None, datetime.utcnow())
    assert result["company_name"] is None


def test_extract_company_record_list_tutors():
    from api.data.data_routes import _extract_company_record

    item = {
        "lastName": "Test",
        "firstName": "User",
        "tuteurs": ["M. A", "Mme B"],
    }
    result = _extract_company_record(item, None, datetime.utcnow())
    assert result["tutors"] == "M. A, Mme B"


# ─── Tests _extract_teacher_api_records ──────────────────────────────────────


def test_extract_teacher_api_records_nested():
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Dupont",
        "surnameProfessor": "Jean",
        "mailProfessor": "jean.dupont@iut.fr",
        "modules": [
            {
                "nameModule": "Maths",
                "type": "TD",
                "skills": [{"nameSkill": "Algèbre", "codeSkill": "M1"}],
                "groupes": [{"nameGroupe": "G1", "students": []}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1
    assert records[0]["name_teacher"] == "Dupont"
    assert records[0]["firstname_teacher"] == "Jean"
    assert records[0]["name_module"] == "Maths"
    assert records[0]["name_skill"] == "Algèbre"
    assert records[0]["name_groupe"] == "G1"
    assert records[0]["school_year"] == "2024-2025"


def test_extract_teacher_api_records_no_modules():
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Martin",
        "surnameProfessor": "Sophie",
        "mailProfessor": "sophie.martin@iut.fr",
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1
    assert records[0]["name_teacher"] == "Martin"


def test_extract_teacher_api_records_missing_name():
    from api.data.data_routes import _extract_teacher_api_records

    item = {"mailProfessor": "inconnu@iut.fr"}
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 0


def test_extract_teacher_multiple_skills():
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Leclerc",
        "surnameProfessor": "Pierre",
        "mailProfessor": "pierre.leclerc@iut.fr",
        "modules": [
            {
                "nameModule": "Algo",
                "type": "CM",
                "skills": [
                    {"nameSkill": "Skill A", "codeSkill": "A1"},
                    {"nameSkill": "Skill B", "codeSkill": "B1"},
                ],
                "groupes": [{"nameGroupe": "G2", "students": []}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 2


# ─── Tests routes HTTP ────────────────────────────────────────────────────────


def test_get_data_missing_file_path():
    response = client.get("/api/data/")
    assert response.status_code == 400
    assert "file_path" in response.json()["detail"]


def test_get_data_file_not_found():
    response = client.get("/api/data/?file_path=inexistant.xlsx")
    assert response.status_code == 404


def test_get_years(client):
    response = client.get("/api/data/years")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_students(client):
    response = client.get("/api/data/students")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_teachers(client):
    response = client.get("/api/data/teachers")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_upload_wrong_extension(client):
    from io import BytesIO

    response = client.post(
        "/api/data/upload",
        files={"file": ("test.txt", BytesIO(b"content"), "text/plain")},
    )
    assert response.status_code == 400


def test_nexus_headers_missing_api_key():
    import os

    from api.data.data_routes import _nexus_headers
    from fastapi import HTTPException

    with patch.dict(os.environ, {}, clear=True):
        if "NEXUS_API_KEY" in os.environ:
            del os.environ["NEXUS_API_KEY"]
        with pytest.raises(HTTPException) as exc:
            _nexus_headers()
        assert exc.value.status_code == 500


def test_company_resources_endpoint(client):
    response = client.get("/api/data/company/resources")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_project_resources_endpoint(client):
    response = client.get("/api/data/project/resources")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
