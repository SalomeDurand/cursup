from fastapi import APIRouter, HTTPException, UploadFile, File, Query
from typing import Any, Dict, List, Optional
import tempfile
import os

from app.data.fetchData import parse_excel_to_objects, check_header

router = APIRouter(prefix="/data", tags=["Data"])


@router.get("/", response_model=List[Dict[str, Any]])
async def get_data(
    file_path: Optional[str] = Query(
        default=None,
        description="Chemin vers le fichier Excel à parser"
    ),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)")
):
    """
    Récupère les données depuis un fichier Excel.
    """
    try:
        if not os.path.exists(file_path):
            raise HTTPException(
                status_code=404,
                detail=f"Fichier non trouvé: {file_path}"
            )
        
        data = parse_excel_to_objects(file_path, header_row)
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du parsing du fichier: {str(e)}"
        )


@router.post("/upload", response_model=List[Dict[str, Any]])
async def upload_and_parse_excel(
    file: UploadFile = File(..., description="Fichier Excel à parser"),
    header_row: int = Query(default=0, description="Ligne d'en-tête (0-indexed)")
):
    """
    Upload un fichier Excel et retourne les données parsées.
    """
    if not file.filename.endswith(('.xls', '.xlsx')):
        raise HTTPException(
            status_code=400,
            detail="Le fichier doit être au format Excel (.xls ou .xlsx)"
        )
    
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
        
        data = parse_excel_to_objects(tmp_path, header_row)
        
        os.unlink(tmp_path)
        
        return data
    except Exception as e:
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du parsing du fichier: {str(e)}"
        )
