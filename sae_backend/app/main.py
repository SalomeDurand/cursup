import os
import time
from contextlib import asynccontextmanager

from api.data.data_routes import router as data_router
from core.config import settings
from core.database.database import get_db
from database.seed import run_seed
from fastapi import Depends, FastAPI
from routers import (
    admin,
    auth,
    data_import,
    experiences,
    gitlab,
    student_data,
    tickets,
    users,
)
from sqlalchemy import text
from sqlalchemy.orm import Session
from starlette.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    if os.getenv("RUN_SEED", "false").lower() == "true":
        for i in range(10):
            try:
                run_seed()
                print("Seed OK")
                break
            except Exception:
                print(f"DB not ready, retry {i+1}/10...")
                time.sleep(2)
    yield


router = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_STR}/openapi.json",
    lifespan=lifespan,
)

router.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://localhost:8080",
        "http://localhost:8080",
        "https://127.0.0.1:8080",
        "http://127.0.0.1:8080",
        "https://cursup.clem0213.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


router.include_router(auth.router, tags=["Authentication"])
router.include_router(users.router, prefix=settings.API_STR, tags=["Users"])
router.include_router(data_router, prefix="/api", tags=["Data"])
router.include_router(experiences.router, tags=["Experiences"])
router.include_router(tickets.router, tags=["Tickets"])
router.include_router(gitlab.router, tags=["GitLab"])
router.include_router(data_import.router, tags=["DataImport"])
router.include_router(student_data.router, tags=["StudentData"])
router.include_router(admin.router, tags=["Admin"])


@router.get("/")
async def root():
    return {"message": "Welcome to FastAPI Project"}


@router.get("/health")
async def health_check():
    return {"status": "ok"}


@router.get("/test-db")
def test_db_connection(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "success", "message": "Connexion à MariaDB réussie !"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
