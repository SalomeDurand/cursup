import os
import tempfile
import traceback
from typing import Any, Dict, List, Optional

from data.fetchData import parse_excel_to_objects
from fastapi import APIRouter, File, HTTPException, Query, UploadFile

router = APIRouter(prefix="/data", tags=["Data"])

DATA_DIR = "/app/app/data/data"


@router.get("/", response_model=List[Dict[str, Any]])
async def get_data(
    file_path: Optional[str] = Query(
        default=None, description="Nom du fichier Excel à parser (ex: SyntheseBUT1.xls)"
    ),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
):
    """
    Récupère les données depuis un fichier Excel situé dans le dossier data/.
    """
    if not file_path:
        raise HTTPException(status_code=400, detail="Le paramètre file_path est requis")

    try:
        resolved_path = os.path.join(DATA_DIR, file_path)

        if not os.path.exists(resolved_path):
            raise HTTPException(
                status_code=404, detail=f"Fichier non trouvé: {resolved_path}"
            )

        data = parse_excel_to_objects(resolved_path, header_row)
        return data
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] {traceback.format_exc()}")
        raise HTTPException(
            status_code=500, detail=f"Erreur lors du parsing du fichier: {str(e)}"
        )


@router.post("/upload", response_model=List[Dict[str, Any]])
async def upload_and_parse_excel(
    file: UploadFile = File(..., description="Fichier Excel à parser"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)"),
):
    """
    Upload un fichier Excel et retourne les données parsées.
    """
    if not file.filename.endswith((".xls", ".xlsx")):
        raise HTTPException(
            status_code=400,
            detail="Le fichier doit être au format Excel (.xls ou .xlsx)",
        )

    try:
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=os.path.splitext(file.filename)[1]
        ) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        data = parse_excel_to_objects(tmp_path, header_row)

        os.unlink(tmp_path)

        return data
    except Exception as e:
        if "tmp_path" in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=500, detail=f"Erreur lors du parsing du fichier: {str(e)}"
        )
