import os
import re
from typing import Any, Dict, List

import pandas as pd

DEFAULT_FILE_PATH = os.path.join(os.path.dirname(__file__), "data", "testExel2.xls")

allowed_fields_student = [
    "n° etudiant",
    "nom",
    "prenom",
    "email",
    "bac",
    "groupe",
    "abs",
]

allowed_fields_ressource = [
    "nameProfessor",
    "surnameProfessor",
    "mailProfessor",
    "nameModule",
    "type",
    "nameSkill",
    "codeSkill",
    "nameGroupe",
    "nameStudent",
    "surnameStudent",
    "mailStudent",
]

allowed_fields_project = [
    "nom",
    "prenom",
    "description",
    "progression",
    "note",
    "tuteur",
    "livrables",
]

regexStudent = r"^.+-A6B(RS|RT)\d{3}$|^.+-A6BS\d{3}$|^.+-A6BUE\d{2}$|^.+-A6BR\d{4}$"

RE_UE = re.compile(r"^(.+)-A6BUE(\d{2})$")
RE_SUBJECT_RS = re.compile(r"^(.+)-A6BRS(\d{3})$")
RE_SUBJECT_RT = re.compile(r"^(.+)-A6BRT(\d{3})$")
RE_SUBJECT_S = re.compile(r"^(.+)-A6BS(\d{3})$")
RE_EVAL = re.compile(r"^(.+)-A6BR(\d{4})$")
RE_UE_CODE = re.compile(r"^(UE)\s*(\d+)", re.IGNORECASE)


def check_header(columns: List[str], mode: str) -> List[str]:
    validated_columns = []
    if mode == "student":
        allowed_lower = {s.lower() for s in allowed_fields_student}
    elif mode == "ressource":
        allowed_lower = {s.lower() for s in allowed_fields_ressource}
    elif mode == "project":
        allowed_lower = {s.lower() for s in allowed_fields_project}
    else:
        raise ValueError(f"Mode non supporté: {mode}")

    for c in columns:
        c_clean = str(c).strip()
        c_lower = c_clean.lower()

        if c_lower in allowed_lower:
            validated_columns.append(c_clean)
            continue

        if mode == "student" and re.fullmatch(regexStudent, c_clean):
            validated_columns.append(c_clean)

    print(f"Mode: {mode} - Colonnes validées: {validated_columns}")
    return validated_columns


def parse_excel_to_objects(
    file_path: str, mode: str, header_row: int = 0
) -> List[Dict[str, Any]]:
    df = pd.read_excel(file_path, header=header_row)

    df.columns = [str(c).strip() for c in df.columns]

    valid_columns = check_header(df.columns.tolist(), mode)

    if valid_columns:
        df = df[valid_columns]
    else:
        df = df[[]]

    df = df.where(pd.notnull(df), None)

    records = df.to_dict(orient="records")

    return records


def _normalize_grade_code(text: str) -> str:
    cleaned = re.sub(r"\s+", " ", str(text)).strip()
    code = re.sub(r"[^A-Za-z0-9]+", "_", cleaned).strip("_")
    return (code or "UE")[:100]


def _parse_ue_column(col: str) -> Dict[str, Any]:
    col_clean = col.strip()
    match = RE_UE_CODE.match(col_clean)
    if match:
        ue_code = f"UE{match.group(2)}"
        remainder = col_clean[match.end() :].strip()
    else:
        ue_code = col_clean.split()[0] if col_clean else "UE"
        remainder = col_clean[len(ue_code) :].strip() if col_clean else ""

    remainder = remainder.lstrip(":-_ ").strip()
    label = remainder or col_clean
    ue_label = remainder or ue_code

    return {
        "code": _normalize_grade_code(col_clean),
        "label": label,
        "ue_code": ue_code,
        "ue_label": ue_label,
        "column": col_clean,
        "parent_code": None,
    }


def parse_ue_columns(columns: List[str]) -> List[Dict[str, Any]]:
    structure = []
    for col in columns:
        col_clean = str(col).strip()
        if not col_clean or not col_clean.lower().startswith("ue"):
            continue
        structure.append(_parse_ue_column(col_clean))
    return structure


def parse_column_structure(columns: List[str]) -> List[Dict[str, Any]]:
    """Analyse les colonnes pour la hiérarchie UE > Matière > Éval."""

    ue_map = {}
    for col in columns:
        col_clean = col.strip()
        m = RE_UE.match(col_clean)
        if m:
            ue_code = f"A6BUE{m.group(2)}"
            ue_map[ue_code] = m.group(1).strip()

    def _find_ue(digits_3: str):
        """Retrouve l'UE depuis les 2 premiers chiffres."""
        ue_suffix = digits_3[:2]
        ue_code = f"A6BUE{ue_suffix}"
        return ue_code, ue_map.get(ue_code)

    structure = []
    current_subject_code = None

    for col in columns:
        col_clean = col.strip()

        if RE_UE.match(col_clean):
            continue

        matched = False
        for pattern, prefix in [
            (RE_SUBJECT_RS, "A6BRS"),
            (RE_SUBJECT_RT, "A6BRT"),
            (RE_SUBJECT_S, "A6BS"),
        ]:
            m = pattern.match(col_clean)
            if m:
                digits = m.group(2)
                code = f"{prefix}{digits}"
                current_subject_code = code
                ue_code, ue_label = _find_ue(digits)
                structure.append(
                    {
                        "code": code,
                        "label": m.group(1).strip(),
                        "ue_code": ue_code,
                        "ue_label": ue_label or ue_code,
                        "column": col_clean,
                        "parent_code": None,
                    }
                )
                matched = True
                break

        if matched:
            continue

        m = RE_EVAL.match(col_clean)
        if m:
            eval_code = f"A6BR{m.group(2)}"
            eval_digits = m.group(2)
            parent_digits = eval_digits[:3]
            ue_code, ue_label = _find_ue(eval_digits)

            parent_code = None
            for s in reversed(structure):
                if s["parent_code"] is None:
                    s_digits = re.search(r"\d{3}", s["code"])
                    if s_digits and s_digits.group() == parent_digits:
                        parent_code = s["code"]
                        break

            structure.append(
                {
                    "code": eval_code,
                    "label": m.group(1).strip(),
                    "ue_code": ue_code,
                    "ue_label": ue_label or ue_code,
                    "column": col_clean,
                    "parent_code": parent_code or current_subject_code,
                }
            )

    return structure


def import_excel_grades(file_path: str, header_row: int, school_year: str, db):
    """Parse un fichier Excel et insère les notes des étudiants en base."""
    from repository.student_grade_repository import (
        bulk_insert_grades,
        ensure_student_grade_table,
    )

    ensure_student_grade_table(db)

    df = pd.read_excel(file_path, header=header_row)
    df.columns = [str(c).strip() for c in df.columns]

    structure = parse_column_structure(df.columns.tolist())
    print(f"[IMPORT] Structure parsée: {len(structure)} colonnes de notes détectées")

    col_map = {c.lower(): c for c in df.columns}
    nom_col = col_map.get("nom")
    prenom_col = col_map.get("prenom")

    if not nom_col or not prenom_col:
        raise ValueError("Colonnes 'Nom' et 'Prenom' requises dans le fichier Excel")

    grades_to_insert = []
    student_count = 0

    for _, row in df.iterrows():
        last_name = str(row[nom_col]).strip() if pd.notnull(row[nom_col]) else ""
        first_name = str(row[prenom_col]).strip() if pd.notnull(row[prenom_col]) else ""

        if not last_name or not first_name:
            continue

        student_count += 1

        for col_info in structure:
            value = row.get(col_info["column"])
            float_value = None
            if pd.notnull(value):
                try:
                    float_value = float(value)
                except (ValueError, TypeError):
                    float_value = None

            grades_to_insert.append(
                {
                    "last_name": last_name,
                    "first_name": first_name,
                    "code": col_info["code"],
                    "label": col_info["label"],
                    "ue_code": col_info.get("ue_code"),
                    "ue_label": col_info.get("ue_label"),
                    "parent_code": col_info.get("parent_code"),
                    "value": float_value,
                    "year": school_year,
                }
            )

    bulk_insert_grades(db, grades_to_insert)
    count = len(grades_to_insert)
    print(f"[IMPORT] {student_count} étudiants, {count} notes")

    return student_count


def import_excel_ue_grades(file_path: str, header_row: int, school_year: str, db):
    """Parse un fichier Excel (colonnes UE*) et insère les notes UE en base."""
    from repository.student_grade_repository import (
        bulk_insert_grades,
        ensure_student_grade_table,
    )

    ensure_student_grade_table(db)

    df = pd.read_excel(file_path, header=header_row)
    df.columns = [str(c).strip() for c in df.columns]

    structure = parse_ue_columns(df.columns.tolist())
    if not structure:
        raise ValueError("Aucune colonne UE détectée dans le fichier Excel")

    col_map = {c.lower(): c for c in df.columns}
    nom_col = col_map.get("nom")
    prenom_col = col_map.get("prenom")

    if not nom_col or not prenom_col:
        raise ValueError("Colonnes 'Nom' et 'Prenom' requises dans le fichier Excel")

    grades_to_insert = []
    student_count = 0

    for _, row in df.iterrows():
        last_name = str(row[nom_col]).strip() if pd.notnull(row[nom_col]) else ""
        first_name = (
            str(row[prenom_col]).strip() if pd.notnull(row[prenom_col]) else ""
        )

        if not last_name or not first_name:
            continue

        student_count += 1

        for col_info in structure:
            value = row.get(col_info["column"])
            float_value = None
            if pd.notnull(value):
                try:
                    float_value = float(value)
                except (ValueError, TypeError):
                    float_value = None

            grades_to_insert.append(
                {
                    "last_name": last_name,
                    "first_name": first_name,
                    "code": col_info["code"],
                    "label": col_info["label"],
                    "ue_code": col_info.get("ue_code"),
                    "ue_label": col_info.get("ue_label"),
                    "parent_code": None,
                    "value": float_value,
                    "year": school_year,
                }
            )

    bulk_insert_grades(db, grades_to_insert)
    count = len(grades_to_insert)
    print(f"[IMPORT-UE] {student_count} étudiants, {count} notes")

    return student_count


def build_student_grade_hierarchy(
    rows,
) -> List[Dict[str, Any]]:
    """Hiérarchie UE > Matière > Éval depuis la base."""
    students = {}
    for row in rows:
        key = (row["student_last_name"], row["student_first_name"])
        if key not in students:
            students[key] = []
        students[key].append(row)

    result = []
    for (last_name, first_name), grades in students.items():
        ue_dict = {}
        for grade in grades:
            ue_code = grade["ue_code"] or "unknown"
            if ue_code not in ue_dict:
                ue_dict[ue_code] = {
                    "ueCode": ue_code,
                    "ueLabel": grade["ue_label"] or ue_code,
                    "subjects": {},
                    "evaluations_by_parent": {},
                }

            if grade["parent_subject_code"]:
                parent = grade["parent_subject_code"]
                if parent not in ue_dict[ue_code]["evaluations_by_parent"]:
                    ue_dict[ue_code]["evaluations_by_parent"][parent] = []
                ue_dict[ue_code]["evaluations_by_parent"][parent].append(
                    {
                        "label": grade["label"],
                        "note": grade["value"],
                    }
                )
            else:
                ue_dict[ue_code]["subjects"][grade["code"]] = {
                    "label": grade["label"],
                    "note": grade["value"],
                    "evaluations": [],
                }

        ues = []
        for ue_code, ue_data in ue_dict.items():
            subjects = []
            for subj_code, subj in ue_data["subjects"].items():
                subj["evaluations"] = ue_data["evaluations_by_parent"].get(
                    subj_code, []
                )
                subjects.append(subj)

            notes = [s["note"] for s in subjects if s["note"] is not None]
            if notes:
                avg = sum(notes) / len(notes)
                status = (
                    "valid" if avg >= 10 else ("pending" if avg >= 8 else "invalid")
                )
            else:
                status = "pending"

            ues.append(
                {
                    "ueCode": ue_code,
                    "ueLabel": ue_data["ueLabel"],
                    "ueStatus": status,
                    "subjects": subjects,
                }
            )

        result.append(
            {
                "studentName": last_name,
                "studentFirstName": first_name,
                "ues": ues,
            }
        )

    return result


def import_excel_teacher(file_path: str, header_row: int, school_year: str, db):
    """Parse un fichier Excel teacher (resource) et insère en base."""
    from repository.teacher_repository import (
        bulk_insert_teacher_resources,
        ensure_teacher_table,
    )

    ensure_teacher_table(db)

    df = pd.read_excel(file_path, header=header_row)
    df.columns = [str(c).strip() for c in df.columns]

    col_map = {c.lower(): c for c in df.columns}
    firstname_col = col_map.get("nameprofessor")
    lastname_col = col_map.get("surnameprofessor")
    mail_col = col_map.get("mailprofessor")
    module_col = col_map.get("namemodule")
    type_col = col_map.get("type")
    skill_name_col = col_map.get("nameskill")
    skill_code_col = col_map.get("codeskill")
    groupe_col = col_map.get("namegroupe")
    student_name_col = col_map.get("namestudent")
    student_surname_col = col_map.get("surnamestudent")
    student_mail_col = col_map.get("mailstudent")

    if not firstname_col or not lastname_col:
        raise ValueError("Colonnes 'nameProfessor' et 'surnameProfessor' requises")

    teacher_records = []
    teacher_count = 0

    for _, row in df.iterrows():
        first_name = (
            str(row[firstname_col]).strip() if pd.notnull(row[firstname_col]) else ""
        )
        last_name = (
            str(row[lastname_col]).strip() if pd.notnull(row[lastname_col]) else ""
        )

        if not last_name or not first_name:
            continue

        teacher_count += 1
        teacher_records.append(
            {
                "firstname_teacher": first_name,
                "name_teacher": last_name,
                "mail_teacher": (
                    str(row[mail_col]).strip()
                    if mail_col and pd.notnull(row[mail_col])
                    else None
                ),
                "name_module": (
                    str(row[module_col]).strip()
                    if module_col and pd.notnull(row[module_col])
                    else None
                ),
                "type": (
                    str(row[type_col]).strip()
                    if type_col and pd.notnull(row[type_col])
                    else None
                ),
                "name_skill": (
                    str(row[skill_name_col]).strip()
                    if skill_name_col and pd.notnull(row[skill_name_col])
                    else None
                ),
                "code_skill": (
                    str(row[skill_code_col]).strip()
                    if skill_code_col and pd.notnull(row[skill_code_col])
                    else None
                ),
                "name_groupe": (
                    str(row[groupe_col]).strip()
                    if groupe_col and pd.notnull(row[groupe_col])
                    else None
                ),
                "name_student": (
                    str(row[student_name_col]).strip()
                    if student_name_col and pd.notnull(row[student_name_col])
                    else None
                ),
                "surname_student": (
                    str(row[student_surname_col]).strip()
                    if student_surname_col and pd.notnull(row[student_surname_col])
                    else None
                ),
                "mail_student": (
                    str(row[student_mail_col]).strip()
                    if student_mail_col and pd.notnull(row[student_mail_col])
                    else None
                ),
                "school_year": school_year,
            }
        )

    bulk_insert_teacher_resources(db, teacher_records)
    print(f"[IMPORT-TEACHER] {teacher_count} lignes prof importées")

    return teacher_count


def import_excel_projects(file_path: str, header_row: int, school_year: str, db):
    """Parse un fichier Excel projet et insère les projets en base."""
    from repository.project_repository import bulk_insert_projects, ensure_project_table

    ensure_project_table(db)

    df = pd.read_excel(file_path, header=header_row)
    df.columns = [str(c).strip() for c in df.columns]

    col_map = {c.lower(): c for c in df.columns}
    last_name_col = col_map.get("nom")
    first_name_col = col_map.get("prenom")
    description_col = col_map.get("description")
    progression_col = col_map.get("progression")
    note_col = col_map.get("note")
    tutor_col = col_map.get("tuteur")
    deliverables_col = col_map.get("livrables")

    if not last_name_col or not first_name_col:
        raise ValueError("Colonnes 'nom' et 'prenom' requises")

    project_records = []
    project_count = 0

    for _, row in df.iterrows():
        last_name = (
            str(row[last_name_col]).strip() if pd.notnull(row[last_name_col]) else ""
        )
        first_name = (
            str(row[first_name_col]).strip() if pd.notnull(row[first_name_col]) else ""
        )

        if not last_name or not first_name:
            continue

        project_count += 1

        note_value = None
        if note_col and pd.notnull(row[note_col]):
            try:
                note_value = float(row[note_col])
            except (ValueError, TypeError):
                note_value = None

        project_records.append(
            {
                "student_last_name": last_name,
                "student_first_name": first_name,
                "description": (
                    str(row[description_col]).strip()
                    if description_col and pd.notnull(row[description_col])
                    else None
                ),
                "progression": (
                    str(row[progression_col]).strip()
                    if progression_col and pd.notnull(row[progression_col])
                    else None
                ),
                "note": note_value,
                "tutor": (
                    str(row[tutor_col]).strip()
                    if tutor_col and pd.notnull(row[tutor_col])
                    else None
                ),
                "deliverables": (
                    str(row[deliverables_col]).strip()
                    if deliverables_col and pd.notnull(row[deliverables_col])
                    else None
                ),
                "school_year": school_year,
            }
        )

    bulk_insert_projects(db, project_records)
    print(f"[IMPORT-PROJECT] {project_count} projets importés")

    return project_count


def build_student_project_hierarchy(rows) -> List[Dict[str, Any]]:
    """Regroupe les projets par étudiant pour le frontend."""
    students = {}

    for row in rows:
        key = (row["student_last_name"], row["student_first_name"])
        if key not in students:
            students[key] = []

        students[key].append(
            {
                "description": row.get("description"),
                "progression": row.get("progression"),
                "note": row.get("note"),
                "tutor": row.get("tutor"),
                "deliverables": row.get("deliverables"),
                "schoolYear": row.get("school_year"),
            }
        )

    return [
        {
            "studentName": last_name,
            "studentFirstName": first_name,
            "projects": projects,
        }
        for (last_name, first_name), projects in students.items()
    ]
