"""
Point d'entrée principal pour l'API FastAPI.
Lancer avec: python run.py
ou: uvicorn run:app --reload
"""
import sys
import os

# Ajouter le dossier app au path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'app'))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Any, Dict, List, Optional
from fastapi import Query, UploadFile, File
import tempfile

# Import des fonctions de fetchData
from data.fetchData import parse_excel_to_objects, DEFAULT_FILE_PATH

app = FastAPI(
    title="SAE Backend API",
    description="API pour la gestion des données étudiantes",
    version="1.0.0"
)

# Configuration CORS pour permettre les requêtes du frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Route racine de l'API"""
    return {"message": "Bienvenue sur l'API SAE Backend", "docs": "/docs"}


@app.get("/health")
async def health_check():
    """Vérifie que l'API fonctionne"""
    return {"status": "ok"}


@app.get("/api/data", response_model=List[Dict[str, Any]])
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
            file_path = DEFAULT_FILE_PATH
        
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


@app.post("/api/data/upload", response_model=List[Dict[str, Any]])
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


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("run:app", host="0.0.0.0", port=8000, reload=True)
