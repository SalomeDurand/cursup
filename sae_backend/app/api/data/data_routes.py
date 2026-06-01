import json
import os
import tempfile
import traceback
from datetime import datetime
from typing import Any, Dict, List, Optional
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from core.database.database import get_db
from data.fetchData import (
    build_student_grade_hierarchy,
    build_student_project_hierarchy,
    import_excel_grades,
    import_excel_projects,
    import_excel_teacher,
    import_excel_ue_grades,
    parse_excel_to_objects,
)
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from repository.company_repository import (
    ensure_company_resource_table,
    get_company_records,
    replace_company_records,
)
from repository.project_repository import (
    ensure_project_table,
    get_all_projects,
    get_projects_by_student,
)
from repository.student_grade_repository import (
    ensure_student_grade_table,
    get_all_student_grades,
    get_available_years,
    get_distinct_students,
    get_grades_by_student,
)
from repository.teacher_repository import (
    bulk_insert_teacher_resources,
    ensure_teacher_table,
    get_all_teacher,
    get_teacher_professors,
    get_teacher_resources,
)
from sqlalchemy import text
from sqlalchemy.orm import Session

router = APIRouter(prefix="/data", tags=["Data"])

DATA_DIR = "/app/app/data/data"
NEXUS_STUDENTS_EXPORT_URL = "https://api.nexusportal.tech/external/export/students"
RENDER_TEACHER_EXPORT_URL = (
    "https://ressourceo-backend-latest.onrender.com/api-cursup/teachers"
)


def _nexus_headers() -> Dict[str, str]:
    api_key = os.getenv("NEXUS_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="NEXUS_API_KEY manquante dans le .env",
        )

    custom_header_name = os.getenv("NEXUS_API_KEY_HEADER", "x-api-key")

    return {
        "Accept": "application/json",
        "Authorization": f"Bearer {api_key}",
        custom_header_name: api_key,
    }


def _fetch_nexus_students(
    education_level_id: Optional[str] = None,
) -> List[Dict[str, Any]]:
    params = {}
    if education_level_id:
        params["educationLevelId"] = education_level_id

    url = NEXUS_STUDENTS_EXPORT_URL
    if params:
        url = f"{url}?{urlencode(params)}"

    request = Request(url, headers=_nexus_headers(), method="GET")

    try:
        with urlopen(request, timeout=30) as response:
            payload = response.read().decode("utf-8")
            data = json.loads(payload)
            if isinstance(data, list):
                return data
            if isinstance(data, dict):
                if isinstance(data.get("data"), list):
                    return data["data"]
                return [data]
            return []
    except HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Erreur API NexusPortal: HTTP {exc.code}",
        )
    except URLError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"API NexusPortal indisponible: {str(exc)}",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Erreur API NexusPortal: {str(exc)}",
        )


def _as_text(value: Any) -> Optional[str]:
    if value is None:
        return None
    text_value = str(value).strip()
    return text_value if text_value else None


def _extract_company_record(
    item: Dict[str, Any], education_level_id: Optional[str], fetched_at: datetime
) -> Dict[str, Any]:
    company_value = (
        item.get("company") or item.get("entreprise") or item.get("companyName")
    )

    tutor_value = (
        item.get("companyTutor")
        or item.get("tuteurs")
        or item.get("tutors")
        or item.get("tuteur")
    )
    if isinstance(tutor_value, list):
        tutor_text = ", ".join([str(v) for v in tutor_value if v is not None])
    else:
        tutor_text = _as_text(tutor_value)

    return {
        "external_student_id": _as_text(
            item.get("studentId") or item.get("id") or item.get("userId")
        ),
        "student_last_name": _as_text(item.get("lastName") or item.get("nom")),
        "student_first_name": _as_text(item.get("firstName") or item.get("prenom")),
        "status": _as_text(
            item.get("relationStatus") or item.get("status") or item.get("statut")
        ),
        "company_name": _as_text(company_value) or None,
        "tutors": tutor_text or None,
        "start_date": _as_text(item.get("startDate") or item.get("dateDebut")),
        "end_date": _as_text(item.get("endDate") or item.get("dateFin")),
        "education_level_id": _as_text(
            education_level_id or item.get("educationLevelId")
        ),
        "raw_payload_json": json.dumps(item, ensure_ascii=False),
        "fetched_at": fetched_at,
    }


def _sync_company_data(
    db: Session, education_level_id: Optional[str] = None
) -> Dict[str, Any]:
    ensure_company_resource_table(db)

    payload = _fetch_nexus_students(education_level_id=education_level_id)
    fetched_at = datetime.utcnow()
    records = [
        _extract_company_record(item, education_level_id, fetched_at)
        for item in payload
        if isinstance(item, dict)
    ]

    replace_company_records(
        db,
        records,
        education_level_id=education_level_id,
    )
    return {
        "message": "Synchronisation module entreprise réussie",
        "records_imported": len(records),
        "fetched_at": fetched_at.isoformat(),
    }


def _fetch_render_teachers(mail_teacher: Optional[str] = None) -> List[Dict[str, Any]]:
    url = RENDER_TEACHER_EXPORT_URL
    if mail_teacher:
        url = f"{url}/{quote(mail_teacher, safe='')}"

    request = Request(url, headers={"Accept": "application/json"}, method="GET")

    try:
        with urlopen(request, timeout=30) as response:
            payload = response.read().decode("utf-8")
            data = json.loads(payload)
            if isinstance(data, list):
                return data
            if isinstance(data, dict):
                if isinstance(data.get("data"), list):
                    return data["data"]
                return [data]
            return []
    except HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Erreur API Render teacher: HTTP {exc.code}",
        )
    except URLError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"API Render teacher indisponible: {str(exc)}",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Erreur API Render teacher: {str(exc)}",
        )


def _extract_teacher_api_record(
    item: Dict[str, Any],
    school_year: str,
    fallback_mail_teacher: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    last_name = _as_text(
        item.get("nameProfessor")
        or item.get("name_teacher")
        or item.get("teacherLastName")
    )
    first_name = _as_text(
        item.get("surnameProfessor")
        or item.get("firstname_teacher")
        or item.get("teacherFirstName")
    )

    if not first_name or not last_name:
        return None

    return {
        "firstname_teacher": first_name,
        "name_teacher": last_name,
        "mail_teacher": _as_text(
            item.get("mailProfessor")
            or item.get("mail_teacher")
            or item.get("teacherMail")
            or fallback_mail_teacher
        ),
        "name_module": _as_text(item.get("nameModule") or item.get("name_module")),
        "type": _as_text(item.get("type")),
        "name_skill": _as_text(item.get("nameSkill") or item.get("name_skill")),
        "code_skill": _as_text(item.get("codeSkill") or item.get("code_skill")),
        "name_groupe": _as_text(item.get("nameGroupe") or item.get("name_groupe")),
        "name_student": _as_text(item.get("nameStudent") or item.get("name_student")),
        "surname_student": _as_text(
            item.get("surnameStudent") or item.get("surname_student")
        ),
        "mail_student": _as_text(item.get("mailStudent") or item.get("mail_student")),
        "school_year": school_year,
    }


def _extract_teacher_api_records(
    item: Dict[str, Any],
    school_year: str,
    fallback_mail_teacher: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Support both flat rows and nested teacher->modules->groups->students payloads."""
    base_record = _extract_teacher_api_record(
        item,
        school_year=school_year,
        fallback_mail_teacher=fallback_mail_teacher,
    )
    if not base_record:
        return []

    modules = item.get("modules")
    if not isinstance(modules, list) or not modules:
        return [base_record]

    records: List[Dict[str, Any]] = []
    for module in modules:
        if not isinstance(module, dict):
            continue

        module_name = _as_text(module.get("nameModule") or module.get("name_module"))
        module_type = _as_text(module.get("type"))
        skills = module.get("skills")
        skill_pairs: List[tuple[Optional[str], Optional[str]]] = []
        if isinstance(skills, list) and skills:
            for skill in skills:
                if not isinstance(skill, dict):
                    continue
                skill_pairs.append(
                    (
                        _as_text(skill.get("nameSkill") or skill.get("name_skill")),
                        _as_text(skill.get("codeSkill") or skill.get("code_skill")),
                    )
                )
        if not skill_pairs:
            skill_pairs = [
                (
                    _as_text(module.get("nameSkill") or module.get("name_skill")),
                    _as_text(module.get("codeSkill") or module.get("code_skill")),
                )
            ]

        groups = module.get("groups") or module.get("groupes")
        if not isinstance(groups, list) or not groups:
            for skill_name, skill_code in skill_pairs:
                records.append(
                    {
                        **base_record,
                        "name_module": module_name,
                        "type": module_type,
                        "name_skill": skill_name,
                        "code_skill": skill_code,
                        "name_groupe": None,
                        "name_student": None,
                        "surname_student": None,
                        "mail_student": None,
                    }
                )
            continue

        for group in groups:
            if not isinstance(group, dict):
                continue

            group_name = _as_text(group.get("nameGroupe") or group.get("name_groupe"))
            students = group.get("students")

            if not isinstance(students, list) or not students:
                for skill_name, skill_code in skill_pairs:
                    records.append(
                        {
                            **base_record,
                            "name_module": module_name,
                            "type": module_type,
                            "name_skill": skill_name,
                            "code_skill": skill_code,
                            "name_groupe": group_name,
                            "name_student": None,
                            "surname_student": None,
                            "mail_student": None,
                        }
                    )
                continue

            for student in students:
                if not isinstance(student, dict):
                    continue

                for skill_name, skill_code in skill_pairs:
                    records.append(
                        {
                            **base_record,
                            "name_module": module_name,
                            "type": module_type,
                            "name_skill": skill_name,
                            "code_skill": skill_code,
                            "name_groupe": group_name,
                            "name_student": _as_text(
                                student.get("nameStudent")
                                or student.get("name_student")
                            ),
                            "surname_student": _as_text(
                                student.get("surnameStudent")
                                or student.get("surname_student")
                            ),
                            "mail_student": _as_text(
                                student.get("mailStudent")
                                or student.get("mail_student")
                            ),
                        }
                    )

    return records or [base_record]


def _sync_teacher_api_data(
    db: Session,
    school_year: str,
    mail_teacher: Optional[str] = None,
) -> Dict[str, Any]:
    ensure_teacher_table(db)

    payload = _fetch_render_teachers(mail_teacher=mail_teacher)
    records = []

    for item in payload:
        if not isinstance(item, dict):
            continue
        records.extend(
            _extract_teacher_api_records(
                item,
                school_year=school_year,
                fallback_mail_teacher=mail_teacher,
            )
        )

    # Keep one row per exact payload line in this sync to avoid duplicates.
    seen = set()
    deduped_records = []
    dedupe_fields = (
        "firstname_teacher",
        "name_teacher",
        "mail_teacher",
        "name_module",
        "type",
        "name_skill",
        "code_skill",
        "name_groupe",
        "name_student",
        "surname_student",
        "mail_student",
        "school_year",
    )
    for record in records:
        signature = tuple(record.get(field) for field in dedupe_fields)
        if signature in seen:
            continue
        seen.add(signature)
        deduped_records.append(record)

    teacher_mails = {
        rec["mail_teacher"] for rec in deduped_records if rec.get("mail_teacher")
    }
    if teacher_mails:
        for teacher_mail in teacher_mails:
            db.execute(
                text("""
                    DELETE FROM Teacher
                    WHERE school_year = :school_year AND mail_teacher = :mail_teacher
                    """),
                {
                    "school_year": school_year,
                    "mail_teacher": teacher_mail,
                },
            )
        db.commit()
    elif mail_teacher:
        db.execute(
            text("""
                DELETE FROM Teacher
                WHERE school_year = :school_year AND mail_teacher = :mail_teacher
                """),
            {
                "school_year": school_year,
                "mail_teacher": mail_teacher,
            },
        )
        db.commit()

    bulk_insert_teacher_resources(db, deduped_records)

    return {
        "message": "Synchronisation teacher API réussie",
        "records_imported": len(deduped_records),
    }


@router.get("/", response_model=List[Dict[str, Any]])
async def get_data(
    file_path: Optional[str] = Query(
        default=None,
        description="Nom du fichier Excel à parser (ex: SyntheseBUT1.xls)",
    ),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    mode: Optional[str] = Query(
        default="student",
        description="Mode de parsing: 'student', 'ressource' ou 'project'",
    ),
):
    """
    Récupère les données depuis un fichier Excel situé dans le dossier data/.
    """
    if not file_path:
        raise HTTPException(status_code=400, detail="Le paramètre file_path est requis")

    try:
        resolved_path = os.path.join(DATA_DIR, file_path)

        if not os.path.exists(resolved_path):
            raise HTTPException(
                status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
            )

        data = parse_excel_to_objects(
            file_path=resolved_path,
            mode=mode,
            header_row=header_row,
        )
        return data
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du parsing: {str(e)}",
        )


@router.post("/upload")
async def upload_and_parse_excel(
    file: UploadFile = File(..., description="Fichier Excel à parser"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    school_year: str = Query(default="2025-2026", description="Année scolaire"),
    mode: str = Query(
        default="student",
        description="Mode: 'student', 'ressource', 'project'",
    ),
    db: Session = Depends(get_db),
):
    """
    Upload un fichier Excel et retourne les données parsées.
    """
    if not file.filename.endswith((".xls", ".xlsx")):
        raise HTTPException(
            status_code=400,
            detail="Le fichier doit être au format Excel (.xls ou .xlsx)",
        )

    try:
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=os.path.splitext(file.filename)[1]
        ) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        if mode == "student":
            return parse_excel_to_objects(
                file_path=tmp_path,
                mode=mode,
                header_row=header_row,
            )
        elif mode == "ressource":
            count = import_excel_teacher(tmp_path, header_row, school_year, db)
            return {"message": "Import réussi", "teachers_imported": count}
        elif mode == "project":
            count = import_excel_projects(tmp_path, header_row, school_year, db)
            return {"message": "Import réussi", "projects_imported": count}

        raise HTTPException(status_code=400, detail=f"Mode non supporté: {mode}")
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du parsing du fichier: {str(e)}",
        )
    finally:
        if "tmp_path" in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.post("/import")
async def import_data_to_db(
    file_path: str = Query(..., description="Nom du fichier Excel"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    school_year: str = Query(
        default="2025-2026", description="Année scolaire (ex: 2025-2026)"
    ),
    db: Session = Depends(get_db),
):
    """
    Parse un fichier Excel et stocke les notes des étudiants en base de données.
    """
    resolved_path = os.path.join(DATA_DIR, file_path)

    if not os.path.exists(resolved_path):
        raise HTTPException(
            status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
        )

    try:
        count = import_excel_grades(resolved_path, header_row, school_year, db)
        return {"message": "Import réussi", "students_imported": count}
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, detail=f"Erreur lors de l'import: {str(e)}"
        )


@router.post("/grades-ue/import")
async def import_ue_grades_to_db(
    file_path: str = Query(..., description="Nom du fichier Excel"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    school_year: str = Query(
        default="2025-2026", description="Année scolaire (ex: 2025-2026)"
    ),
    db: Session = Depends(get_db),
):
    """
    Parse un fichier Excel et stocke les notes UE en base de données.
    """
    resolved_path = os.path.join(DATA_DIR, file_path)

    if not os.path.exists(resolved_path):
        raise HTTPException(
            status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
        )

    try:
        count = import_excel_ue_grades(resolved_path, header_row, school_year, db)
        return {"message": "Import UE réussi", "students_imported": count}
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, detail=f"Erreur lors de l'import UE: {str(e)}"
        )


@router.get("/students")
async def list_students(
    school_year: Optional[str] = Query(default=None, description="Année scolaire"),
    db: Session = Depends(get_db),
):
    """
    Liste les étudiants ayant des notes en base.
    """
    try:
        ensure_student_grade_table(db)
        students = get_distinct_students(db, school_year)
        return [
            {
                "lastName": s["student_last_name"],
                "firstName": s["student_first_name"],
            }
            for s in students
        ]
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/students/grades")
async def get_student_grades_route(
    last_name: Optional[str] = Query(default=None, description="Nom de l'étudiant"),
    first_name: Optional[str] = Query(default=None, description="Prénom de l'étudiant"),
    school_year: Optional[str] = Query(default=None, description="Année scolaire"),
    db: Session = Depends(get_db),
):
    """
    Récupère les notes structurées (UE > Matière > Évaluation) depuis la base.
    """
    try:
        ensure_student_grade_table(db)
        if last_name and first_name:
            rows = get_grades_by_student(db, last_name, first_name, school_year)
        else:
            rows = get_all_student_grades(db, school_year)
        return build_student_grade_hierarchy(rows)
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/years")
async def get_years(db: Session = Depends(get_db)):
    """
    Récupère les années scolaires disponibles.
    """
    try:
        ensure_student_grade_table(db)
        return get_available_years(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/teachers")
async def get_teachers(db: Session = Depends(get_db)):
    """Récupère la liste des enseignants."""
    try:
        ensure_teacher_table(db)
        return get_all_teacher(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/teacher/import")
async def import_teacher_data_to_db(
    file_path: str = Query(..., description="Nom du fichier Excel"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    school_year: str = Query(
        default="2025-2026", description="Année scolaire (ex: 2025-2026)"
    ),
    db: Session = Depends(get_db),
):
    resolved_path = os.path.join(DATA_DIR, file_path)

    if not os.path.exists(resolved_path):
        raise HTTPException(
            status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
        )

    try:
        count = import_excel_teacher(resolved_path, header_row, school_year, db)
        return {"message": "Import réussi", "teachers_imported": count}
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, detail=f"Erreur lors de l'import enseignants: {str(e)}"
        )


@router.get("/teacher/professors")
async def list_teacher_professors(
    school_year: Optional[str] = Query(default=None, description="Année scolaire"),
    db: Session = Depends(get_db),
):
    try:
        ensure_teacher_table(db)
        return get_teacher_professors(db, school_year)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/teacher/resources")
async def list_teacher_resources(
    mail_professor: Optional[str] = Query(
        default=None, description="Email de l'enseignant"
    ),
    school_year: Optional[str] = Query(default=None, description="Année scolaire"),
    db: Session = Depends(get_db),
):
    try:
        ensure_teacher_table(db)
        return get_teacher_resources(
            db,
            mail_professor=mail_professor,
            school_year=school_year,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/teacher-api/sync")
async def sync_teacher_api_data(
    school_year: str = Query(
        default="2025-2026",
        description="Année scolaire (ex: 2025-2026)",
    ),
    mail_teacher: Optional[str] = Query(
        default=None,
        alias="mailTeacher",
        description="Email enseignant optionnel",
    ),
    db: Session = Depends(get_db),
):
    try:
        return _sync_teacher_api_data(
            db,
            school_year=school_year,
            mail_teacher=mail_teacher,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/teacher-api/resources")
async def list_teacher_api_resources(
    mail_teacher: Optional[str] = Query(
        default=None,
        alias="mailTeacher",
        description="Email enseignant optionnel (ajouté à la fin de l'URL Render)",
    ),
):
    try:
        return _fetch_render_teachers(mail_teacher=mail_teacher)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/project/import")
async def import_project_data_to_db(
    file_path: str = Query(..., description="Nom du fichier Excel"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
    school_year: str = Query(
        default="2025-2026", description="Année scolaire (ex: 2025-2026)"
    ),
    db: Session = Depends(get_db),
):
    resolved_path = os.path.join(DATA_DIR, file_path)

    if not os.path.exists(resolved_path):
        raise HTTPException(
            status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
        )

    try:
        count = import_excel_projects(resolved_path, header_row, school_year, db)
        return {"message": "Import réussi", "projects_imported": count}
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, detail=f"Erreur lors de l'import projets: {str(e)}"
        )


@router.get("/project/resources")
async def list_project_resources(
    last_name: Optional[str] = Query(default=None, description="Nom de l'étudiant"),
    first_name: Optional[str] = Query(default=None, description="Prénom de l'étudiant"),
    school_year: Optional[str] = Query(default=None, description="Année scolaire"),
    db: Session = Depends(get_db),
):
    try:
        ensure_project_table(db)
        if last_name and first_name:
            rows = get_projects_by_student(db, last_name, first_name, school_year)
        else:
            rows = get_all_projects(db, school_year)
        return build_student_project_hierarchy(rows)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/company/sync")
async def sync_company_data(
    education_level_id: Optional[str] = Query(
        default=None,
        alias="educationLevelId",
        description="Filtre educationLevelId optionnel",
    ),
    db: Session = Depends(get_db),
):
    try:
        return _sync_company_data(db, education_level_id=education_level_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/company/resources")
async def list_company_resources(
    education_level_id: Optional[str] = Query(
        default=None,
        alias="educationLevelId",
        description="Filtre educationLevelId optionnel",
    ),
    db: Session = Depends(get_db),
):
    try:
        ensure_company_resource_table(db)
        return get_company_records(
            db,
            education_level_id=education_level_id,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
