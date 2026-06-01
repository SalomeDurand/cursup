from unittest.mock import MagicMock, patch

from utils.api_adapters import (
    parse_grades_api,
    parse_internships_api,
    parse_student_list_api,
)

# --- helpers ---


def mock_db():
    return MagicMock()


def patch_email(return_value):
    return patch(
        "utils.api_adapters.get_student_email_by_name", return_value=return_value
    )


# --- parse_grades_api ---


class TestParseGradesApi:
    def test_basic(self):
        data = [{"studentName": "Dupont", "studentFirstName": "Alice", "ues": []}]
        with patch_email("alice@test.fr"):
            result = parse_grades_api(data, mock_db())
        assert len(result) == 1
        assert result[0]["student_email"] == "alice@test.fr"
        assert result[0]["first_name"] == "Alice"
        assert result[0]["last_name"] == "Dupont"
        assert result[0]["raw_data"] == data[0]

    def test_email_not_found_returns_none(self):
        data = [{"studentName": "Inconnu", "studentFirstName": "Personne", "ues": []}]
        with patch_email(None):
            result = parse_grades_api(data, mock_db())
        assert result[0]["student_email"] is None

    def test_empty_list(self):
        result = parse_grades_api([], mock_db())
        assert result == []

    def test_multiple_students(self):
        data = [
            {"studentName": "Dupont", "studentFirstName": "Alice", "ues": []},
            {"studentName": "Martin", "studentFirstName": "Bob", "ues": []},
        ]
        emails = ["alice@test.fr", "bob@test.fr"]
        with patch("utils.api_adapters.get_student_email_by_name", side_effect=emails):
            result = parse_grades_api(data, mock_db())
        assert len(result) == 2
        assert result[0]["student_email"] == "alice@test.fr"
        assert result[1]["student_email"] == "bob@test.fr"

    def test_raw_data_preserved(self):
        data = [
            {
                "studentName": "Dupont",
                "studentFirstName": "Alice",
                "ues": [{"ueCode": "A6BUE01"}],
            }
        ]
        with patch_email("alice@test.fr"):
            result = parse_grades_api(data, mock_db())
        assert result[0]["raw_data"]["ues"][0]["ueCode"] == "A6BUE01"

    def test_db_none(self):
        data = [{"studentName": "Dupont", "studentFirstName": "Alice"}]
        with patch_email(None):
            result = parse_grades_api(data, None)
        assert len(result) == 1

    def test_missing_name_fields(self):
        data = [{}]
        with patch_email(None):
            result = parse_grades_api(data, mock_db())
        assert result[0]["first_name"] == ""
        assert result[0]["last_name"] == ""


# --- parse_internships_api ---


class TestParseInternshipsApi:
    def test_basic(self):
        data = [
            {
                "external_student_id": "EXT001",
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "status": "Validé",
                "company_name": "Capgemini",
            }
        ]
        with patch_email("alice@test.fr"):
            result = parse_internships_api(data, mock_db())
        assert len(result) == 1
        assert result[0]["student_email"] == "alice@test.fr"
        assert result[0]["external_student_id"] == "EXT001"
        assert result[0]["company_name"] == "Capgemini"

    def test_email_not_found_returns_none(self):
        data = [{"student_last_name": "Inconnu", "student_first_name": "Personne"}]
        with patch_email(None):
            result = parse_internships_api(data, mock_db())
        assert result[0]["student_email"] is None

    def test_empty_list(self):
        result = parse_internships_api([], mock_db())
        assert result == []

    def test_original_fields_preserved(self):
        data = [
            {
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "start_date": "2024-09-01",
                "end_date": "2025-02-28",
                "education_level_id": "BUT2",
            }
        ]
        with patch_email("alice@test.fr"):
            result = parse_internships_api(data, mock_db())
        assert result[0]["start_date"] == "2024-09-01"
        assert result[0]["end_date"] == "2025-02-28"
        assert result[0]["education_level_id"] == "BUT2"

    def test_multiple_internships(self):
        data = [
            {"student_last_name": "Dupont", "student_first_name": "Alice"},
            {"student_last_name": "Martin", "student_first_name": "Bob"},
        ]
        emails = ["alice@test.fr", "bob@test.fr"]
        with patch("utils.api_adapters.get_student_email_by_name", side_effect=emails):
            result = parse_internships_api(data, mock_db())
        assert len(result) == 2
        assert result[1]["student_email"] == "bob@test.fr"

    def test_missing_name_fields(self):
        data = [{}]
        with patch_email(None):
            result = parse_internships_api(data, mock_db())
        assert result[0]["student_email"] is None


# --- parse_student_list_api ---


class TestParseStudentListApi:
    def test_basic(self):
        data = [{"lastName": "Dupont", "firstName": "Alice"}]
        with patch_email("alice@test.fr"):
            result = parse_student_list_api(data, mock_db())
        assert len(result) == 1
        assert result[0]["student_email"] == "alice@test.fr"
        assert result[0]["lastName"] == "Dupont"
        assert result[0]["firstName"] == "Alice"

    def test_email_not_found_returns_none(self):
        data = [{"lastName": "Inconnu", "firstName": "Personne"}]
        with patch_email(None):
            result = parse_student_list_api(data, mock_db())
        assert result[0]["student_email"] is None

    def test_empty_list(self):
        result = parse_student_list_api([], mock_db())
        assert result == []

    def test_original_fields_preserved(self):
        data = [
            {"lastName": "Dupont", "firstName": "Alice", "group": "G1", "year": "BUT2"}
        ]
        with patch_email("alice@test.fr"):
            result = parse_student_list_api(data, mock_db())
        assert result[0]["group"] == "G1"
        assert result[0]["year"] == "BUT2"

    def test_multiple_students(self):
        data = [
            {"lastName": "Dupont", "firstName": "Alice"},
            {"lastName": "Martin", "firstName": "Bob"},
        ]
        emails = ["alice@test.fr", "bob@test.fr"]
        with patch("utils.api_adapters.get_student_email_by_name", side_effect=emails):
            result = parse_student_list_api(data, mock_db())
        assert len(result) == 2
        assert result[0]["student_email"] == "alice@test.fr"
        assert result[1]["student_email"] == "bob@test.fr"

    def test_missing_name_fields(self):
        data = [{}]
        with patch_email(None):
            result = parse_student_list_api(data, mock_db())
        assert result[0]["student_email"] is None
