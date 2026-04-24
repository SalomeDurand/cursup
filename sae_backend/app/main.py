import os
import uvicorn
import time
from api.data.data_routes import router as data_router
from core.config import settings
from core.database.database import get_db
from fastapi import Depends, FastAPI
from routers import auth, experiences, tickets, users
from sqlalchemy import text
from sqlalchemy.orm import Session
from starlette.middleware.cors import CORSMiddleware
from database.seed import run_seed
from contextlib import asynccontextmanager

router = FastAPI(
    title=settings.PROJECT_NAME, openapi_url=f"{settings.API_STR}/openapi.json"
)

router.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://localhost:8080",
        "https://127.0.0.1:8080",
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

@asynccontextmanager
async def lifespan(app: FastAPI):
    if os.getenv("RUN_SEED", "false").lower() == "true":
        for i in range(10):
            try:
                run_seed()
                print("Seed OK")
                break
            except Exception as e:
                print(f"DB not ready, retry {i+1}/10...")
                time.sleep(2)
    yield 

router = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_STR}/openapi.json",
    lifespan=lifespan, 
)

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


if __name__ == "__main__":
    uvicorn.run(
        "main:router",
        host="0.0.0.0",
        port=8000,
        ssl_keyfile=os.getenv("SSL_KEYFILE"),
        ssl_certfile=os.getenv("SSL_CERTFILE"),
    )
