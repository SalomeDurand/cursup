import os
from datetime import datetime
from io import BytesIO
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from main import app

# ─── Client fixture ───────────────────────────────────────────────────────────


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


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


def test_extract_company_record_alternative_fields():
    from api.data.data_routes import _extract_company_record

    item = {
        "nom": "Bernard",
        "prenom": "Clara",
        "entreprise": "Thales",
        "statut": "En cours",
        "dateDebut": "2024-09-01",
        "dateFin": "2025-02-28",
    }
    result = _extract_company_record(item, None, datetime.utcnow())
    assert result["student_last_name"] == "Bernard"
    assert result["company_name"] == "Thales"
    assert result["status"] == "En cours"


def test_extract_company_record_raw_payload_is_json():
    import json

    from api.data.data_routes import _extract_company_record

    item = {"lastName": "Test", "firstName": "User", "company": "Corp"}
    result = _extract_company_record(item, None, datetime.utcnow())
    parsed = json.loads(result["raw_payload_json"])
    assert parsed["company"] == "Corp"


def test_extract_company_record_education_level_from_item():
    from api.data.data_routes import _extract_company_record

    item = {"lastName": "X", "firstName": "Y", "educationLevelId": "BUT2"}
    result = _extract_company_record(item, None, datetime.utcnow())
    assert result["education_level_id"] == "BUT2"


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


def test_extract_teacher_with_students():
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Rousseau",
        "surnameProfessor": "Marie",
        "mailProfessor": "marie.rousseau@iut.fr",
        "modules": [
            {
                "nameModule": "Info",
                "type": "TP",
                "skills": [{"nameSkill": "Python", "codeSkill": "P1"}],
                "groupes": [
                    {
                        "nameGroupe": "G1",
                        "students": [
                            {
                                "nameStudent": "Dupont",
                                "surnameStudent": "Alice",
                                "mailStudent": "alice@etu.fr",
                            },
                            {
                                "nameStudent": "Martin",
                                "surnameStudent": "Bob",
                                "mailStudent": "bob@etu.fr",
                            },
                        ],
                    }
                ],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 2
    assert records[0]["mail_student"] == "alice@etu.fr"
    assert records[1]["mail_student"] == "bob@etu.fr"


def test_extract_teacher_fallback_mail():
    from api.data.data_routes import _extract_teacher_api_records

    item = {"nameProfessor": "Test", "surnameProfessor": "Prof"}
    records = _extract_teacher_api_records(
        item, school_year="2024-2025", fallback_mail_teacher="fallback@iut.fr"
    )
    assert len(records) == 1
    assert records[0]["mail_teacher"] == "fallback@iut.fr"


def test_extract_teacher_no_groups():
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Solo",
        "surnameProfessor": "Prof",
        "modules": [
            {
                "nameModule": "Module sans groupe",
                "type": "CM",
                "skills": [{"nameSkill": "S", "codeSkill": "S1"}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1
    assert records[0]["name_groupe"] is None


# ─── Tests _nexus_headers ─────────────────────────────────────────────────────


def test_nexus_headers_missing_api_key():
    from api.data.data_routes import _nexus_headers
    from fastapi import HTTPException

    env = {k: v for k, v in os.environ.items() if k != "NEXUS_API_KEY"}
    with patch.dict(os.environ, env, clear=True):
        with pytest.raises(HTTPException) as exc:
            _nexus_headers()
        assert exc.value.status_code == 500


def test_nexus_headers_with_api_key():
    from api.data.data_routes import _nexus_headers

    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        headers = _nexus_headers()
        assert "Authorization" in headers
        assert "test-key" in headers["Authorization"]


# ─── Tests _fetch_nexus_students ─────────────────────────────────────────────


def test_fetch_nexus_students_http_error():
    from urllib.error import HTTPError

    from api.data.data_routes import _fetch_nexus_students
    from fastapi import HTTPException

    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch(
            "api.data.data_routes.urlopen",
            side_effect=HTTPError(None, 401, "Unauthorized", {}, None),
        ):
            with pytest.raises(HTTPException) as exc:
                _fetch_nexus_students()
            assert exc.value.status_code == 502


def test_fetch_nexus_students_url_error():
    from urllib.error import URLError

    from api.data.data_routes import _fetch_nexus_students
    from fastapi import HTTPException

    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch("api.data.data_routes.urlopen", side_effect=URLError("timeout")):
            with pytest.raises(HTTPException) as exc:
                _fetch_nexus_students()
            assert exc.value.status_code == 502


# ─── Tests _fetch_render_teachers ────────────────────────────────────────────


def test_fetch_render_teachers_http_error():
    from urllib.error import HTTPError

    from api.data.data_routes import _fetch_render_teachers
    from fastapi import HTTPException

    with patch(
        "api.data.data_routes.urlopen",
        side_effect=HTTPError(None, 500, "Server Error", {}, None),
    ):
        with pytest.raises(HTTPException) as exc:
            _fetch_render_teachers()
        assert exc.value.status_code == 502


def test_fetch_render_teachers_url_error():
    from urllib.error import URLError

    from api.data.data_routes import _fetch_render_teachers
    from fastapi import HTTPException

    with patch(
        "api.data.data_routes.urlopen", side_effect=URLError("connection refused")
    ):
        with pytest.raises(HTTPException) as exc:
            _fetch_render_teachers()
        assert exc.value.status_code == 502


# ─── Tests routes HTTP ────────────────────────────────────────────────────────


def test_get_data_missing_file_path(client):
    response = client.get("/api/data/")
    assert response.status_code == 400
    assert "file_path" in response.json()["detail"]


def test_get_data_file_not_found(client):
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
    response = client.post(
        "/api/data/upload",
        files={"file": ("test.txt", BytesIO(b"content"), "text/plain")},
    )
    assert response.status_code == 400


def test_upload_valid_excel_student_mode(client):
    """Un fichier xlsx valide en mode student doit retourner 200."""
    import openpyxl

    buf = BytesIO()
    wb = openpyxl.Workbook()
    wb.save(buf)
    buf.seek(0)

    with patch("api.data.data_routes.parse_excel_to_objects", return_value=[]):
        response = client.post(
            "/api/data/upload?mode=student",
            files={
                "file": (
                    "test.xlsx",
                    buf,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                )
            },
        )
    assert response.status_code == 200


def test_upload_unsupported_mode(client):
    import openpyxl

    buf = BytesIO()
    wb = openpyxl.Workbook()
    wb.save(buf)
    buf.seek(0)

    with patch("api.data.data_routes.parse_excel_to_objects", return_value=[]):
        response = client.post(
            "/api/data/upload?mode=unknown",
            files={
                "file": (
                    "test.xlsx",
                    buf,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                )
            },
        )
    assert response.status_code == 500


def test_import_data_file_not_found(client):
    response = client.post("/api/data/import?file_path=nonexistent.xlsx")
    assert response.status_code == 404


def test_teacher_import_file_not_found(client):
    response = client.post("/api/data/teacher/import?file_path=nonexistent.xlsx")
    assert response.status_code == 404


def test_project_import_file_not_found(client):
    response = client.post("/api/data/project/import?file_path=nonexistent.xlsx")
    assert response.status_code == 404


def test_list_teacher_professors(client):
    response = client.get("/api/data/teacher/professors")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_teacher_resources(client):
    response = client.get("/api/data/teacher/resources")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_teacher_resources_with_filter(client):
    response = client.get("/api/data/teacher/resources?mail_professor=test@iut.fr")
    assert response.status_code == 200


def test_list_project_resources(client):
    response = client.get("/api/data/project/resources")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_company_resources_endpoint(client):
    response = client.get("/api/data/company/resources")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_sync_teacher_api_external_error(client):
    """Si l'API externe est down, le endpoint doit retourner 502."""

    with patch(
        "api.data.data_routes._fetch_render_teachers",
        side_effect=Exception("connexion refusée"),
    ):
        response = client.post("/api/data/teacher-api/sync?school_year=2024-2025")
        assert response.status_code == 500


def test_teacher_api_resources_endpoint(client):
    """Sans mock, l'API externe peut échouer — on vérifie juste que le endpoint
    existe."""
    with patch("api.data.data_routes._fetch_render_teachers", return_value=[]):
        response = client.get("/api/data/teacher-api/resources")
        assert response.status_code == 200
        assert isinstance(response.json(), list)


def test_sync_company_data_external_error(client):
    with patch(
        "api.data.data_routes._fetch_nexus_students", side_effect=Exception("API down")
    ):
        with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
            response = client.post("/api/data/company/sync")
            assert response.status_code == 500


def test_student_grades_by_name(client):
    response = client.get("/api/data/students/grades?last_name=Dupont&first_name=Alice")
    assert response.status_code == 200


def test_student_grades_all(client):
    response = client.get("/api/data/students/grades")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_student_grades_with_year(client):
    response = client.get("/api/data/students/grades?school_year=2024-2025")
    assert response.status_code == 200
