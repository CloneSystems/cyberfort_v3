# routers/risks_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import risks_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

router = APIRouter(prefix="/risks", tags=["risks"], responses={404: {"description": "Not found"}})

@router.get("", response_model=List[schemas.RiskResponse])
def get_all_risks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        risks = risks_repository.get_risks(db, current_user, skip=skip, limit=limit)
        return risks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching risks: {str(e)}"
        )

@router.get("/categories", response_model=List[schemas.RiskCategoryResponse])
def get_risk_categories(product_type_id: str = None, skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        product_type_uuid = uuid.UUID(product_type_id) if product_type_id else None
        categories = risks_repository.get_risk_categories(db, product_type_id=product_type_uuid, skip=skip, limit=limit)
        return categories
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching risk categories: {str(e)}"
        )

@router.get("/severities", response_model=List[schemas.RiskSeverityResponse])
def get_risk_severities(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        severities = risks_repository.get_risk_severities(db, skip=skip, limit=limit)
        return severities
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching risk severities: {str(e)}"
        )

@router.get("/statuses", response_model=List[schemas.RiskStatusResponse])
def get_risk_statuses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        statuses = risks_repository.get_risk_statuses(db, skip=skip, limit=limit)
        return statuses
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching risk statuses: {str(e)}"
        )

@router.post("", response_model=schemas.RiskResponse)
def create_risk(risk: schemas.RiskCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return risks_repository.create_risk(db=db, risk=risk.model_dump(), current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the risk: {str(e)}"
        )

@router.put("/{risk_id}", response_model=schemas.RiskResponse)
def update_risk(risk_id: str, risk: schemas.RiskUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        risk_data = risk.model_dump()
        return risks_repository.update_risk(db=db, risk_id=uuid.UUID(risk_id), risk=risk_data, current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the risk: {str(e)}"
        )

@router.delete("/{risk_id}")
def delete_risk(risk_id: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        risk = risks_repository.delete_risk(db=db, risk_id=uuid.UUID(risk_id), current_user=current_user)
        if risk is None:
            raise HTTPException(status_code=404, detail="Risk not found")
        return {"message": "Risk deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the risk: {str(e)}"
        )