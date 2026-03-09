import os
import re
from typing import Any, Dict, List

import pandas as pd

DEFAULT_FILE_PATH = os.path.join("data", "testExel2.xls")

allowed_fields_student = [
    "n° etudiant",
    "nom",
    "prenom",
    "email",
    "bac",
    "groupe",
    "abs",
]

allowed_fields_ressource = [
    "nameProfessor",
    "surnameProfessor",
    "mailProfessor",
    "nameModule",
    "type",
    "nameSkill",
    "codeSkill",
    "nameGroupe",
    "nameStudent",
    "surnameStudent",
    "mailStudent",
]

allowed_fields_project = [
    "description",
    "progression",
    "note",
    "tuteur",
    "livrables",
]

regexStudent = r"^.+-A6B(RS|RT)\d{3}$|^.+-A6BS\d{3}$|^.+-A6BUE\d{2}$|^.+-A6BR\d{4}$"

def check_header(columns: List[str], mode: str) -> List[str]:
    validated_columns = []
    if mode == "student":
        allowed_lower = {s.lower() for s in allowed_fields_student}
        
        for c in columns:
            c_clean = str(c).strip()
            if re.fullmatch(regexStudent, c_clean):
                validated_columns.append(c_clean)
            if c_clean.lower() in allowed_lower:
                validated_columns.append(c_clean)
            
    elif mode == "ressource":
        allowed_lower = {s.lower() for s in allowed_fields_ressource}
    elif mode == "project":
        allowed_lower = {s.lower() for s in allowed_fields_project}
    else:
        raise ValueError(f"Mode non supporté: {mode}")

    print(f"Colonnes validées: {validated_columns}")
    return validated_columns


def parse_excel_to_objects(file_path: str, mode: str, header_row: int = 0) -> List[Dict[str, Any]]:
    df = pd.read_excel(file_path, header=header_row)

    df.columns = [str(c).strip() for c in df.columns]


    valid_columns = check_header(df.columns.tolist(), mode)

    if valid_columns:
        df = df[valid_columns]
    else:
        print("Aucune colonne ne correspond à la regex!")

    df = df.where(pd.notnull(df), None)

    records = df.to_dict(orient="records")
    return records


if __name__ == "__main__":
    data = parse_excel_to_objects(DEFAULT_FILE_PATH)
    print(data)
