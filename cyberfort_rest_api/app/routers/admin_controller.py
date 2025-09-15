# routers/admin_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..database.database import get_db
from ..services.auth_service import get_current_user, check_user_role
from ..repositories import user_repository
from ..dtos import schemas

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/all-users")
def get_all_users(
    current_user=Depends(check_user_role(["super_admin", "org_admin"])),
    db: Session = Depends(get_db)
):
    """Get all users (super_admin sees all, org_admin sees only their org)"""
    try:
        if current_user.role_name == "super_admin":
            # Super admin sees all users
            users = db.query(user_repository.models.User).all()
        else:
            # Org admin sees only users from their organization
            users = db.query(user_repository.models.User).filter(
                user_repository.models.User.organisation_id == current_user.organisation_id
            ).all()

        # Format response with role and organization names
        result = []
        for user in users:
            # Get role name
            role = db.query(user_repository.models.Role).filter(
                user_repository.models.Role.id == user.role_id
            ).first()

            # Get organization name
            org = db.query(user_repository.models.Organisations).filter(
                user_repository.models.Organisations.id == user.organisation_id
            ).first()

            result.append({
                "id": str(user.id),
                "email": user.email,
                "role_name": role.role_name if role else None,
                "organisation_name": org.name if org else None,
                "status": user.status,
                "created_at": user.created_at.isoformat() if user.created_at else None
            })

        return result

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching users: {str(e)}"
        )

@router.get("/pending-users")
def get_pending_users(
    current_user=Depends(check_user_role(["super_admin", "org_admin"])),
    db: Session = Depends(get_db)
):
    """Get all pending users for approval (super_admin sees all, org_admin sees only their org)"""
    try:
        pending_users = user_repository.get_pending_users_for_approval(db, current_user)
        
        # Format response
        result = []
        for user in pending_users:
            result.append({
                "id": str(user.id),
                "email": user.email,
                "role_name": user.role_name,
                "organisation_name": user.organisation_name,
                "status": user.status,
                "created_at": user.created_at.isoformat() if user.created_at else None
            })
        
        return result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching pending users: {str(e)}"
        )

@router.post("/approve-user/{user_id}")
def approve_user(
    user_id: str,
    current_user=Depends(check_user_role(["super_admin", "org_admin"])),
    db: Session = Depends(get_db)
):
    """Approve a user (change status from pending_approval to active)"""
    try:
        # Convert string to UUID
        user_uuid = uuid.UUID(user_id)
        
        # Get the user to be approved
        user_to_approve = user_repository.get_user(db, user_uuid)
        if not user_to_approve:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if current user has permission to approve this user
        current_user_role = db.query(user_repository.models.Role).filter(
            user_repository.models.Role.id == current_user.role_id
        ).first()
        
        if current_user_role.role_name == "org_admin":
            # Org admin can only approve users from same organization
            if user_to_approve.organisation_id != current_user.organisation_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only approve users from your organization"
                )
        
        # Update user status to active
        updated_user = user_repository.update_user_status(db, user_uuid, "active")
        
        return {
            "message": f"User {user_to_approve.email} has been approved",
            "user_id": str(updated_user.id),
            "status": updated_user.status
        }
        
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while approving user: {str(e)}"
        )

@router.post("/reject-user/{user_id}")
def reject_user(
    user_id: str,
    current_user=Depends(check_user_role(["super_admin", "org_admin"])),
    db: Session = Depends(get_db)
):
    """Reject a user (change status from pending_approval to inactive)"""
    try:
        # Convert string to UUID
        user_uuid = uuid.UUID(user_id)

        # Get the user to be rejected
        user_to_reject = user_repository.get_user(db, user_uuid)
        if not user_to_reject:
            raise HTTPException(status_code=404, detail="User not found")

        # Check if current user has permission to reject this user
        current_user_role = db.query(user_repository.models.Role).filter(
            user_repository.models.Role.id == current_user.role_id
        ).first()

        if current_user_role.role_name == "org_admin":
            # Org admin can only reject users from same organization
            if user_to_reject.organisation_id != current_user.organisation_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only reject users from your organization"
                )

        # Update user status to inactive
        updated_user = user_repository.update_user_status(db, user_uuid, "inactive")

        return {
            "message": f"User {user_to_reject.email} has been rejected",
            "user_id": str(updated_user.id),
            "status": updated_user.status
        }

    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while rejecting user: {str(e)}"
        )

@router.put("/update-user-status/{user_id}")
def update_user_status(
    user_id: str,
    status_update: schemas.UserStatusUpdate,
    current_user=Depends(check_user_role(["super_admin", "org_admin"])),
    db: Session = Depends(get_db)
):
    """Update a user's status (pending_approval, active, or inactive)"""
    try:
        # Convert string to UUID
        user_uuid = uuid.UUID(user_id)

        # Get the user to be updated
        user_to_update = user_repository.get_user(db, user_uuid)
        if not user_to_update:
            raise HTTPException(status_code=404, detail="User not found")

        # Check if current user has permission to update this user
        current_user_role = db.query(user_repository.models.Role).filter(
            user_repository.models.Role.id == current_user.role_id
        ).first()

        if current_user_role.role_name == "org_admin":
            # Org admin can only update users from same organization
            if user_to_update.organisation_id != current_user.organisation_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only update users from your organization"
                )

        # Validate status value
        valid_statuses = ["pending_approval", "active", "inactive"]
        if status_update.status not in valid_statuses:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
            )

        # Update user status
        updated_user = user_repository.update_user_status(db, user_uuid, status_update.status)

        return {
            "message": f"User {user_to_update.email} status updated to {status_update.status}",
            "user_id": str(updated_user.id),
            "status": updated_user.status
        }

    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating user status: {str(e)}"
        )