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
    annotation,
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
    seed_val = os.getenv("RUN_SEED", "false")
    print(f"[DEBUG] RUN_SEED='{seed_val}' (len={len(seed_val)})")
    if seed_val.strip().lower() == "true":
        for i in range(10):
            print("Running seed...")
            try:
                print("Testing DB connection...")
                run_seed()
                print("Seed OK")
                break
            except Exception as e:
                print(f"DB not ready, retry {i+1}/10... ({e})")
                time.sleep(2)
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_STR}/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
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


app.include_router(auth.router, tags=["Authentication"])
app.include_router(users.router, prefix=settings.API_STR, tags=["Users"])
app.include_router(data_router, prefix="/api", tags=["Data"])
app.include_router(experiences.router, tags=["Experiences"])
app.include_router(tickets.router, tags=["Tickets"])
app.include_router(gitlab.router, tags=["GitLab"])
app.include_router(data_import.router, tags=["DataImport"])
app.include_router(student_data.router, tags=["StudentData"])
app.include_router(admin.router, tags=["Admin"])
app.include_router(annotation.router, tags=["Annotation"])


@app.get("/")
async def root():
    return {"message": "Welcome to FastAPI Project"}


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.get("/test-db")
def test_db_connection(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "success", "message": "Connexion à MariaDB réussie !"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
