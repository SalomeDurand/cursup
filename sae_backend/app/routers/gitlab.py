from auth.gitlab.gitlab_auth import get_gitlab_auth_url, handle_gitlab_callback
from auth.gitlab.login import login as auth_login
from core.database.database import get_db
from fastapi import APIRouter, Depends
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session


class LoginRequest(BaseModel):
    identifier: str
    password: str


router = APIRouter(prefix="/gitlab")


@router.get("/")
def gitlab_redirect():
    return RedirectResponse(url=get_gitlab_auth_url())


@router.get("/callback")
async def gitlab_callback(code: str):
    return await handle_gitlab_callback(code)


@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    return auth_login(body.identifier, body.password, db)
