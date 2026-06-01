from sqlalchemy import text
from sqlalchemy.orm import Session

ENSURE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS StudentGrade (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_email VARCHAR(255),
    student_last_name VARCHAR(255) NOT NULL,
    student_first_name VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL,
    label VARCHAR(255) NOT NULL,
    ue_code VARCHAR(50),
    ue_label VARCHAR(255),
    parent_subject_code VARCHAR(100),
    value DOUBLE,
    school_year VARCHAR(20) DEFAULT '2025-2026',
    UNIQUE KEY unique_grade (student_email, code, school_year),
    KEY idx_student_email (student_email),
    FOREIGN KEY (student_email) REFERENCES StudentProfile(email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
"""


def ensure_student_grade_table(db: Session):
    """Crée la table StudentGrade si elle n'existe pas."""
    dialect = getattr(getattr(db, "bind", None), "dialect", None)
    dialect_name = getattr(dialect, "name", None)

    if dialect_name == "sqlite":
        sqlite_sql = """
            CREATE TABLE IF NOT EXISTS StudentGrade (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email VARCHAR(255),
                student_last_name VARCHAR(255) NOT NULL,
                student_first_name VARCHAR(255) NOT NULL,
                code VARCHAR(100) NOT NULL,
                label VARCHAR(255) NOT NULL,
                ue_code VARCHAR(50),
                ue_label VARCHAR(255),
                parent_subject_code VARCHAR(100),
                value DOUBLE,
                school_year VARCHAR(20) DEFAULT '2025-2026',
                UNIQUE (student_email, code, school_year)
            )
        """
        db.execute(text(sqlite_sql))
        db.execute(
            text(
                "CREATE INDEX IF NOT EXISTS idx_student_email "
                "ON StudentGrade(student_email)"
            )
        )
    else:
        db.execute(text(ENSURE_TABLE_SQL))
    db.commit()


def bulk_insert_grades(db: Session, grades: list):
    """Insert ou met à jour les notes en base."""
    dialect = getattr(getattr(db, "bind", None), "dialect", None)
    dialect_name = getattr(dialect, "name", None)

    if dialect_name == "sqlite":
        for g in grades:
            db.execute(
                text("""
                    INSERT OR REPLACE INTO StudentGrade
                        (student_email, student_last_name, student_first_name, code,
                     label, ue_code, ue_label, parent_subject_code, value, school_year)
                    VALUES
                        (:student_email, :last_name, :first_name, :code, :label,
                         :ue_code, :ue_label, :parent_code, :value, :year)
                """),
                g,
            )
    else:
        for g in grades:
            db.execute(
                text("""
                    INSERT INTO StudentGrade
                        (student_email, student_last_name, student_first_name, code,
                     label, ue_code, ue_label, parent_subject_code, value, school_year)
                    VALUES
                        (:student_email, :last_name, :first_name, :code, :label,
                         :ue_code, :ue_label, :parent_code, :value, :year)
                    ON DUPLICATE KEY UPDATE
                        value = VALUES(value),
                        label = VALUES(label),
                        ue_code = VALUES(ue_code),
                        ue_label = VALUES(ue_label),
                        parent_subject_code = VALUES(parent_subject_code)
                """),
                g,
            )
    db.commit()


def get_grades_by_student(
    db: Session,
    last_name: str,
    first_name: str,
    school_year: str = None,
):
    query = (
        "SELECT * FROM StudentGrade "
        "WHERE student_last_name = :last_name AND student_first_name = :first_name"
    )
    params = {"last_name": last_name, "first_name": first_name}
    if school_year:
        query += " AND school_year = :year"
        params["year"] = school_year
    result = db.execute(text(query), params)
    return result.mappings().fetchall()


def get_all_student_grades(db: Session, school_year: str = None):
    query = "SELECT * FROM StudentGrade"
    params = {}
    if school_year:
        query += " WHERE school_year = :year"
        params["year"] = school_year
    result = db.execute(text(query), params)
    return result.mappings().fetchall()


def get_distinct_students(db: Session, school_year: str = None):
    query = "SELECT DISTINCT student_last_name, student_first_name FROM StudentGrade"
    params = {}
    if school_year:
        query += " WHERE school_year = :year"
        params["year"] = school_year
    query += " ORDER BY student_last_name, student_first_name"
    result = db.execute(text(query), params)
    return result.mappings().fetchall()


def get_available_years(db: Session):
    result = db.execute(
        text("SELECT DISTINCT school_year FROM StudentGrade ORDER BY school_year DESC")
    )
    return [row[0] for row in result.fetchall()]


def get_grades_by_email(db: Session, student_email: str, school_year: str = None):
    """Récupère les notes d'un étudiant via son email."""
    query = "SELECT * FROM StudentGrade WHERE student_email = :email"
    params = {"email": student_email}
    if school_year:
        query += " AND school_year = :year"
        params["year"] = school_year
    result = db.execute(text(query), params)
    return result.mappings().fetchall()
