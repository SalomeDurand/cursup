import pandas as pd
import re
from typing import Any, Dict, List


DEFAULT_FILE_PATH = 'C:\\Users\\nicolas_\\Desktop\\iut\\sae_anne_3\\sae_backend\\app\\data\\testExel2.xls'

allowed_fields = ["n° etudiant", "nom", "prenom","email", "bac", "groupe", "abs"]
regex = r"^.+-A6B(RS|RT)\d{3}$|^.+-A6BS\d{3}$|^.+-A6BUE\d{2}$|^.+-A6BR\d{4}$"

def check_header(columns: List[str]) -> List[str]:
    validated_columns = []
    allowed_lower = {s.lower() for s in allowed_fields}
    
    for c in columns:
        c_clean = str(c).strip()
        if re.fullmatch(regex, c_clean):
            validated_columns.append(c_clean)
        if c_clean.lower() in allowed_lower:
            validated_columns.append(c_clean)
            
    print (f"Colonnes validées: {validated_columns}")
    return validated_columns

def parse_excel_to_objects(file_path: str, header_row: int = 0) -> List[Dict[str, Any]]:
    df = pd.read_excel(file_path, header=header_row)
    
    df.columns = [str(c).strip() for c in df.columns]

    valid_columns = check_header(df.columns.tolist())
    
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