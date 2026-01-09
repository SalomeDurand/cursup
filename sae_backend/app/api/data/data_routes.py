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
    Si aucun chemin n'est fourni, utilise le fichier par défaut.
    """
    try:
        # Utiliser le chemin par défaut si non fourni
        if file_path is None:
            file_path = 'C:\\Users\\nicolas_\\Desktop\\iut\\sae_anne_3\\sae_backend\\app\\data\\SyntheseBUT1.xls'
        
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
    # Vérifier l'extension du fichier
    if not file.filename.endswith(('.xls', '.xlsx')):
        raise HTTPException(
            status_code=400,
            detail="Le fichier doit être au format Excel (.xls ou .xlsx)"
        )
    
    try:
        # Sauvegarder temporairement le fichier
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
        
        # Parser le fichier
        data = parse_excel_to_objects(tmp_path, header_row)
        
        # Supprimer le fichier temporaire
        os.unlink(tmp_path)
        
        return data
    except Exception as e:
        # S'assurer de supprimer le fichier temporaire en cas d'erreur
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=500,
            detail=f"Erreur lors du parsing du fichier: {str(e)}"
        )
