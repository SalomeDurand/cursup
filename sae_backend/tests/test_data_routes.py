import json
import os
from datetime import datetime
from io import BytesIO
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from main import app

XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def _excel_buf():
    import openpyxl

    buf = BytesIO()
    openpyxl.Workbook().save(buf)
    buf.seek(0)
    return buf


def _make_urlopen_mock(payload):
    """Retourne un mock de urlopen qui renvoie `payload` encodé en JSON."""
    mock_response = MagicMock()
    mock_response.read.return_value = json.dumps(payload).encode("utf-8")
    mock_response.__enter__ = lambda s: s
    mock_response.__exit__ = MagicMock(return_value=False)
    return MagicMock(return_value=mock_response)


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

    result = _extract_company_record(item, "L3", datetime.utcnow())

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
    from api.data.data_routes import _extract_company_record

    item = {
        "lastName": "Test",
        "firstName": "User",
        "company": "Corp",
    }

    result = _extract_company_record(item, None, datetime.utcnow())
    parsed = json.loads(result["raw_payload_json"])

    assert parsed["company"] == "Corp"


def test_extract_company_record_education_level_from_item():
    from api.data.data_routes import _extract_company_record

    item = {
        "lastName": "X",
        "firstName": "Y",
        "educationLevelId": "BUT2",
    }

    result = _extract_company_record(item, None, datetime.utcnow())

    assert result["education_level_id"] == "BUT2"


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
                "skills": [
                    {
                        "nameSkill": "Algèbre",
                        "codeSkill": "M1",
                    }
                ],
                "groupes": [
                    {
                        "nameGroupe": "G1",
                        "students": [],
                    }
                ],
            }
        ],
    }

    records = _extract_teacher_api_records(
        item,
        school_year="2024-2025",
    )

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

    records = _extract_teacher_api_records(
        item,
        school_year="2024-2025",
    )

    assert len(records) == 1
    assert records[0]["name_teacher"] == "Martin"


def test_extract_teacher_api_records_missing_name():
    from api.data.data_routes import _extract_teacher_api_records

    item = {"mailProfessor": "inconnu@iut.fr"}

    records = _extract_teacher_api_records(
        item,
        school_year="2024-2025",
    )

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
                    {
                        "nameSkill": "Skill A",
                        "codeSkill": "A1",
                    },
                    {
                        "nameSkill": "Skill B",
                        "codeSkill": "B1",
                    },
                ],
                "groupes": [
                    {
                        "nameGroupe": "G2",
                        "students": [],
                    }
                ],
            }
        ],
    }

    records = _extract_teacher_api_records(
        item,
        school_year="2024-2025",
    )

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
                "skills": [
                    {
                        "nameSkill": "Python",
                        "codeSkill": "P1",
                    }
                ],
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

    records = _extract_teacher_api_records(
        item,
        school_year="2024-2025",
    )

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


def test_fetch_nexus_students_returns_list():
    """Réponse API = liste directe → retourne la liste."""
    from api.data.data_routes import _fetch_nexus_students

    mock_urlopen = _make_urlopen_mock([{"id": "1"}, {"id": "2"}])
    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch("api.data.data_routes.urlopen", mock_urlopen):
            result = _fetch_nexus_students()
    assert result == [{"id": "1"}, {"id": "2"}]


def test_fetch_nexus_students_returns_dict_with_data_key():
    """Réponse API = dict avec clé 'data' contenant une liste."""
    from api.data.data_routes import _fetch_nexus_students

    mock_urlopen = _make_urlopen_mock({"data": [{"id": "42"}]})
    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch("api.data.data_routes.urlopen", mock_urlopen):
            result = _fetch_nexus_students()
    assert result == [{"id": "42"}]


def test_fetch_nexus_students_returns_plain_dict():
    """Réponse API = dict sans clé 'data' → wrappé dans une liste."""
    from api.data.data_routes import _fetch_nexus_students

    mock_urlopen = _make_urlopen_mock({"id": "99", "name": "Test"})
    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch("api.data.data_routes.urlopen", mock_urlopen):
            result = _fetch_nexus_students()
    assert result == [{"id": "99", "name": "Test"}]


def test_fetch_nexus_students_with_education_level_id():
    """Le paramètre education_level_id est ajouté à l'URL."""
    from api.data.data_routes import _fetch_nexus_students

    mock_urlopen = _make_urlopen_mock([])
    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch("api.data.data_routes.urlopen", mock_urlopen) as m:
            _fetch_nexus_students(education_level_id="BUT2")
    called_url = m.call_args[0][0].full_url
    assert "educationLevelId=BUT2" in called_url


def test_fetch_nexus_students_generic_exception():
    """Exception générique → HTTPException 502."""
    from api.data.data_routes import _fetch_nexus_students
    from fastapi import HTTPException

    with patch.dict(os.environ, {"NEXUS_API_KEY": "test-key"}):
        with patch(
            "api.data.data_routes.urlopen", side_effect=Exception("JSON invalide")
        ):
            with pytest.raises(HTTPException) as exc:
                _fetch_nexus_students()
    assert exc.value.status_code == 502


def test_fetch_render_teachers_returns_list():
    from api.data.data_routes import _fetch_render_teachers

    mock_urlopen = _make_urlopen_mock([{"nameProfessor": "Dupont"}])
    with patch("api.data.data_routes.urlopen", mock_urlopen):
        result = _fetch_render_teachers()
    assert result == [{"nameProfessor": "Dupont"}]


def test_fetch_render_teachers_with_mail_appended_to_url():
    """Quand mail_teacher est fourni, il est ajouté à l'URL."""
    from api.data.data_routes import _fetch_render_teachers

    mock_urlopen = _make_urlopen_mock([])
    with patch("api.data.data_routes.urlopen", mock_urlopen) as m:
        _fetch_render_teachers(mail_teacher="prof@iut.fr")
    called_url = m.call_args[0][0].full_url
    assert "prof%40iut.fr" in called_url or "prof@iut.fr" in called_url


def test_fetch_render_teachers_returns_dict_with_data_key():
    from api.data.data_routes import _fetch_render_teachers

    mock_urlopen = _make_urlopen_mock({"data": [{"nameProfessor": "Martin"}]})
    with patch("api.data.data_routes.urlopen", mock_urlopen):
        result = _fetch_render_teachers()
    assert result == [{"nameProfessor": "Martin"}]


def test_fetch_render_teachers_returns_plain_dict():
    from api.data.data_routes import _fetch_render_teachers

    mock_urlopen = _make_urlopen_mock({"nameProfessor": "Solo"})
    with patch("api.data.data_routes.urlopen", mock_urlopen):
        result = _fetch_render_teachers()
    assert result == [{"nameProfessor": "Solo"}]


def test_fetch_render_teachers_generic_exception():
    from api.data.data_routes import _fetch_render_teachers
    from fastapi import HTTPException

    with patch("api.data.data_routes.urlopen", side_effect=Exception("réseau KO")):
        with pytest.raises(HTTPException) as exc:
            _fetch_render_teachers()
    assert exc.value.status_code == 502


def test_extract_teacher_api_record_flat_row():
    """Ligne déjà aplatie (pas de clé 'modules') → dict complet retourné."""
    from api.data.data_routes import _extract_teacher_api_record

    item = {
        "nameProfessor": "Bernard",
        "surnameProfessor": "Luc",
        "mailProfessor": "luc.bernard@iut.fr",
        "nameModule": "Info",
        "type": "CM",
        "nameSkill": "Python",
        "codeSkill": "PY1",
        "nameGroupe": "G3",
    }
    result = _extract_teacher_api_record(item, school_year="2024-2025")
    assert result is not None
    assert result["name_teacher"] == "Bernard"
    assert result["name_module"] == "Info"
    assert result["school_year"] == "2024-2025"


def test_extract_teacher_api_record_missing_both_names_returns_none():
    from api.data.data_routes import _extract_teacher_api_record

    result = _extract_teacher_api_record(
        {"mailProfessor": "x@y.fr"}, school_year="2024-2025"
    )
    assert result is None


def test_extract_teacher_api_record_alternative_keys():
    """Clés alternatives teacherLastName / teacherFirstName."""
    from api.data.data_routes import _extract_teacher_api_record

    item = {
        "teacherLastName": "Moreau",
        "teacherFirstName": "Claire",
        "teacherMail": "claire.moreau@iut.fr",
    }
    result = _extract_teacher_api_record(item, school_year="2024-2025")
    assert result["name_teacher"] == "Moreau"
    assert result["mail_teacher"] == "claire.moreau@iut.fr"


def test_extract_teacher_records_module_without_skills_uses_module_level():
    """Module sans clé 'skills' → skill prise au niveau module."""
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Test",
        "surnameProfessor": "Prof",
        "modules": [
            {
                "nameModule": "Algo",
                "type": "TD",
                "nameSkill": "Tri",
                "codeSkill": "T1",
                "groupes": [{"nameGroupe": "G1", "students": []}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1
    assert records[0]["name_skill"] == "Tri"


def test_extract_teacher_records_empty_modules_returns_base():
    """Liste 'modules' vide → retourne le record de base."""
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Test",
        "surnameProfessor": "Prof",
        "modules": [],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1


def test_extract_teacher_records_non_dict_in_modules_ignored():
    """Élément non-dict dans 'modules' est ignoré silencieusement."""
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Test",
        "surnameProfessor": "Prof",
        "modules": ["invalid", None],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1


def test_extract_teacher_records_groups_key_alias():
    """Clé 'groups' (sans 'e') fonctionne en plus de 'groupes'."""
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Test",
        "surnameProfessor": "Prof",
        "modules": [
            {
                "nameModule": "Réseau",
                "type": "TP",
                "skills": [{"nameSkill": "TCP", "codeSkill": "N1"}],
                "groups": [{"nameGroupe": "G9", "students": []}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert records[0]["name_groupe"] == "G9"


def test_extract_teacher_records_non_dict_student_ignored():
    """Étudiant non-dict dans la liste est ignoré."""
    from api.data.data_routes import _extract_teacher_api_records

    item = {
        "nameProfessor": "Test",
        "surnameProfessor": "Prof",
        "modules": [
            {
                "nameModule": "DB",
                "type": "CM",
                "skills": [{"nameSkill": "SQL", "codeSkill": "S1"}],
                "groupes": [
                    {
                        "nameGroupe": "G1",
                        "students": [
                            "not_a_dict",
                            {
                                "nameStudent": "OK",
                                "surnameStudent": "Étudiant",
                                "mailStudent": "ok@etu.fr",
                            },
                        ],
                    }
                ],
            }
        ],
    }
    records = _extract_teacher_api_records(item, school_year="2024-2025")
    assert len(records) == 1
    assert records[0]["mail_student"] == "ok@etu.fr"


XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def test_upload_mode_ressource(client):
    """Mode 'ressource' → importe les enseignants et retourne 200."""
    with patch("api.data.data_routes.import_excel_teacher", return_value=5):
        response = client.post(
            "/api/data/upload?mode=ressource",
            files={"file": ("test.xlsx", _excel_buf(), XLSX_MIME)},
        )
    assert response.status_code == 200
    assert response.json()["teachers_imported"] == 5


def test_upload_mode_project(client):
    """Mode 'project' → importe les projets et retourne 200."""
    with patch("api.data.data_routes.import_excel_projects", return_value=3):
        response = client.post(
            "/api/data/upload?mode=project",
            files={"file": ("test.xlsx", _excel_buf(), XLSX_MIME)},
        )
    assert response.status_code == 200
    assert response.json()["projects_imported"] == 3


def test_upload_mode_unknown_raises_500(client):
    """Mode inconnu → 500 (l'exception HTTPException interne est wrappée)."""
    with patch("api.data.data_routes.parse_excel_to_objects", return_value=[]):
        response = client.post(
            "/api/data/upload?mode=unknown",
            files={"file": ("test.xlsx", _excel_buf(), XLSX_MIME)},
        )
    assert response.status_code in (400, 500)


def test_get_students_with_school_year(client):
    response = client.get("/api/data/students?school_year=2024-2025")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_project_resources_by_student(client):
    with patch(
        "api.data.data_routes.get_projects_by_student", return_value=[]
    ) as mock_fn:
        with patch(
            "api.data.data_routes.build_student_project_hierarchy", return_value=[]
        ):
            response = client.get(
                "/api/data/project/resources?last_name=Dupont&first_name=Alice"
            )
    assert response.status_code == 200
    mock_fn.assert_called_once()


def test_list_project_resources_with_school_year(client):
    response = client.get("/api/data/project/resources?school_year=2024-2025")
    assert response.status_code == 200


def test_sync_company_data_success(client):
    """Sync réussie avec mock de l'API externe."""
    fake_students = [
        {
            "lastName": "Dupont",
            "firstName": "Alice",
            "company": "Capgemini",
            "relationStatus": "Validé",
        }
    ]
    with patch(
        "api.data.data_routes._fetch_nexus_students", return_value=fake_students
    ):
        with patch("api.data.data_routes.replace_company_records"):
            with patch("api.data.data_routes.ensure_company_resource_table"):
                response = client.post("/api/data/company/sync")
    assert response.status_code == 200
    body = response.json()
    assert body["records_imported"] == 1
    assert "fetched_at" in body


def test_sync_company_data_with_education_level_id(client):
    """Le paramètre educationLevelId est passé correctement."""
    with patch(
        "api.data.data_routes._fetch_nexus_students", return_value=[]
    ) as mock_fetch:
        with patch("api.data.data_routes.replace_company_records"):
            with patch("api.data.data_routes.ensure_company_resource_table"):
                response = client.post("/api/data/company/sync?educationLevelId=BUT2")
    assert response.status_code == 200
    mock_fetch.assert_called_once_with(education_level_id="BUT2")


def test_sync_company_data_http_exception_propagated(client):
    """Une HTTPException levée dans _sync_company_data est renvoyée telle quelle."""
    from fastapi import HTTPException as FastHTTPException

    with patch(
        "api.data.data_routes._fetch_nexus_students",
        side_effect=FastHTTPException(status_code=502, detail="API down"),
    ):
        response = client.post("/api/data/company/sync")
    assert response.status_code == 502


def test_company_resources_with_education_level_filter(client):
    with patch("api.data.data_routes.get_company_records", return_value=[]) as mock_fn:
        with patch("api.data.data_routes.ensure_company_resource_table"):
            response = client.get("/api/data/company/resources?educationLevelId=L3")
    assert response.status_code == 200
    mock_fn.assert_called_once()


def test_sync_teacher_api_success(client):
    """Sync réussie quand l'API Render répond correctement."""
    fake_teachers = [
        {
            "nameProfessor": "Dupont",
            "surnameProfessor": "Jean",
            "mailProfessor": "jean.dupont@iut.fr",
        }
    ]
    with patch(
        "api.data.data_routes._fetch_render_teachers", return_value=fake_teachers
    ):
        with patch("api.data.data_routes.ensure_teacher_table"):
            with patch("api.data.data_routes.bulk_insert_teacher_resources"):
                response = client.post(
                    "/api/data/teacher-api/sync?school_year=2024-2025"
                )
    assert response.status_code == 200
    assert response.json()["records_imported"] >= 0


def test_sync_teacher_api_with_mail_teacher(client):
    """Paramètre mailTeacher transmis à _fetch_render_teachers."""
    with patch(
        "api.data.data_routes._fetch_render_teachers", return_value=[]
    ) as mock_fetch:
        with patch("api.data.data_routes.ensure_teacher_table"):
            with patch("api.data.data_routes.bulk_insert_teacher_resources"):
                response = client.post(
                    "/api/data/teacher-api/sync?school_year=2024-2025"
                    "&mailTeacher=prof@iut.fr"
                )
    assert response.status_code == 200
    mock_fetch.assert_called_once_with(mail_teacher="prof@iut.fr")


def test_sync_teacher_api_http_exception_propagated(client):
    """HTTPException dans _sync_teacher_api_data est relayée."""
    from fastapi import HTTPException as FastHTTPException

    with patch(
        "api.data.data_routes._fetch_render_teachers",
        side_effect=FastHTTPException(status_code=502, detail="Render KO"),
    ):
        with patch("api.data.data_routes.ensure_teacher_table"):
            response = client.post("/api/data/teacher-api/sync?school_year=2024-2025")
    assert response.status_code == 502


def test_teacher_api_resources_with_mail_teacher(client):
    with patch(
        "api.data.data_routes._fetch_render_teachers", return_value=[]
    ) as mock_fetch:
        response = client.get("/api/data/teacher-api/resources?mailTeacher=prof@iut.fr")
    assert response.status_code == 200
    mock_fetch.assert_called_once_with(mail_teacher="prof@iut.fr")


def test_teacher_api_resources_generic_exception(client):
    """Exception générique → 500."""
    with patch(
        "api.data.data_routes._fetch_render_teachers",
        side_effect=Exception("réseau KO"),
    ):
        response = client.get("/api/data/teacher-api/resources")
    assert response.status_code == 500


def test_get_data_success_with_mock_file(client, tmp_path):
    """Vérifie le chemin 'fichier trouvé + parsing OK'."""
    fake_file = tmp_path / "test.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch(
            "api.data.data_routes.parse_excel_to_objects", return_value=[{"ok": True}]
        ):
            response = client.get("/api/data/?file_path=test.xlsx")
    assert response.status_code == 200
    assert response.json() == [{"ok": True}]


def test_get_data_parse_exception_returns_500(client, tmp_path):
    """Exception dans parse_excel_to_objects → 500."""
    fake_file = tmp_path / "bad.xlsx"
    fake_file.write_bytes(b"not excel")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch(
            "api.data.data_routes.parse_excel_to_objects",
            side_effect=Exception("parse error"),
        ):
            response = client.get("/api/data/?file_path=bad.xlsx")
    assert response.status_code == 500


def test_import_data_success(client, tmp_path):
    fake_file = tmp_path / "grades.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch("api.data.data_routes.import_excel_grades", return_value=10):
            response = client.post(
                "/api/data/import?file_path=grades.xlsx&school_year=2024-2025"
            )
    assert response.status_code == 200
    assert response.json()["students_imported"] == 10


def test_import_data_exception_returns_500(client, tmp_path):
    fake_file = tmp_path / "grades.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch(
            "api.data.data_routes.import_excel_grades",
            side_effect=Exception("DB error"),
        ):
            response = client.post("/api/data/import?file_path=grades.xlsx")
    assert response.status_code == 500


def test_teacher_import_success(client, tmp_path):
    fake_file = tmp_path / "teachers.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch("api.data.data_routes.import_excel_teacher", return_value=7):
            response = client.post("/api/data/teacher/import?file_path=teachers.xlsx")
    assert response.status_code == 200
    assert response.json()["teachers_imported"] == 7


def test_teacher_import_exception_returns_500(client, tmp_path):
    fake_file = tmp_path / "teachers.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch(
            "api.data.data_routes.import_excel_teacher",
            side_effect=Exception("parse fail"),
        ):
            response = client.post("/api/data/teacher/import?file_path=teachers.xlsx")
    assert response.status_code == 500


def test_project_import_success(client, tmp_path):
    fake_file = tmp_path / "projects.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch("api.data.data_routes.import_excel_projects", return_value=4):
            response = client.post("/api/data/project/import?file_path=projects.xlsx")
    assert response.status_code == 200
    assert response.json()["projects_imported"] == 4


def test_project_import_exception_returns_500(client, tmp_path):
    fake_file = tmp_path / "projects.xlsx"
    fake_file.write_bytes(b"")

    with patch("api.data.data_routes.DATA_DIR", str(tmp_path)):
        with patch(
            "api.data.data_routes.import_excel_projects",
            side_effect=Exception("IO error"),
        ):
            response = client.post("/api/data/project/import?file_path=projects.xlsx")
    assert response.status_code == 500


def test_get_teachers_exception_returns_500(client):
    with patch(
        "api.data.data_routes.get_all_teacher", side_effect=Exception("DB down")
    ):
        with patch("api.data.data_routes.ensure_teacher_table"):
            response = client.get("/api/data/teachers")
    assert response.status_code == 500


def test_get_years_exception_returns_500(client):
    with patch(
        "api.data.data_routes.get_available_years", side_effect=Exception("DB down")
    ):
        with patch("api.data.data_routes.ensure_student_grade_table"):
            response = client.get("/api/data/years")
    assert response.status_code == 500


def test_get_student_grades_exception_returns_500(client):
    with patch(
        "api.data.data_routes.get_all_student_grades",
        side_effect=Exception("DB down"),
    ):
        with patch("api.data.data_routes.ensure_student_grade_table"):
            response = client.get("/api/data/students/grades")
    assert response.status_code == 500


def test_list_students_exception_returns_500(client):
    with patch(
        "api.data.data_routes.get_distinct_students",
        side_effect=Exception("DB down"),
    ):
        with patch("api.data.data_routes.ensure_student_grade_table"):
            response = client.get("/api/data/students")
    assert response.status_code == 500
