import os

from api.data.data_routes import router as data_router
from core.config import settings
from core.database.database import get_db, test_db_tables
from core.security import (
    ALGORITHM,
    SECRET_KEY,
    create_access_token,
    verify_password,
)
from pydantic import BaseModel

from fastapi import Depends, FastAPI, HTTPException, Path, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from models.professional_experience import ProfessionalExperience
from models.tickets import Ticket
from models.token import Token
from models.user import User
from models.user_login import UserLogin
from repository.annotation_repository import get_all_annotation
from repository.professional_experience_repository import (
    add_experience,
    delete_experience_by_id,
    get_experiences,
)
from repository.tickets_repository import (
    add_ticket,
    delete_ticket_by_id,
    get_ticket_by_id,
)
from repository.user_repository import get_all_users
from routers import auth, users
from sqlalchemy import text
from sqlalchemy.orm import Session
from starlette.middleware.cors import CORSMiddleware

app = FastAPI(
    title=settings.PROJECT_NAME, openapi_url=f"{settings.API_STR}/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://localhost:8080"],  # frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(data_router, prefix="/api")


@app.get("/health")
async def health_check():
    return {"status": "ok"}


FAKE_USERS_DB = {
    "jean.dupont@test.com": User(
        id=1,
        user_number="p2301778",
        last_name="Dupont",
        first_name="Jean",
        email="jean.dupont@test.com",
        password=(
            "$2b$12$6uQkI6Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X"
            "5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2"
        ),  # Hachage de "pass123"
        roles=["user", "admin"],
    )
}


def get_user_by_number(user_number: str):
    """Simule la récupération d'un utilisateur depuis la base de données."""
    return FAKE_USERS_DB.get(user_number)


app.include_router(auth.router)
app.include_router(users.router, prefix=settings.API_STR)


@app.get("/")
async def root():
    return {"message": "Welcome to FastAPI JWT Auth Example"}


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


def authenticate_user(user_number: str, password: str):
    user = get_user_by_number(user_number)
    if user and verify_password(password, user.password):
        return user
    return None


def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Impossible de valider les identifiants",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_str: str = payload.get("sub")
        if user_id_str is None:
            raise credentials_exception

        user_id = int(user_id_str)

    except JWTError:
        raise credentials_exception
    except ValueError:
        raise credentials_exception

    user = get_user_by_number(user_id)
    if user is None:
        raise credentials_exception
    return user


def get_user_by_user_number(number: str):
    for user in FAKE_USERS_DB.values():
        if user.user_number == number:
            return user
    return None


@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: UserLogin):
    user = authenticate_user("p2301778", form_data.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants incorrects",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email, "roles": user.roles})
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/users/me")
async def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "first_name": current_user.first_name,
        "roles": current_user.roles,
        "message": "Ceci est une route protégée par JWT!",
    }


def check_admin_role(current_user: User = Depends(get_current_user)):
    if "admin" not in current_user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès refusé. Nécessite le rôle 'admin'.",
        )
    return current_user


@app.get("/admin/status")
async def get_admin_status(user: User = Depends(check_admin_role)):
    return {
        "status": "OK",
        "user_email": user.email,
        "message": "Accès administrateur accordé.",
    }


@app.get("/test-db")
def test_db_connection(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "success", "message": "Connexion à MariaDB réussie !"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.get("/check-my-tables")
def check_tables(db: Session = Depends(get_db)):
    return test_db_tables(db)


@app.get("/get_all_users")
def read_users(db: Session = Depends(get_db)):
    return get_all_users(db)


@app.get("/get_all_annotation")
def read_annotation(db: Session = Depends(get_db)):
    return get_all_annotation(db)


@app.get("/get_experiences")
def read_experiences(db: Session = Depends(get_db)):
    return get_experiences(db)


@app.post("/add_experience")
def post_experiences(data: ProfessionalExperience, db: Session = Depends(get_db)):
    return add_experience(data, db)


@app.delete("/experiences/{exp_id}")
def delete_experience_route(
    exp_id: int = Path(..., description="ID de l'expérience à supprimer"),
    db: Session = Depends(get_db),
):
    return delete_experience_by_id(exp_id, db)


# @app.get("/tickets", response_model=List[Ticket])
# def read_tickets(db: Session = Depends(get_db)):
# return get_all_tickets(db)
#   return None


@app.get("/tickets/{ticket_id}", response_model=Ticket)
def read_ticket(
    ticket_id: int = Path(..., description="ID du ticket"),
    db: Session = Depends(get_db),
):
    return get_ticket_by_id(ticket_id, db)


@app.post("/tickets", response_model=dict)
def create_ticket(ticket: Ticket, db: Session = Depends(get_db)):
    return add_ticket(ticket, db)


@app.delete("/tickets/{ticket_id}", response_model=dict)
def delete_ticket(
    ticket_id: int = Path(..., description="ID du ticket à supprimer"),
    db: Session = Depends(get_db),
):
    return delete_ticket_by_id(ticket_id, db)

from auth.gitlab.gitlab_auth import get_gitlab_auth_url, handle_gitlab_callback
from auth.gitlab.login import login as auth_login

from fastapi.responses import RedirectResponse

class LoginRequest(BaseModel):
    identifier: str
    password: str

# pour les étudiants, faut récupérer le mail et https://claude.ai/chat/ba16a915-3360-4f5a-b85f-84ef1a9d2a61
@app.get("/gitlab")
def gitlab_redirect():
    return RedirectResponse(url=get_gitlab_auth_url())

@app.get("/gitlab/callback")
async def gitlab_callback(code: str, db: Session = Depends(get_db)):
    return await handle_gitlab_callback(code, db)
@app.get("/auth/gitlab/callback")
async def gitlab_callback(code: str):
    return await handle_gitlab_callback(code)
@app.post("/gitlab/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    return auth_login(body.identifier, body.password, db)