from unittest.mock import MagicMock, patch

import pandas as pd
import pytest
from data.fetchData import (
    build_student_grade_hierarchy,
    build_student_project_hierarchy,
    check_header,
    import_excel_grades,
    import_excel_ue_grades,
    import_excel_projects,
    import_excel_teacher,
    parse_column_structure,
    parse_excel_to_objects,
    parse_ue_columns,
)

# --- check_header ---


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

    def test_no_valid_columns(self):
        columns = ["Random1", "Random2"]
        result = check_header(columns, "student")
        assert result == []

    def test_invalid_mode_raises(self):
        with pytest.raises(ValueError):
            check_header(["Nom"], "unknown")


# --- parse_column_structure ---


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


# --- parse_ue_columns ---


class TestParseUEColumns:
    def test_ue_prefix_columns(self):
        columns = [
            "Nom",
            "Prenom",
            "UE1 - Math",
            "UE2_Info",
        ]
        structure = parse_ue_columns(columns)
        assert len(structure) == 2
        ue_codes = {s["ue_code"] for s in structure}
        assert ue_codes == {"UE1", "UE2"}
        labels = {s["label"] for s in structure}
        assert "Math" in labels


# --- build_student_grade_hierarchy ---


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
        assert result_valid[0]["ues"][0]["ueStatus"] == "valid"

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
        assert result_pending[0]["ues"][0]["ueStatus"] == "pending"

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
        assert result_invalid[0]["ues"][0]["ueStatus"] == "invalid"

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


# --- parse_excel_to_objects ---


class TestParseExcelToObjects:
    def test_parse_excel_like_dataframe_basic(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Jean"],
                "Math-A6BRS101": [15],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)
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
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)
        result = parse_excel_to_objects("fake.xlsx", "student")
        assert len(result) == 1
        assert result[0]["Math-A6BRS101"] is None

    def test_parse_excel_no_valid_columns(self, monkeypatch):
        df = pd.DataFrame({"Random1": [1], "Random2": [2]})
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)
        result = parse_excel_to_objects("fake.xlsx", "student")
        assert result == []


# --- build_student_project_hierarchy ---


class TestBuildStudentProjectHierarchy:
    def test_single_student_single_project(self):
        rows = [
            {
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "description": "App web",
                "progression": "80%",
                "note": 15.0,
                "tutor": "M. Martin",
                "deliverables": "Rapport",
                "school_year": "2024-2025",
            }
        ]
        result = build_student_project_hierarchy(rows)
        assert len(result) == 1
        assert result[0]["studentName"] == "Dupont"
        assert result[0]["studentFirstName"] == "Alice"
        assert len(result[0]["projects"]) == 1
        project = result[0]["projects"][0]
        assert project["description"] == "App web"
        assert project["note"] == 15.0
        assert project["schoolYear"] == "2024-2025"

    def test_multiple_projects_same_student(self):
        rows = [
            {
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "description": "Projet 1",
                "progression": "50%",
                "note": 12.0,
                "tutor": "M. A",
                "deliverables": None,
                "school_year": "2023-2024",
            },
            {
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "description": "Projet 2",
                "progression": "100%",
                "note": 16.0,
                "tutor": "M. B",
                "deliverables": "Rapport",
                "school_year": "2024-2025",
            },
        ]
        result = build_student_project_hierarchy(rows)
        assert len(result) == 1
        assert len(result[0]["projects"]) == 2

    def test_multiple_students(self):
        rows = [
            {
                "student_last_name": "Dupont",
                "student_first_name": "Alice",
                "description": "Projet A",
                "progression": None,
                "note": None,
                "tutor": None,
                "deliverables": None,
                "school_year": "2024-2025",
            },
            {
                "student_last_name": "Martin",
                "student_first_name": "Bob",
                "description": "Projet B",
                "progression": None,
                "note": None,
                "tutor": None,
                "deliverables": None,
                "school_year": "2024-2025",
            },
        ]
        result = build_student_project_hierarchy(rows)
        assert len(result) == 2
        names = {r["studentName"] for r in result}
        assert "Dupont" in names
        assert "Martin" in names

    def test_empty_rows(self):
        result = build_student_project_hierarchy([])
        assert result == []

    def test_project_fields_mapping(self):
        rows = [
            {
                "student_last_name": "Zola",
                "student_first_name": "Emile",
                "description": "Desc",
                "progression": "30%",
                "note": 10.5,
                "tutor": "Tuteur",
                "deliverables": "Livrable",
                "school_year": "2024-2025",
            }
        ]
        result = build_student_project_hierarchy(rows)
        project = result[0]["projects"][0]
        assert project["progression"] == "30%"
        assert project["tutor"] == "Tuteur"
        assert project["deliverables"] == "Livrable"


# --- import_excel_grades ---


class TestImportExcelGrades:
    def test_basic_import(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Alice"],
                "Math-A6BRS101": [14.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            count = import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1
        grades = mock_insert.call_args[0][1]
        assert grades[0]["last_name"] == "Dupont"
        assert grades[0]["first_name"] == "Alice"
        assert grades[0]["value"] == 14.0
        assert grades[0]["year"] == "2024-2025"

    def test_skips_rows_without_name(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont", None, ""],
                "Prenom": ["Alice", "Bob", "Charlie"],
                "Math-A6BRS101": [14.0, 12.0, 10.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch("repository.student_grade_repository.bulk_insert_grades"),
        ):
            count = import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1

    def test_missing_nom_prenom_raises(self, monkeypatch):
        monkeypatch.setattr(
            pd, "read_excel", lambda *a, **kw: pd.DataFrame({"Random": [1]})
        )

        with patch("repository.student_grade_repository.ensure_student_grade_table"):
            with pytest.raises(ValueError, match="Nom"):
                import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

    def test_non_numeric_grade_becomes_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Alice"],
                "Math-A6BRS101": ["abs"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert mock_insert.call_args[0][1][0]["value"] is None

    def test_nan_grade_becomes_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Alice"],
                "Math-A6BRS101": [float("nan")],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert mock_insert.call_args[0][1][0]["value"] is None

    def test_multiple_students(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont", "Martin"],
                "Prenom": ["Alice", "Bob"],
                "Info-A6BRT201": [10.0, 13.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            count = import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 2
        assert len(mock_insert.call_args[0][1]) == 2


# --- import_excel_ue_grades ---


class TestImportExcelUEGrades:
    def test_import_ue_prefix_columns(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Alice"],
                "UE1 - Math": [12.0],
                "UE2_Info": [15.0],
                "Random": [9.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            count = import_excel_ue_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1
        grades = mock_insert.call_args[0][1]
        ue_codes = {g["ue_code"] for g in grades}
        assert ue_codes == {"UE1", "UE2"}
        assert len(grades) == 2

    def test_import_ue_prefix_columns(self, monkeypatch):
        df = pd.DataFrame(
            {
                "Nom": ["Dupont"],
                "Prenom": ["Alice"],
                "UE1 - Math": [12.0],
                "UE2_Info": [15.0],
                "Random": [9.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.student_grade_repository.ensure_student_grade_table"),
            patch(
                "repository.student_grade_repository.bulk_insert_grades"
            ) as mock_insert,
        ):
            count = import_excel_grades("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1
        grades = mock_insert.call_args[0][1]
        ue_codes = {g["ue_code"] for g in grades}
        assert ue_codes == {"UE1", "UE2"}
        assert len(grades) == 2


# --- import_excel_teacher ---


class TestImportExcelTeacher:
    def test_basic_import(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nameProfessor": ["Jean"],
                "surnameProfessor": ["Dupont"],
                "mailProfessor": ["jean@univ.fr"],
                "nameModule": ["Math"],
                "type": ["CM"],
                "nameSkill": ["Calcul"],
                "codeSkill": ["MATH01"],
                "nameGroupe": ["G1"],
                "nameStudent": ["Alice"],
                "surnameStudent": ["Martin"],
                "mailStudent": ["alice@test.fr"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.teacher_repository.ensure_teacher_table"),
            patch(
                "repository.teacher_repository.bulk_insert_teacher_resources"
            ) as mock_insert,
        ):
            count = import_excel_teacher("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1
        record = mock_insert.call_args[0][1][0]
        assert record["firstname_teacher"] == "Jean"
        assert record["name_teacher"] == "Dupont"
        assert record["mail_teacher"] == "jean@univ.fr"
        assert record["school_year"] == "2024-2025"

    def test_skips_rows_without_name(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nameProfessor": ["Jean", None],
                "surnameProfessor": ["Dupont", "Martin"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.teacher_repository.ensure_teacher_table"),
            patch("repository.teacher_repository.bulk_insert_teacher_resources"),
        ):
            count = import_excel_teacher("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1

    def test_missing_required_columns_raises(self, monkeypatch):
        monkeypatch.setattr(
            pd, "read_excel", lambda *a, **kw: pd.DataFrame({"Random": [1]})
        )

        with patch("repository.teacher_repository.ensure_teacher_table"):
            with pytest.raises(ValueError, match="nameProfessor"):
                import_excel_teacher("fake.xlsx", 0, "2024-2025", MagicMock())

    def test_optional_columns_become_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nameProfessor": ["Jean"],
                "surnameProfessor": ["Dupont"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.teacher_repository.ensure_teacher_table"),
            patch(
                "repository.teacher_repository.bulk_insert_teacher_resources"
            ) as mock_insert,
        ):
            import_excel_teacher("fake.xlsx", 0, "2024-2025", MagicMock())

        record = mock_insert.call_args[0][1][0]
        assert record["mail_teacher"] is None
        assert record["name_module"] is None


# --- import_excel_projects ---


class TestImportExcelProjects:
    def test_basic_import(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nom": ["Dupont"],
                "prenom": ["Alice"],
                "description": ["App web"],
                "progression": ["80%"],
                "note": [15.0],
                "tuteur": ["M. Martin"],
                "livrables": ["Rapport"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.project_repository.ensure_project_table"),
            patch("repository.project_repository.bulk_insert_projects") as mock_insert,
        ):
            count = import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1
        record = mock_insert.call_args[0][1][0]
        assert record["student_last_name"] == "Dupont"
        assert record["student_first_name"] == "Alice"
        assert record["note"] == 15.0
        assert record["school_year"] == "2024-2025"

    def test_skips_rows_without_name(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nom": ["Dupont", ""],
                "prenom": ["Alice", "Bob"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.project_repository.ensure_project_table"),
            patch("repository.project_repository.bulk_insert_projects"),
        ):
            count = import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 1

    def test_missing_required_columns_raises(self, monkeypatch):
        monkeypatch.setattr(
            pd, "read_excel", lambda *a, **kw: pd.DataFrame({"Random": [1]})
        )

        with patch("repository.project_repository.ensure_project_table"):
            with pytest.raises(ValueError, match="nom"):
                import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

    def test_non_numeric_note_becomes_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nom": ["Dupont"],
                "prenom": ["Alice"],
                "note": ["abs"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.project_repository.ensure_project_table"),
            patch("repository.project_repository.bulk_insert_projects") as mock_insert,
        ):
            import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

        assert mock_insert.call_args[0][1][0]["note"] is None

    def test_optional_columns_become_none(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nom": ["Dupont"],
                "prenom": ["Alice"],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.project_repository.ensure_project_table"),
            patch("repository.project_repository.bulk_insert_projects") as mock_insert,
        ):
            import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

        record = mock_insert.call_args[0][1][0]
        assert record["description"] is None
        assert record["note"] is None
        assert record["tutor"] is None

    def test_multiple_students(self, monkeypatch):
        df = pd.DataFrame(
            {
                "nom": ["Dupont", "Martin"],
                "prenom": ["Alice", "Bob"],
                "note": [15.0, 12.0],
            }
        )
        monkeypatch.setattr(pd, "read_excel", lambda *a, **kw: df)

        with (
            patch("repository.project_repository.ensure_project_table"),
            patch("repository.project_repository.bulk_insert_projects"),
        ):
            count = import_excel_projects("fake.xlsx", 0, "2024-2025", MagicMock())

        assert count == 2
