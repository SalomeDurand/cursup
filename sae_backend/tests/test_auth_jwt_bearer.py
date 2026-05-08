from datetime import timedelta

import pytest
from auth.jwt_bearer import get_current_user, get_current_user_with_roles
from auth.jwt_handler import create_access_token
from fastapi import HTTPException


def test_get_current_user_valid_token():
    token = create_access_token("user1", ["user"], expires_delta=timedelta(minutes=5))
    assert get_current_user(token) == "user1"


def test_get_current_user_expired_token():
    token = create_access_token("user1", ["user"], expires_delta=timedelta(seconds=-1))
    with pytest.raises(HTTPException) as exc:
        get_current_user(token)
    assert exc.value.status_code == 403


def test_get_current_user_with_roles_allows_admin_and_role():
    token = create_access_token(
        "user1", ["teacher"], expires_delta=timedelta(minutes=5)
    )
    inner = get_current_user_with_roles(["teacher"])
    assert inner(token) == "user1"


def test_get_current_user_with_roles_rejects_insufficient_permissions():
    token = create_access_token(
        "user1", ["student"], expires_delta=timedelta(minutes=5)
    )
    inner = get_current_user_with_roles(["teacher"])
    with pytest.raises(HTTPException) as exc:
        inner(token)
    assert exc.value.status_code == 403


def test_get_current_user_rejects_invalid_token():
    with pytest.raises(HTTPException) as exc:
        get_current_user("bad.token.value")
    assert exc.value.status_code == 403
