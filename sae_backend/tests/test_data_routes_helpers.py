import json
import os
from datetime import datetime
from typing import Any, Dict, List, Optional
from urllib.error import HTTPError, URLError

import pytest
from api.data.data_routes import (
    _as_text,
    _extract_company_record,
    _extract_teacher_api_record,
    _extract_teacher_api_records,
    _fetch_nexus_students,
    _fetch_render_teachers,
    _nexus_headers,
)
from fastapi import HTTPException


class DummyResponse:
    def __init__(self, payload: bytes):
        self._payload = payload

    def read(self) -> bytes:
        return self._payload

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return False


def test_as_text_handles_none_and_whitespace():
    assert _as_text(None) is None
    assert _as_text("  text  ") == "text"
    assert _as_text("   ") is None


def test_extract_company_record_maps_aliases_and_list_tutors():
    item = {
        "studentId": "123",
        "lastName": "Dupont",
        "firstName": "Alice",
        "status": "Validé",
        "companyName": "Capgemini",
        "tutors": ["M. Dupont", "Mme Martin"],
        "startDate": "2024-01-01",
        "endDate": "2024-06-01",
    }
    fetched_at = datetime(2024, 1, 2)
    result = _extract_company_record(item, None, fetched_at)

    assert result["external_student_id"] == "123"
    assert result["student_last_name"] == "Dupont"
    assert result["student_first_name"] == "Alice"
    assert result["company_name"] == "Capgemini"
    assert result["tutors"] == "M. Dupont, Mme Martin"
    assert result["education_level_id"] is None
    assert json.loads(result["raw_payload_json"])["companyName"] == "Capgemini"


def test_extract_teacher_api_record_returns_none_when_missing_names():
    item = {"nameProfessor": None, "surnameProfessor": None}
    assert _extract_teacher_api_record(item, "2024-2025") is None


def test_extract_teacher_api_record_maps_fields():
    item = {
        "nameProfessor": "Dupont",
        "surnameProfessor": "Alice",
        "mailProfessor": "alice@example.com",
        "nameModule": "Math",
        "type": "CM",
        "nameSkill": "Algo",
        "codeSkill": "A1",
        "nameGroupe": "G1",
        "nameStudent": "Bob",
        "surnameStudent": "Martin",
        "mailStudent": "bob@example.com",
    }
    record = _extract_teacher_api_record(item, "2024-2025")

    assert record["firstname_teacher"] == "Alice"
    assert record["name_teacher"] == "Dupont"
    assert record["mail_teacher"] == "alice@example.com"
    assert record["name_module"] == "Math"
    assert record["type"] == "CM"
    assert record["name_skill"] == "Algo"
    assert record["code_skill"] == "A1"
    assert record["name_student"] == "Bob"
    assert record["surname_student"] == "Martin"
    assert record["mail_student"] == "bob@example.com"


def test_extract_teacher_api_records_flat_module():
    item = {
        "nameProfessor": "Dupont",
        "surnameProfessor": "Alice",
        "mailProfessor": "alice@example.com",
        "modules": [
            {
                "nameModule": "Math",
                "type": "TD",
                "skills": [{"nameSkill": "Algo", "codeSkill": "A1"}],
            }
        ],
    }
    records = _extract_teacher_api_records(item, "2024-2025")

    assert len(records) == 1
    assert records[0]["name_module"] == "Math"
    assert records[0]["name_groupe"] is None


def test_extract_teacher_api_records_with_groups_and_students():
    item = {
        "nameProfessor": "Dupont",
        "surnameProfessor": "Alice",
        "mailProfessor": "alice@example.com",
        "modules": [
            {
                "nameModule": "Math",
                "type": "TD",
                "skills": [{"nameSkill": "Algo", "codeSkill": "A1"}],
                "groups": [
                    {
                        "nameGroupe": "G1",
                        "students": [
                            {
                                "nameStudent": "Bob",
                                "surnameStudent": "Martin",
                                "mailStudent": "bob@example.com",
                            }
                        ],
                    }
                ],
            }
        ],
    }
    records = _extract_teacher_api_records(item, "2024-2025")

    assert len(records) == 1
    assert records[0]["name_groupe"] == "G1"
    assert records[0]["name_student"] == "Bob"


def test_nexus_headers_raises_without_api_key(monkeypatch):
    monkeypatch.delenv("NEXUS_API_KEY", raising=False)
    with pytest.raises(HTTPException) as exc:
        _nexus_headers()
    assert exc.value.status_code == 500


def test_nexus_headers_returns_custom_header(monkeypatch):
    monkeypatch.setenv("NEXUS_API_KEY", "abc123")
    monkeypatch.setenv("NEXUS_API_KEY_HEADER", "x-custom-api-key")
    headers = _nexus_headers()

    assert headers["Authorization"] == "Bearer abc123"
    assert headers["x-custom-api-key"] == "abc123"


def test_fetch_nexus_students_returns_list(monkeypatch):
    payload = json.dumps([{"foo": "bar"}]).encode("utf-8")
    monkeypatch.setenv("NEXUS_API_KEY", "abc123")
    monkeypatch.setattr(
        "api.data.data_routes.urlopen",
        lambda request, timeout: DummyResponse(payload),
    )

    result = _fetch_nexus_students()
    assert result == [{"foo": "bar"}]


def test_fetch_nexus_students_returns_data_list(monkeypatch):
    payload = json.dumps({"data": [{"foo": "bar"}]}).encode("utf-8")
    monkeypatch.setenv("NEXUS_API_KEY", "abc123")
    monkeypatch.setattr(
        "api.data.data_routes.urlopen",
        lambda request, timeout: DummyResponse(payload),
    )

    result = _fetch_nexus_students()
    assert result == [{"foo": "bar"}]


def test_fetch_nexus_students_http_error(monkeypatch):
    monkeypatch.setenv("NEXUS_API_KEY", "abc123")

    def raise_error(request, timeout):
        raise HTTPError("http://example.com", 502, "Bad Gateway", None, None)

    monkeypatch.setattr("api.data.data_routes.urlopen", raise_error)
    with pytest.raises(HTTPException) as exc:
        _fetch_nexus_students()
    assert exc.value.status_code == 502


def test_fetch_render_teachers_returns_list(monkeypatch):
    payload = json.dumps([{"foo": "bar"}]).encode("utf-8")
    monkeypatch.setattr(
        "api.data.data_routes.urlopen",
        lambda request, timeout: DummyResponse(payload),
    )

    result = _fetch_render_teachers()
    assert result == [{"foo": "bar"}]


def test_fetch_render_teachers_returns_data_dict(monkeypatch):
    payload = json.dumps({"data": [{"foo": "bar"}]}).encode("utf-8")
    monkeypatch.setattr(
        "api.data.data_routes.urlopen",
        lambda request, timeout: DummyResponse(payload),
    )

    result = _fetch_render_teachers()
    assert result == [{"foo": "bar"}]


def test_fetch_render_teachers_url_error(monkeypatch):
    def raise_error(request, timeout):
        raise URLError("timeout")

    monkeypatch.setattr("api.data.data_routes.urlopen", raise_error)
    with pytest.raises(HTTPException) as exc:
        _fetch_render_teachers()
    assert exc.value.status_code == 502
