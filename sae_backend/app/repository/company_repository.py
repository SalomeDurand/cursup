from sqlalchemy import text
from sqlalchemy.orm import Session


def get_all_company(db: Session):
    result = db.execute(text("SELECT * FROM StudentInternship"))
    return result.fetchall()


def create_company(db: Session, name: str, sector: str):
    db.execute(
        text("INSERT INTO StudentInternship (company_name, sector) VALUES (:n, :s)"),
        {"n": name, "s": sector},
    )
    db.commit()


def update_company(db: Session, id: int, name: str, sector: str):
    db.execute(
        text("UPDATE StudentInternship SET company_name=:n, sector=:s WHERE id=:id"),
        {"n": name, "s": sector, "id": id},
    )
    db.commit()


def delete_company(db: Session, id: int):
    db.execute(text("DELETE FROM StudentInternship WHERE id=:id"), {"id": id})
    db.commit()


def ensure_company_resource_table(db: Session):
    dialect = getattr(getattr(db, "bind", None), "dialect", None)
    dialect_name = getattr(dialect, "name", None)

    if dialect_name == "sqlite":
        sqlite_sql = """
            CREATE TABLE IF NOT EXISTS StudentInternship (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                external_student_id VARCHAR(255),
                student_last_name VARCHAR(255),
                student_first_name VARCHAR(255),
                status VARCHAR(255),
                company_name VARCHAR(255),
                tutors TEXT,
                start_date VARCHAR(50),
                end_date VARCHAR(50),
                education_level_id VARCHAR(50),
                raw_payload_json TEXT,
                fetched_at DATETIME NOT NULL
            )
        """
        db.execute(text(sqlite_sql))
        db.execute(
            text(
                "CREATE INDEX IF NOT EXISTS idx_student_email "
                "ON StudentInternship(student_email)"
            )
        )
        db.execute(
            text(
                "CREATE INDEX IF NOT EXISTS idx_education_level "
                "ON StudentInternship(education_level_id)"
            )
        )
    else:
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS StudentInternship (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_email VARCHAR(255),
                external_student_id VARCHAR(255),
                student_last_name VARCHAR(255),
                student_first_name VARCHAR(255),
                status VARCHAR(255),
                company_name VARCHAR(255),
                tutors TEXT,
                start_date VARCHAR(50),
                end_date VARCHAR(50),
                education_level_id VARCHAR(50),
                raw_payload_json LONGTEXT,
                fetched_at DATETIME NOT NULL,
                KEY idx_student_email (student_email),
                KEY idx_education_level (education_level_id),
                FOREIGN KEY (student_email) REFERENCES StudentProfile(email)
            )
            """))
    db.commit()


def replace_company_records(
    db: Session,
    records: list[dict],
    education_level_id: str | None = None,
):
    if education_level_id:
        db.execute(
            text(
                "DELETE FROM StudentInternship "
                "WHERE education_level_id = :education_level_id"
            ),
            {"education_level_id": education_level_id},
        )
    else:
        db.execute(text("DELETE FROM StudentInternship"))

    if not records:
        db.commit()
        return

    db.execute(
        text("""
            INSERT INTO StudentInternship
                (student_email, external_student_id, student_last_name,
                 student_first_name, status, company_name, tutors,
                 start_date, end_date, education_level_id, raw_payload_json,
                 fetched_at)
            VALUES
                (:student_email, :external_student_id, :student_last_name,
                 :student_first_name, :status, :company_name, :tutors,
                 :start_date, :end_date, :education_level_id, :raw_payload_json,
                 :fetched_at)
            """),
        records,
    )
    db.commit()


def get_company_records(db: Session, education_level_id: str | None = None):
    data_query = (
        "SELECT external_student_id, student_last_name, student_first_name, "
        "status, company_name, tutors, start_date, end_date, "
        "education_level_id, raw_payload_json, fetched_at "
        "FROM StudentInternship"
    )
    data_params = {}

    if education_level_id:
        data_query += " WHERE education_level_id = :education_level_id"
        data_params["education_level_id"] = education_level_id

    data_query += " ORDER BY student_last_name, student_first_name, external_student_id"

    result = db.execute(text(data_query), data_params)
    return [dict(row._mapping) for row in result.fetchall()]


def get_internships_by_email(
    db: Session, student_email: str, education_level_id: str = None
):
    """Récupère les stages d'un étudiant via son email."""
    query = "SELECT * FROM StudentInternship " "WHERE student_email = :email"
    params = {"email": student_email}
    if education_level_id:
        query += " AND education_level_id = :education_level_id"
        params["education_level_id"] = education_level_id
    result = db.execute(text(query), params)
    return result.mappings().fetchall()
