import pytest
from unittest.mock import patch
from fastapi import HTTPException
from auth.role_checker import RoleChecker
from auth.jwt_handler import create_access_token


def make_token(roles: list) -> str:
    return create_access_token(subject="test@example.com", roles=roles)


def test_role_checker_allows_matching_role():
    checker = RoleChecker(allowed_roles=["admin"])
    token = make_token(["admin"])
    checker(token=token)


def test_role_checker_allows_one_of_multiple_roles():
    checker = RoleChecker(allowed_roles=["admin", "teacher"])
    token = make_token(["teacher"])
    checker(token=token)


def test_role_checker_blocks_wrong_role():
    checker = RoleChecker(allowed_roles=["admin"])
    token = make_token(["student"])
    with pytest.raises(HTTPException) as exc:
        checker(token=token)
    assert exc.value.status_code == 403


def test_role_checker_blocks_empty_roles():
    checker = RoleChecker(allowed_roles=["admin"])
    token = make_token([])
    with pytest.raises(HTTPException) as exc:
        checker(token=token)
    assert exc.value.status_code == 403


def test_role_checker_allows_multiple_user_roles():
    checker = RoleChecker(allowed_roles=["admin"])
    token = make_token(["student", "admin"])
    checker(token=token)


def test_role_checker_invalid_token():
    checker = RoleChecker(allowed_roles=["admin"])
    with pytest.raises(HTTPException):
        checker(token="not.a.valid.token")