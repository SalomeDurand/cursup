import pandas as pd
import pytest

from app.data.fetchData import (
    check_header,
    parse_column_structure,
    build_student_grade_hierarchy,
    parse_excel_to_objects,
)


class TestCheckHeaderStudent:
    def test_basic_columns(self):
        columns = ["Nom", "Prenom", "Email", "Random"]
        result = check_header(columns, "student")

        assert "Nom" in result
        assert "Prenom" in result
        assert "Email" in result
        assert "Random" not in result

    def test_with_regex_column(self):
        columns = ["Math-A6BRS101", "Nom"]
        result = check_header(columns, "student")

        assert "Math-A6BRS101" in result
        assert "Nom" in result

    def test_whitespace_and_case_insensitive(self):
        columns = ["  nom  ", "PRENOM", "email "]
        result = check_header(columns, "student")

        assert "nom" in result
        assert "PRENOM" in result
        assert "email" in result

    def test_no_valid_columns(self, capsys):
        columns = ["Random1", "Random2"]
        result = check_header(columns, "student")

        assert result == []

    def test_invalid_mode_raises(self):
        with pytest.raises(ValueError):
            check_header(["Nom"], "unknown")


class TestParseColumnStructure:
    def test_basic_subject_and_eval(self):
        columns = [
            "UE Math-A6BUE01",
            "Algebre-A6BRS101",
            "Controle1-A6BR1011",
        ]

        structure = parse_column_structure(columns)

        assert len(structure) == 2

        subject = structure[0]
        eval_ = structure[1]

        assert subject["code"] == "A6BRS101"
        assert subject["parent_code"] is None
        assert eval_["parent_code"] == "A6BRS101"

    def test_multiple_subjects_single_eval(self):
        columns = [
            "UE Info-A6BUE02",
            "Prog-A6BRS201",
            "Algo-A6BRS202",
            "Exam-A6BR2011",
        ]

        structure = parse_column_structure(columns)

        subjects = [s for s in structure if s["parent_code"] is None]
        evals = [s for s in structure if s["parent_code"] is not None]

        assert len(subjects) == 2
        assert len(evals) == 1

        eval_parent_codes = {e["parent_code"] for e in evals}
        assert "A6BRS201" in eval_parent_codes

    def test_eval_without_subject_uses_current_subject(self):

        columns = [
            "UE Math-A6BUE01",
            "Controle1-A6BR1011",
        ]

        structure = parse_column_structure(columns)

        assert len(structure) == 1
        eval_ = structure[0]

        assert eval_["code"] == "A6BR1011"
        assert eval_["parent_code"] is None


class TestBuildStudentGradeHierarchy:
    def test_single_student_with_eval(self):
        rows = [
            {
                "student_last_name": "Dupont",
                "student_first_name": "Jean",
                "code": "A6BRS101",
                "label": "Math",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 12,
            },
            {
                "student_last_name": "Dupont",
                "student_first_name": "Jean",
                "code": "A6BR1011",
                "label": "Exam",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": "A6BRS101",
                "value": 14,
            },
        ]

        result = build_student_grade_hierarchy(rows)

        assert len(result) == 1

        student = result[0]
        assert student["studentName"] == "Dupont"
        assert student["studentFirstName"] == "Jean"

        ue = student["ues"][0]
        assert ue["ueCode"] == "A6BUE01"

        subject = ue["subjects"][0]
        assert subject["label"] == "Math"
        assert len(subject["evaluations"]) == 1
        assert subject["evaluations"][0]["note"] == 14

    def test_status_valid_pending_invalid(self):
        rows_valid = [
            {
                "student_last_name": "Martin",
                "student_first_name": "Paul",
                "code": "A6BRS101",
                "label": "Math",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 9,
            },
            {
                "student_last_name": "Martin",
                "student_first_name": "Paul",
                "code": "A6BRS102",
                "label": "Physique",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 11,
            },
        ]

        result_valid = build_student_grade_hierarchy(rows_valid)
        ue_valid = result_valid[0]["ues"][0]
        assert ue_valid["ueStatus"] == "valid"

        rows_pending = [
            {
                "student_last_name": "Martin",
                "student_first_name": "Paul",
                "code": "A6BRS101",
                "label": "Math",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": None,
            },
        ]

        result_pending = build_student_grade_hierarchy(rows_pending)
        ue_pending = result_pending[0]["ues"][0]
        assert ue_pending["ueStatus"] == "pending"

        rows_invalid = [
            {
                "student_last_name": "Martin",
                "student_first_name": "Paul",
                "code": "A6BRS101",
                "label": "Math",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 5,
            },
            {
                "student_last_name": "Martin",
                "student_first_name": "Paul",
                "code": "A6BRS102",
                "label": "Physique",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 7,
            },
        ]

        result_invalid = build_student_grade_hierarchy(rows_invalid)
        ue_invalid = result_invalid[0]["ues"][0]
        assert ue_invalid["ueStatus"] == "invalid"

    def test_multiple_ues_for_same_student(self):
        rows = [
            {
                "student_last_name": "Durand",
                "student_first_name": "Alice",
                "code": "A6BRS101",
                "label": "Math",
                "ue_code": "A6BUE01",
                "ue_label": "UE Math",
                "parent_subject_code": None,
                "value": 12,
            },
            {
                "student_last_name": "Durand",
                "student_first_name": "Alice",
                "code": "A6BRS201",
                "label": "Informatique",
                "ue_code": "A6BUE02",
                "ue_label": "UE Info",
                "parent_subject_code": None,
                "value": 15,
            },
        ]

        result = build_student_grade_hierarchy(rows)

        assert len(result) == 1
        student = result[0]
        assert len(student["ues"]) == 2

        ue_codes = {ue["ueCode"] for ue in student["ues"]}
        assert "A6BUE01" in ue_codes
        assert "A6BUE02" in ue_codes


class TestParseExcelToObjects:
    def test_parse_excel_like_dataframe_basic(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Jean"],
                "Math-A6BRS101": [15],
            }
        )

        def mock_read_excel(*args, **kwargs):
            return df

        monkeypatch.setattr(pd, "read_excel", mock_read_excel)

        result = parse_excel_to_objects("fake.xlsx", "student")

        assert len(result) == 1
        assert result[0]["Nom"] == "Dupont"
        assert result[0]["Prenom"] == "Jean"
        assert result[0]["Math-A6BRS101"] == 15

    def test_parse_excel_with_nan_converted_to_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Jean"],
                "Math-A6BRS101": [pd.NA],
            }
        )

        def mock_read_excel(*args, **kwargs):
            return df

        monkeypatch.setattr(pd, "read_excel", mock_read_excel)

        result = parse_excel_to_objects("fake.xlsx", "student")

        assert len(result) == 1
        assert result[0]["Math-A6BRS101"] is None

    def test_parse_excel_no_valid_columns(self, monkeypatch):
        df = pd.DataFrame(
                {
                    "Random1": [1],
                    "Random2": [2],
                }
            )

        def mock_read_excel(*args, **kwargs):
            return df

        monkeypatch.setattr(pd, "read_excel", mock_read_excel)

        result = parse_excel_to_objects("fake.xlsx", "student")

        assert result == []