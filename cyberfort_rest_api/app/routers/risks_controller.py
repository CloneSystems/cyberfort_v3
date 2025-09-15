# routers/risks_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import risks_repository, history_repository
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
        # Create the risk
        new_risk = risks_repository.create_risk(db=db, risk=risk.model_dump(), current_user=current_user)

        # Track the creation in history
        history_repository.track_insert(
            db=db,
            table_name="risks",
            record_id=str(new_risk.id),
            user_id=current_user.id,
            user_email=current_user.email,
            new_data={
                "risk_category_name": new_risk.risk_category_name,
                "risk_category_description": new_risk.risk_category_description,
                "product_type_id": str(new_risk.product_type_id) if new_risk.product_type_id else None,
                "likelihood": str(new_risk.likelihood) if new_risk.likelihood else None,
                "residual_risk": str(new_risk.residual_risk) if new_risk.residual_risk else None,
                "risk_severity_id": str(new_risk.risk_severity_id) if new_risk.risk_severity_id else None,
                "risk_status_id": str(new_risk.risk_status_id) if new_risk.risk_status_id else None
            }
        )

        return new_risk
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the risk: {str(e)}"
        )

@router.put("/{risk_id}", response_model=schemas.RiskResponse)
def update_risk(risk_id: str, risk: schemas.RiskUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Get the old risk data first
        old_risk = risks_repository.get_risk(db=db, risk_id=uuid.UUID(risk_id), current_user=current_user)
        if not old_risk:
            raise HTTPException(status_code=404, detail="Risk not found")

        risk_data = risk.model_dump()

        # Track changes
        changes = {}
        for key, new_value in risk_data.items():
            if new_value is not None:
                old_value = getattr(old_risk, key, None)
                if old_value != new_value:
                    changes[key] = {
                        "old": str(old_value) if old_value else None,
                        "new": str(new_value) if new_value else None
                    }

        # Update the risk
        updated_risk = risks_repository.update_risk(db=db, risk_id=uuid.UUID(risk_id), risk=risk_data, current_user=current_user)

        # Track the update in history if there were changes
        if changes:
            history_repository.track_update(
                db=db,
                table_name="risks",
                record_id=risk_id,
                user_id=current_user.id,
                user_email=current_user.email,
                changes=changes
            )

        return updated_risk
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the risk: {str(e)}"
        )

@router.delete("/{risk_id}")
def delete_risk(risk_id: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Get the risk data before deletion
        old_risk = risks_repository.get_risk(db=db, risk_id=uuid.UUID(risk_id), current_user=current_user)
        if not old_risk:
            raise HTTPException(status_code=404, detail="Risk not found")

        # Track the deletion in history
        history_repository.track_delete(
            db=db,
            table_name="risks",
            record_id=risk_id,
            user_id=current_user.id,
            user_email=current_user.email,
            old_data={
                "risk_category_name": old_risk.risk_category_name,
                "risk_category_description": old_risk.risk_category_description,
                "product_type_id": str(old_risk.product_type_id) if old_risk.product_type_id else None,
                "likelihood": str(old_risk.likelihood) if old_risk.likelihood else None,
                "residual_risk": str(old_risk.residual_risk) if old_risk.residual_risk else None,
                "risk_severity_id": str(old_risk.risk_severity_id) if old_risk.risk_severity_id else None,
                "risk_status_id": str(old_risk.risk_status_id) if old_risk.risk_status_id else None
            }
        )

        # Delete the risk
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