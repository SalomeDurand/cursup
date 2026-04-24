import os

from dotenv import load_dotenv

load_dotenv()

GITLAB_CONFIG = {
    "base_url": os.getenv("GITLAB_BASE_URL", "https://forge.univ-lyon1.fr"),
    "client_id": os.getenv("GITLAB_APPLICATION_ID"),
    "client_secret": os.getenv("GITLAB_SECRET"),
    "redirect_uri":  os.getenv("API_URL") + "/gitlab/callback",
    }
