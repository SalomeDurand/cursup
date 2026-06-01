import re
from datetime import timedelta
from urllib.parse import urlencode

import httpx
from auth.jwt_handler import create_access_token
from config.gitlab_config import GITLAB_CONFIG
from core.config import settings
from fastapi import HTTPException
from fastapi.responses import RedirectResponse


def get_gitlab_auth_url() -> str:
    params = urlencode(
        {
            "client_id": GITLAB_CONFIG["client_id"],
            "redirect_uri": GITLAB_CONFIG["redirect_uri"],
            "response_type": "code",
            "scope": "openid profile read_user",
        }
    )
    return f"{GITLAB_CONFIG['base_url']}/oauth/authorize?{params}"


async def _get_gitlab_access_token(code: str) -> str:
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                f"{GITLAB_CONFIG['base_url']}/oauth/token",
                json={
                    "client_id": GITLAB_CONFIG["client_id"],
                    "client_secret": GITLAB_CONFIG["client_secret"],
                    "code": code,
                    "grant_type": "authorization_code",
                    "redirect_uri": GITLAB_CONFIG["redirect_uri"],
                },
            )
            response.raise_for_status()
            return response.json()["access_token"]
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Failed to get access token from GitLab: {str(e)}",
            )


async def _get_gitlab_user(access_token: str) -> dict:
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{GITLAB_CONFIG['base_url']}/api/v4/user",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Failed to get access token from GitLab: {str(e)}",
            )


def _is_student_email(email: str) -> bool:
    return "@etu." in email


def get_affiliation_from_identities(gitlab_user: dict) -> list[str]:
    roles = set()
    identities = gitlab_user.get("identities", [])

    for identity in identities:
        extern_uid = identity.get("extern_uid", "").lower()
        match = re.search(r"ou=([^,]+)", extern_uid, re.IGNORECASE)
        if match:
            roles.add(match.group(1).strip())

    email = gitlab_user.get("email", "")
    if "@etu." in email:
        roles.add("student")

    return list(roles)


async def handle_gitlab_callback(code: str) -> RedirectResponse:
    access_token_jwt = await _get_gitlab_access_token(code)
    gitlab_user = await _get_gitlab_user(access_token_jwt)
    all_roles = get_affiliation_from_identities(gitlab_user)
    valid_roles = [
        role
        for role in all_roles
        if str(role).strip().lower()
        in [
            "student",
            "admin",
            "teacher",
            "headteacher",
            "director",
            "secretariat",
            "alumni",
        ]
    ]
    if not valid_roles:
        raise HTTPException(status_code=403, detail="Aucun rôle valide trouvé")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=gitlab_user["email"],
        roles=valid_roles,
        expires_delta=access_token_expires,
    )

    if isinstance(valid_roles, list) and len(valid_roles) > 0:
        role_str = (
            str(valid_roles[0])
            .strip()
            .replace("'", "")
            .replace("[", "")
            .replace("]", "")
        )
    else:
        role_str = "student"

    frontend_url = f"{GITLAB_CONFIG['frontend_url']}/{role_str}/?token={access_token}"
    return RedirectResponse(url=frontend_url)
