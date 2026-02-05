import secrets
from typing import Optional, Dict, Any
from pydantic import validator


class Settings:
    API_STR: str = "/api"
    PROJECT_NAME: str = "Curs'up"

    SECRET_KEY: str = "8e5a36aaee7d61c3042a466939a34aa2319c88dfd7db1c3e6b661ca79a14d03f"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    ALGORITHM: str = "HS256"

    class Config:
        env_file = ".env"


settings = Settings()
