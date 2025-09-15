# routers/history_controller.py
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from ..database.database import get_db
from ..services.auth_service import get_current_active_user, check_user_role
from ..repositories import history_repository
from ..dtos import schemas

router = APIRouter(prefix="/history", tags=["history"])


@router.get("/")
def get_history(
    table_name: Optional[str] = Query(None, description="Filter by table name"),
    action: Optional[str] = Query(None, description="Filter by action (insert, update, delete)"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get history entries with optional filters"""
    try:
        # Only super_admin and org_admin can view history
        if current_user.role_name not in ["super_admin", "org_admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions to view history"
            )

        history_entries = history_repository.get_history(
            db=db,
            table_name=table_name,
            action=action,
            limit=limit,
            offset=offset
        )

        # Format the response
        result = []
        for entry in history_entries:
            result.append({
                "id": str(entry.id),
                "table_name_changed": entry.table_name_changed,
                "record_id": entry.record_id,
                "initial_user_email": entry.initial_user_email,
                "last_user_email": entry.last_user_email,
                "last_timestamp": entry.last_timestamp.isoformat() if entry.last_timestamp else None,
                "column_name": entry.column_name,
                "old_data": json.loads(entry.old_data) if entry.old_data else None,
                "new_data": json.loads(entry.new_data) if entry.new_data else None,
                "action": entry.action,
                "created_at": entry.created_at.isoformat() if entry.created_at else None
            })

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching history: {str(e)}"
        )


@router.get("/record/{table_name}/{record_id}")
def get_record_history(
    table_name: str,
    record_id: str,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all history for a specific record"""
    try:
        # Only super_admin and org_admin can view history
        if current_user.role_name not in ["super_admin", "org_admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions to view history"
            )

        history_entries = history_repository.get_record_history(
            db=db,
            table_name=table_name,
            record_id=record_id
        )

        # Format the response
        result = []
        for entry in history_entries:
            result.append({
                "id": str(entry.id),
                "table_name_changed": entry.table_name_changed,
                "record_id": entry.record_id,
                "initial_user_email": entry.initial_user_email,
                "last_user_email": entry.last_user_email,
                "last_timestamp": entry.last_timestamp.isoformat() if entry.last_timestamp else None,
                "column_name": entry.column_name,
                "old_data": json.loads(entry.old_data) if entry.old_data else None,
                "new_data": json.loads(entry.new_data) if entry.new_data else None,
                "action": entry.action,
                "created_at": entry.created_at.isoformat() if entry.created_at else None
            })

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching record history: {str(e)}"
        )


@router.get("/tables")
def get_tracked_tables(
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get list of tables being tracked"""
    try:
        # Only super_admin and org_admin can view history
        if current_user.role_name not in ["super_admin", "org_admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions to view history"
            )

        return {
            "tables": [
                {"name": "products", "display_name": "Products"},
                {"name": "policies", "display_name": "Policies"},
                {"name": "risks", "display_name": "Risks"},
                {"name": "objectives", "display_name": "Objectives"}
            ]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred: {str(e)}"
        )