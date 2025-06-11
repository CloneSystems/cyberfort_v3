from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import uuid

from ..repositories import home_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

# Create router with prefix and tags
router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"],
    responses={404: {"description": "Not found"}},
)

# Endpoint for dashboard metrics
@router.get("/metrics", response_model=Dict[str, int])
def get_dashboard_metrics(
    db: Session = Depends(get_db),
    current_user: schemas.UserBase = Depends(get_current_active_user)
):
    """
    Get dashboard metrics including total assessments, completed assessments, and compliance frameworks.
    """
    try:
        metrics = home_repository.get_dashboard_metrics(db, current_user)
        return metrics
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching dashboard metrics: {str(e)}"
        )

# Endpoint for pie chart data
@router.get("/pie-chart-data", response_model=Dict[str, int])
def get_pie_chart_data(
    db: Session = Depends(get_db),
    current_user: schemas.UserBase = Depends(get_current_active_user)
):
    """
    Get pie chart data showing the count of in-progress and completed assessments.
    """
    try:
        pie_chart_data = home_repository.get_pie_chart_data(db, current_user)
        return pie_chart_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching pie chart data: {str(e)}"
        )

# Endpoint for frameworks
@router.get("/frameworks", response_model=List[Dict[str, Any]])
def get_frameworks(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.UserBase = Depends(get_current_active_user)
):
    """
    Get frameworks for the dashboard.
    """
    try:
        frameworks = home_repository.get_dashboard_frameworks(db, current_user, skip, limit)
        return frameworks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching frameworks: {str(e)}"
        )

# Endpoint for assessments
@router.get("/assessments", response_model=List[Dict[str, Any]])
def get_assessments(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: schemas.UserBase = Depends(get_current_active_user)
):
    """
    Get assessments for the dashboard.
    """
    try:
        assessments = home_repository.get_dashboard_assessments(db, current_user, skip, limit)
        return assessments
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching assessments: {str(e)}"
        )