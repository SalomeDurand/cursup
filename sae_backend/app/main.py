from fastapi import FastAPI, Depends
from starlette.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from core.config import settings
from core.database.database import get_db
from api.data.data_routes import router as data_router
from routers import auth, users, experiences, tickets

router = FastAPI(
    title=settings.PROJECT_NAME, openapi_url=f"{settings.API_STR}/openapi.json"
)

router.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://0.0.0.0:8080",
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
