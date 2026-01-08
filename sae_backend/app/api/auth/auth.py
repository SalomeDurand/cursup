from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from ...core.security import SECRET_KEY, ALGORITHM, verify_password
from ...models.token import Token
from ...models.user import User
from ...models.user_login import UserLogin
from ...core.security import create_access_token


app = FastAPI()

FAKE_USERS_DB = {
    "jean.dupont@test.com": User(
        id=1,
        user_number="p2301778",
        last_name="Dupont",
        first_name="Jean",
        email="jean.dupont@test.com",
        password=(
            "$2b$12$6uQkI6Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X"
            "5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2Y2X5Y2"
        ),  # Hachage de "pass123"
        roles=["user", "admin"],
    )
}


def get_user_by_email(email: str):
    """Simule la récupération d'un utilisateur depuis la base de données."""
    return FAKE_USERS_DB.get(email)


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


def authenticate_user(email: str, password: str):
    user = get_user_by_email(email)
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
        email: str = payload.get(
            "sub"
        )  # "sub" est la convention pour le sujet (ici, l'email)
        if email is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    user = get_user_by_email(email)
    if user is None:
        raise credentials_exception
    return user


@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: UserLogin):
    """Route pour échanger l'email/mot de passe contre un JWT."""
    user = authenticate_user(form_data.user_number, form_data.password)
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
    """Route protégée qui retourne l'utilisateur actuellement connecté."""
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
