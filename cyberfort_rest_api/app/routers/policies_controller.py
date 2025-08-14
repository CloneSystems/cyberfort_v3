# routers/policies_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
import os
import mammoth

from ..repositories import policy_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

router = APIRouter(prefix="/policies", tags=["policies"], responses={404: {"description": "Not found"}})

@router.get("", response_model=List[schemas.PolicyResponse])
def get_all_policies(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        policies = policy_repository.get_policies(db, current_user, skip=skip, limit=limit)
        return policies
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching policies: {str(e)}"
        )

@router.get("/statuses", response_model=List[schemas.PolicyStatusResponse])
def get_all_policy_statuses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        statuses = policy_repository.get_policy_statuses(db, skip=skip, limit=limit)
        return statuses
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching policy statuses: {str(e)}"
        )

@router.get("/frameworks", response_model=List[schemas.PolicyFrameworkResponse])
def get_all_policy_frameworks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        policy_frameworks = policy_repository.get_policy_frameworks(db, skip=skip, limit=limit)
        return policy_frameworks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching policy frameworks: {str(e)}"
        )

@router.get("/objectives", response_model=List[schemas.PolicyObjectiveResponse])
def get_all_policy_objectives(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        policy_objectives = policy_repository.get_policy_objectives(db, skip=skip, limit=limit)
        return policy_objectives
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching policy objectives: {str(e)}"
        )

@router.post("", response_model=schemas.PolicyResponse)
def create_policy(policy: schemas.PolicyCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return policy_repository.create_policy(db=db, policy=policy.model_dump(), current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the policy: {str(e)}"
        )

@router.put("/{policy_id}", response_model=schemas.PolicyResponse)
def update_policy(policy_id: str, policy: schemas.PolicyUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        policy_data = policy.model_dump()
        return policy_repository.update_policy(db=db, policy_id=uuid.UUID(policy_id), policy=policy_data, current_user=current_user)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the policy: {str(e)}"
        )

@router.delete("/{policy_id}")
def delete_policy(policy_id: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        policy = policy_repository.delete_policy(db=db, policy_id=uuid.UUID(policy_id), current_user=current_user)
        if policy is None:
            raise HTTPException(status_code=404, detail="Policy not found")
        return {"message": "Policy deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the policy: {str(e)}"
        )

@router.post("/add_framework", response_model=schemas.PolicyFrameworkResponse)
def add_framework_to_policy(framework: schemas.PolicyFrameworkCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return policy_repository.add_framework_to_policy(
            db=db, 
            policy_id=uuid.UUID(framework.policy_id), 
            framework_id=uuid.UUID(framework.framework_id)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while adding framework to policy: {str(e)}"
        )

@router.post("/remove_framework")
def remove_framework_from_policy(framework: schemas.PolicyFrameworkCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        result = policy_repository.remove_framework_from_policy(
            db=db, 
            policy_id=uuid.UUID(framework.policy_id), 
            framework_id=uuid.UUID(framework.framework_id)
        )
        if result is None:
            raise HTTPException(status_code=404, detail="Policy-Framework relationship not found")
        return {"message": "Framework removed from policy successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while removing framework from policy: {str(e)}"
        )

@router.post("/add_objective", response_model=schemas.PolicyObjectiveResponse)
def add_objective_to_policy(objective: schemas.PolicyObjectiveCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return policy_repository.add_objective_to_policy(
            db=db, 
            policy_id=uuid.UUID(objective.policy_id), 
            objective_id=uuid.UUID(objective.objective_id),
            order=objective.order
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while adding objective to policy: {str(e)}"
        )

@router.post("/update_objective_order", response_model=schemas.PolicyObjectiveResponse)
def update_objective_order(objective: schemas.PolicyObjectiveCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return policy_repository.update_objective_order(
            db=db, 
            policy_id=uuid.UUID(objective.policy_id), 
            objective_id=uuid.UUID(objective.objective_id),
            order=objective.order
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating objective order: {str(e)}"
        )

@router.post("/remove_objective")
def remove_objective_from_policy(objective: schemas.PolicyObjectiveBase, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        result = policy_repository.remove_objective_from_policy(
            db=db, 
            policy_id=uuid.UUID(objective.policy_id), 
            objective_id=uuid.UUID(objective.objective_id)
        )
        if result is None:
            raise HTTPException(status_code=404, detail="Policy-Objective relationship not found")
        return {"message": "Objective removed from policy successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while removing objective from policy: {str(e)}"
        )

@router.get("/files")
def get_policy_files(current_user: schemas.UserBase = Depends(get_current_active_user)):
    """Get list of all .docx files in the policies_files directory"""
    try:
        policies_dir = os.path.join(os.path.dirname(__file__), "..", "policies_files")
        policies_dir = os.path.abspath(policies_dir)
        
        if not os.path.exists(policies_dir):
            return {"files": []}
        
        files = []
        for filename in os.listdir(policies_dir):
            if filename.lower().endswith('.docx'):
                file_path = os.path.join(policies_dir, filename)
                file_stats = os.stat(file_path)
                files.append({
                    "filename": filename,
                    "size": file_stats.st_size,
                    "modified": file_stats.st_mtime
                })
        
        # Sort by filename
        files.sort(key=lambda x: x['filename'])
        return {"files": files}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while listing policy files: {str(e)}"
        )

@router.get("/files/{filename}/preview")
def get_policy_file_preview(filename: str, current_user: schemas.UserBase = Depends(get_current_active_user)):
    """Convert a .docx file to HTML for preview"""
    try:
        policies_dir = os.path.join(os.path.dirname(__file__), "..", "policies_files")
        policies_dir = os.path.abspath(policies_dir)
        file_path = os.path.join(policies_dir, filename)
        
        # Security check - ensure file is within policies_files directory
        if not file_path.startswith(policies_dir):
            raise HTTPException(status_code=400, detail="Invalid file path")
        
        if not os.path.exists(file_path) or not filename.lower().endswith('.docx'):
            raise HTTPException(status_code=404, detail="File not found")
        
        # Convert docx to HTML using mammoth
        with open(file_path, "rb") as docx_file:
            result = mammoth.convert_to_html(docx_file)
            html_content = result.value
            messages = result.messages
        
        return {
            "filename": filename,
            "html_content": html_content,
            "conversion_messages": [str(msg) for msg in messages]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while previewing policy file: {str(e)}"
        )