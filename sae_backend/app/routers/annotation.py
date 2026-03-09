from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.database.database import get_db
from repository.annotation_repository import get_all_annotation

router = APIRouter(prefix="/annotation", tags=["annotation"])
@router.get("/get_all_annotation")
def read_annotation(db: Session = Depends(get_db)):
    return get_all_annotation(db)
