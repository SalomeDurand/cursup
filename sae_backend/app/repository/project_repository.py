from sqlalchemy import text
from sqlalchemy.orm import Session


def _column_exists(db: Session, table_name: str, column_name: str) -> bool:
    dialect = db.bind.dialect.name

    if dialect == "sqlite":
        result = db.execute(text(f"PRAGMA table_info({table_name})")).fetchall()
        return any(row[1] == column_name for row in result)
    else:
        result = db.execute(
            text(f"SHOW COLUMNS FROM {table_name} LIKE :column_name"),
            {"column_name": column_name},
        ).fetchone()
        return result is not None


def ensure_project_table(db: Session):
    dialect = getattr(getattr(db, "bind", None), "dialect", None)
    dialect_name = getattr(dialect, "name", None)

    if dialect_name == "sqlite":
        sqlite_sql = """
            CREATE TABLE IF NOT EXISTS Project (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                student_last_name VARCHAR(255) NOT NULL,
                student_first_name VARCHAR(255) NOT NULL,
                description TEXT,
                progression VARCHAR(255),
                note FLOAT,
                tutor VARCHAR(255),
                deliverables TEXT,
                school_year VARCHAR(20)
            )
            """
        db.execute(text(sqlite_sql))
        db.execute(
            text(
                "CREATE INDEX IF NOT EXISTS idx_student_email "
                "ON Project(student_email)"
            )
        )
    else:
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS Project (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_email VARCHAR(255),
                student_last_name VARCHAR(255) NOT NULL,
                student_first_name VARCHAR(255) NOT NULL,
                description TEXT,
                progression VARCHAR(255),
                note FLOAT,
                tutor VARCHAR(255),
                deliverables TEXT,
                school_year VARCHAR(20),
                KEY idx_student_email (student_email),
                FOREIGN KEY (student_email) REFERENCES StudentProfile(email)
            )
            """))

    required_columns = {
        "student_email": "VARCHAR(255)",
        "student_last_name": "VARCHAR(255)",
        "student_first_name": "VARCHAR(255)",
        "description": "TEXT",
        "progression": "VARCHAR(255)",
        "note": "FLOAT",
        "tutor": "VARCHAR(255)",
        "deliverables": "TEXT",
        "school_year": "VARCHAR(20)",
    }

    for column_name, sql_type in required_columns.items():
        if not _column_exists(db, "Project", column_name):
            db.execute(text(f"ALTER TABLE Project ADD COLUMN {column_name} {sql_type}"))

    db.commit()


def bulk_insert_projects(db: Session, records: list[dict]):
    if not records:
        return

    has_project_name = _column_exists(db, "Project", "project_name")
    has_project_description = _column_exists(db, "Project", "project_description")

    prepared_records = []
    for record in records:
        row = dict(record)
        if has_project_name:
            desc = (row.get("description") or "").strip()
            row["project_name"] = desc[:255] if desc else "Projet"
        if has_project_description:
            row["project_description"] = row.get("description")
        prepared_records.append(row)

    insert_columns = [
        "student_email",
        "student_last_name",
        "student_first_name",
        "description",
        "progression",
        "note",
        "tutor",
        "deliverables",
        "school_year",
    ]
    if has_project_name:
        insert_columns.append("project_name")
    if has_project_description:
        insert_columns.append("project_description")

    columns_sql = ", ".join(insert_columns)
    values_sql = ", ".join([f":{col}" for col in insert_columns])

    for record in prepared_records:
        db.execute(
            text(f"""
                INSERT INTO Project ({columns_sql})
                VALUES ({values_sql})
                """),
            record,
        )
    db.commit()


def get_all_projects(db: Session, school_year: str | None = None):
    query = (
        "SELECT student_last_name, student_first_name, description, "
        "progression, note, tutor, deliverables, school_year "
        "FROM Project"
    )
    params = {}

    if school_year:
        query += " WHERE school_year = :school_year"
        params["school_year"] = school_year

    query += " ORDER BY student_last_name, student_first_name"
    result = db.execute(text(query), params)
    return [dict(row._mapping) for row in result.fetchall()]


def get_projects_by_student(
    db: Session,
    last_name: str,
    first_name: str,
    school_year: str | None = None,
):
    query = (
        "SELECT student_last_name, student_first_name, description, "
        "progression, note, tutor, deliverables, school_year "
        "FROM Project "
        "WHERE student_last_name = :last_name "
        "AND student_first_name = :first_name"
    )
    params = {
        "last_name": last_name,
        "first_name": first_name,
    }

    if school_year:
        query += " AND school_year = :school_year"
        params["school_year"] = school_year

    query += " ORDER BY id"
    result = db.execute(text(query), params)
    return [dict(row._mapping) for row in result.fetchall()]


def get_projects_by_email(db: Session, student_email: str, school_year: str = None):
    """Récupère les projets d'un étudiant via son email."""
    query = "SELECT * FROM Project " "WHERE student_email = :email"
    params = {"email": student_email}
    if school_year:
        query += " AND school_year = :school_year"
        params["school_year"] = school_year
    query += " ORDER BY id"
    result = db.execute(text(query), params)
    return result.mappings().fetchall()
