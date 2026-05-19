import os

from dotenv import load_dotenv

load_dotenv()

api_url = os.getenv("VITE_API_URL", os.getenv("API_URL", "https://localhost:8000"))
frontend_url = os.getenv("FRONTEND_URL", "https://localhost:8080")
GITLAB_CONFIG = {
    "base_url": os.getenv("GITLAB_BASE_URL", "https://forge.univ-lyon1.fr"),
    "client_id": os.getenv("GITLAB_APPLICATION_ID"),
    "client_secret": os.getenv("GITLAB_SECRET"),
    "redirect_uri": f"{api_url}/gitlab/callback",
    "frontend_url": os.getenv("FRONTEND_URL", frontend_url),
}
