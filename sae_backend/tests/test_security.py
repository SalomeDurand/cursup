from datetime import timedelta

from core.security import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    ALGORITHM,
    SECRET_KEY,
    create_access_token,
    get_password_hash,
    verify_password,
)
from jose import jwt

# --- get_password_hash / verify_password ---


class TestPasswordHashing:
    def test_hash_is_not_plaintext(self):
        hashed = get_password_hash("monmotdepasse")
        assert hashed != "monmotdepasse"

    def test_verify_correct_password(self):
        hashed = get_password_hash("monmotdepasse")
        assert verify_password("monmotdepasse", hashed) is True

    def test_verify_wrong_password(self):
        hashed = get_password_hash("monmotdepasse")
        assert verify_password("mauvaismdp", hashed) is False

    def test_two_hashes_differ(self):
        h1 = get_password_hash("monmotdepasse")
        h2 = get_password_hash("monmotdepasse")
        assert h1 != h2

    def test_empty_password(self):
        hashed = get_password_hash("")
        assert verify_password("", hashed) is True


# --- create_access_token ---


class TestCreateAccessToken:
    def test_returns_string(self):
        token = create_access_token({"sub": "alice@test.fr"})
        assert isinstance(token, str)

    def test_payload_decodable(self):
        token = create_access_token({"sub": "alice@test.fr"})
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        assert payload["sub"] == "alice@test.fr"

    def test_contains_exp(self):
        token = create_access_token({"sub": "alice@test.fr"})
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        assert "exp" in payload

    def test_custom_expires_delta(self):
        delta = timedelta(minutes=60)
        token = create_access_token({"sub": "alice@test.fr"}, expires_delta=delta)
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        assert "exp" in payload

    def test_default_expiry_uses_constant(self):
        from datetime import datetime

        before = datetime.utcnow()
        token = create_access_token({"sub": "alice@test.fr"})
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        exp = datetime.utcfromtimestamp(payload["exp"])
        expected = before + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        diff = abs((exp - expected).total_seconds())
        assert diff < 5

    def test_original_data_not_mutated(self):
        data = {"sub": "alice@test.fr"}
        original = data.copy()
        create_access_token(data)
        assert data == original
