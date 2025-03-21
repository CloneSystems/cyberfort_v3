# routers/frameworks.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import crud
from ..dtos import schemas
from ..database.database import get_db

router = APIRouter(
    prefix="/frameworks",
    tags=["frameworks"],
    responses={404: {"description": "Not found"}},
)


@router.post("/", response_model=schemas.FrameworkResponse, status_code=status.HTTP_201_CREATED)
def create_framework(framework: schemas.FrameworkCreate, db: Session = Depends(get_db)):
    return crud.create_framework(db=db, framework=framework)


@router.get("/", response_model=List[schemas.FrameworkResponse])
def read_frameworks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    frameworks = crud.get_frameworks(db, skip=skip, limit=limit)
    return frameworks


@router.get("/{framework_id}", response_model=schemas.FrameworkResponse)
def read_framework(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if db_framework is None:
        raise HTTPException(status_code=404, detail="Framework not found")
    return db_framework


@router.put("/{framework_id}", response_model=schemas.FrameworkResponse)
def update_framework(framework_id: uuid.UUID, framework: schemas.FrameworkCreate, db: Session = Depends(get_db)):
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if db_framework is None:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Update framework attributes
    for key, value in framework.model_dump().items():
        setattr(db_framework, key, value)

    db.commit()
    db.refresh(db_framework)
    return db_framework


@router.delete("/{framework_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_framework(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if db_framework is None:
        raise HTTPException(status_code=404, detail="Framework not found")

    db.delete(db_framework)
    db.commit()
    return None