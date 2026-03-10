from core.database.database import get_db
from fastapi import APIRouter, Depends
from repository.annotation_repository import get_all_annotation
from sqlalchemy.orm import Session

router = APIRouter(prefix="/annotation")


@router.get("/get_all_annotation")
def read_annotation(db: Session = Depends(get_db)):
    return get_all_annotation(db)
