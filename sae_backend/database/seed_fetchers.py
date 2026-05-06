"""
Fetchers pour récupérer les données depuis les APIs externes réelles.

Ce module abstrait la récupération depuis :
- Nexus Portal (étudiants)
- Renderfo / RessourceO (enseignants)
- APIs internes (grades, internships)

Mode : peut basculer entre APIs réels et données mock.
"""

import json
import os
from typing import Any, Dict, List, Optional
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

NEXUS_STUDENTS_EXPORT_URL = "https://api.nexusportal.tech/external/export/students"
RENDER_TEACHER_EXPORT_URL = (
    "https://ressourceo-backend-latest.onrender.com/api-cursup/teachers"
)

USE_REAL_APIS = os.getenv("SEED_USE_REAL_APIS", "false").lower() == "true"


def _fetch_from_url(url: str, headers: Optional[Dict] = None) -> List[Dict]:
    """Récupère les données depuis une URL HTTP."""
    if headers is None:
        headers = {"Accept": "application/json"}

    request = Request(url, headers=headers, method="GET")

    try:
        print(f"GET {url[:60]}...")
        with urlopen(request, timeout=30) as response:
            payload = response.read().decode("utf-8")
            data = json.loads(payload)
            if isinstance(data, list):
                print(f"{len(data)} items reçus")
                return data
            if isinstance(data, dict):
                if isinstance(data.get("data"), list):
                    print(f"{len(data['data'])} items reçus")
                    return data["data"]
                return [data]
            return []
    except (HTTPError, URLError) as e:
        print(f"Erreur: {e}")
        return []


def fetch_students(mock_data: List[Dict]) -> List[Dict]:
    if not USE_REAL_APIS:
        print(f"[Mode Mock] Utilisation {len(mock_data)} étudiants locaux")
        return mock_data

    print("Récupération des étudiants depuis Nexus...")
    api_key = os.getenv("NEXUS_API_KEY")
    if not api_key:
        print("NEXUS_API_KEY manquante → Fallback sur mode mock")
        return mock_data

    custom_header_name = os.getenv("NEXUS_API_KEY_HEADER", "x-api-key")
    headers = {
        "Accept": "application/json",
        "Authorization": f"Bearer {api_key}",
        custom_header_name: api_key,
    }

    students = _fetch_from_url(NEXUS_STUDENTS_EXPORT_URL, headers)
    if students:
        print(f"Format Nexus exemple: {students[0]}")
        normalized = []
        for s in students:
            first = s.get("firstName", "")
            last = s.get("lastName", "")
            email = f"{first.lower()}.{last.lower()}@etu.univ-lyon1.fr"
            normalized.append(
                {
                    "firstName": first,
                    "lastName": last,
                    "email": email,
                }
            )
        print(f"{len(normalized)} étudiants normalisés depuis Nexus")
        return normalized

    print(f"Fallback sur mode mock ({len(mock_data)} étudiants)")
    return mock_data


def fetch_teachers(mock_data: List[Dict]) -> List[Dict]:
    if not USE_REAL_APIS:
        print(
            f"[Mode Mock] Utilisation {len(mock_data)} ressources d'enseignement locales"
        )
        return mock_data

    print("Récupération des enseignants depuis Renderfo...")
    teachers = _fetch_from_url(RENDER_TEACHER_EXPORT_URL)
    if not teachers:
        print(f"Fallback sur mode mock ({len(mock_data)} ressources)")
        return mock_data

    print(f"Format Renderfo exemple: {teachers[0]}")

    normalized = []
    for t in teachers:
        last = t.get("nameProfessor", "")
        first = t.get("surnameProfessor", "")
        mail = t.get("mailProfessor", "")

        for module in t.get("modules", []):
            module_name = module.get("nameModule", "")
            module_type = module.get("type", "")
            skills = module.get("skills", [])
            groupes = module.get("groupes", [])

            for skill in skills:
                for groupe in groupes:
                    normalized.append(
                        {
                            "name_teacher": last,
                            "firstname_teacher": first,
                            "mail_teacher": mail,
                            "name_module": module_name,
                            "type": module_type,
                            "name_skill": skill.get("nameSkill", ""),
                            "code_skill": skill.get("codeSkill", ""),
                            "name_groupe": groupe.get("nameGroupe", ""),
                            "school_year": "2024-2025",
                            "name_student": None,
                            "surname_student": None,
                            "mail_student": None,
                        }
                    )

    print(f"{len(normalized)} ressources d'enseignement normalisées depuis Renderfo")
    return normalized


def print_api_config():
    """Affiche la configuration des APIs."""
    print("\n" + "=" * 60)
    print("🔧 Configuration des APIs")
    print("=" * 60)
    if USE_REAL_APIS:
        print("Mode API réel (SEED_USE_REAL_APIS=true)")
        print(f"   Nexus: {NEXUS_STUDENTS_EXPORT_URL}")
        print(f"   Renderfo: {RENDER_TEACHER_EXPORT_URL}")
        api_key = os.getenv("NEXUS_API_KEY")
        print(f"   NEXUS_API_KEY: {'Configurée' if api_key else 'Manquante'}")
    else:
        print(".  Mode Mock (SEED_USE_REAL_APIS!=true)")
        print("   Pour activer les APIs réelles :")
        print("   export SEED_USE_REAL_APIS=true")
        print("   export NEXUS_API_KEY=<votre_clé>")
    print("=" * 60 + "\n")
