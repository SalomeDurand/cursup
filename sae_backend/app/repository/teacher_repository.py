from sqlalchemy import text
from sqlalchemy.orm import Session


def ensure_teacher_table(db: Session):
    db.execute(
        text(
            """
            CREATE TABLE IF NOT EXISTS Teacher (
                id INT AUTO_INCREMENT PRIMARY KEY,
                firstname_teacher VARCHAR(255),
                name_teacher VARCHAR(255) NOT NULL,
                mail_teacher VARCHAR(255),
                name_module VARCHAR(255),
                type VARCHAR(255),
                name_skill VARCHAR(255),
                code_skill VARCHAR(255),
                name_groupe VARCHAR(50),
                name_student VARCHAR(255),
                surname_student VARCHAR(255),
                mail_student VARCHAR(255),
                school_year VARCHAR(20)
            )
            """
        )
    )
    db.commit()


def bulk_insert_teacher_resources(db: Session, records: list[dict]):
    if not records:
        return

    db.execute(
        text(
            """
            INSERT INTO Teacher
                (firstname_teacher, name_teacher, mail_teacher, name_module,
                 type, name_skill, code_skill, name_groupe,
                 name_student, surname_student, mail_student, school_year)
            VALUES
                (:firstname_teacher, :name_teacher, :mail_teacher, :name_module,
                 :type, :name_skill, :code_skill, :name_groupe,
                 :name_student, :surname_student, :mail_student, :school_year)
            """
        ),
        records,
    )
    db.commit()


def get_all_teacher(db: Session):
    result = db.execute(text("SELECT * FROM Teacher"))
    return [dict(row._mapping) for row in result.fetchall()]


def get_teacher_professors(db: Session, school_year: str | None = None):
    query = (
        "SELECT DISTINCT mail_teacher "
        "FROM Teacher "
        "WHERE mail_teacher IS NOT NULL AND TRIM(mail_teacher) <> ''"
    )
    params = {}

    if school_year:
        query += " AND school_year = :school_year"
        params["school_year"] = school_year

    result = db.execute(text(query), params)
    return [row._mapping["mail_teacher"] for row in result.fetchall()]


def get_teacher_resources(
    db: Session,
    mail_professor: str | None = None,
    school_year: str | None = None,
):
    query = (
        "SELECT mail_teacher, name_module, type, name_skill, code_skill, "
        "name_groupe, name_student, surname_student, mail_student "
        "FROM Teacher WHERE 1=1"
    )
    params = {}

    if mail_professor:
        query += " AND mail_teacher = :mail_professor"
        params["mail_professor"] = mail_professor

    if school_year:
        query += " AND school_year = :school_year"
        params["school_year"] = school_year

    query += (
        " ORDER BY mail_teacher, name_module, name_groupe, "
        "surname_student, name_student"
    )

    rows = db.execute(text(query), params).fetchall()

    by_teacher = {}
    for row in rows:
        r = row._mapping
        teacher_mail = r["mail_teacher"]
        module_key = (
            r["name_module"],
            r["type"],
            r["name_skill"],
            r["code_skill"],
        )

        if teacher_mail not in by_teacher:
            by_teacher[teacher_mail] = {
                "mail_professor": teacher_mail,
                "modules": {},
            }

        modules = by_teacher[teacher_mail]["modules"]
        if module_key not in modules:
            modules[module_key] = {
                "name_module": r["name_module"],
                "type": r["type"],
                "name_skill": r["name_skill"],
                "code_skill": r["code_skill"],
                "groups": {},
            }

        group_key = r["name_groupe"] or ""
        module_groups = modules[module_key]["groups"]
        if group_key not in module_groups:
            module_groups[group_key] = {
                "name_groupe": r["name_groupe"] or "",
                "students": [],
            }

        if r["name_student"] or r["surname_student"] or r["mail_student"]:
            module_groups[group_key]["students"].append(
                {
                    "name_student": r["name_student"],
                    "surname_student": r["surname_student"],
                    "mail_student": r["mail_student"],
                }
            )

    response = []
    for teacher_data in by_teacher.values():
        modules = []
        for module_data in teacher_data["modules"].values():
            groups = list(module_data["groups"].values())
            modules.append({**module_data, "groups": groups})
        response.append(
            {
                "mail_professor": teacher_data["mail_professor"],
                "modules": modules,
            }
        )

    return response
