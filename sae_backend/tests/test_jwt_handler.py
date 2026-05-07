from datetime import timedelta

import pytest
from auth.jwt_handler import create_access_token, create_refresh_token, decode_token
from core.config import settings

# --- create_access_token ---


class TestCreateAccessToken:
    def test_returns_string(self):
        token = create_access_token("alice@test.fr", ["admin"])
        assert isinstance(token, str)

    def test_payload_sub(self):
        token = create_access_token("alice@test.fr", ["admin"])
        payload = decode_token(token)
        assert payload["sub"] == "alice@test.fr"

    def test_payload_roles(self):
        token = create_access_token("alice@test.fr", ["admin", "teacher"])
        payload = decode_token(token)
        assert payload["roles"] == ["admin", "teacher"]

    def test_payload_contains_exp_and_iat(self):
        token = create_access_token("alice@test.fr", [])
        payload = decode_token(token)
        assert "exp" in payload
        assert "iat" in payload

    def test_exp_after_iat(self):
        token = create_access_token("alice@test.fr", [])
        payload = decode_token(token)
        assert payload["exp"] > payload["iat"]

    def test_custom_expires_delta(self):
        delta = timedelta(minutes=120)
        token = create_access_token("alice@test.fr", [], expires_delta=delta)
        payload = decode_token(token)
        diff = payload["exp"] - payload["iat"]
        assert abs(diff - 7200) < 5

    def test_default_expiry(self):
        token = create_access_token("alice@test.fr", [])
        payload = decode_token(token)
        diff = payload["exp"] - payload["iat"]
        expected = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        assert abs(diff - expected) < 5

    def test_empty_roles(self):
        token = create_access_token("alice@test.fr", [])
        payload = decode_token(token)
        assert payload["roles"] == []


# --- create_refresh_token ---


class TestCreateRefreshToken:
    def test_returns_string(self):
        token = create_refresh_token("alice@test.fr")
        assert isinstance(token, str)

    def test_payload_sub(self):
        token = create_refresh_token("alice@test.fr")
        payload = decode_token(token)
        assert payload["sub"] == "alice@test.fr"

    def test_payload_token_type(self):
        token = create_refresh_token("alice@test.fr")
        payload = decode_token(token)
        assert payload["token_type"] == "refresh"

    def test_payload_contains_exp_and_iat(self):
        token = create_refresh_token("alice@test.fr")
        payload = decode_token(token)
        assert "exp" in payload
        assert "iat" in payload

    def test_expiry_matches_settings(self):
        token = create_refresh_token("alice@test.fr")
        payload = decode_token(token)
        diff = payload["exp"] - payload["iat"]
        expected = settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400
        assert abs(diff - expected) < 5


# --- decode_token ---


class TestDecodeToken:
    def test_decode_valid_token(self):
        token = create_access_token("alice@test.fr", ["admin"])
        payload = decode_token(token)
        assert payload["sub"] == "alice@test.fr"

    def test_decode_invalid_token_raises(self):
        with pytest.raises(Exception):
            decode_token("token.invalide.ici")

    def test_decode_tampered_token_raises(self):
        token = create_access_token("alice@test.fr", ["admin"])
        tampered = token[:-5] + "XXXXX"
        with pytest.raises(Exception):
            decode_token(tampered)

    def test_decode_expired_token_raises(self):
        token = create_access_token(
            "alice@test.fr", [], expires_delta=timedelta(seconds=-1)
        )
        with pytest.raises(Exception):
            decode_token(token)
