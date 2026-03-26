import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session, declarative_base, sessionmaker

load_dotenv()

DB_USER = os.getenv("MARIADB_USER")
DB_PASSWORD = os.getenv("MARIADB_PASSWORD")
DB_NAME = os.getenv("MARIADB_DATABASE")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = int(os.getenv("MARIADB_PORT", "3306"))

SQLALCHEMY_DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=DB_PORT,
    database=DB_NAME,
)

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """
    Dependency Generator:
    1. Creates a new SQLAlchemy session for each request.
    2. 'yield' provides the session to the FastAPI route.
    3. 'finally' ensures the session is closed after the request is finished,
       even if an error occurs. This prevents connection leaks.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_db_tables(db: Session):
    try:
        result = db.execute(text("SHOW TABLES;"))
        tables = [row[0] for row in result]
        return {"status": "success", "db_name": DB_NAME, "tables_found": tables}
    except Exception as e:
        return {"status": "error", "message": str(e)}
