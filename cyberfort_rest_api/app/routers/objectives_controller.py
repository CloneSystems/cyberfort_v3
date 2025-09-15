# routers/objectives_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import objectives_repository, history_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

router = APIRouter(prefix="/objectives", tags=["objectives"], responses={404: {"description": "Not found"}})

@router.post("/create_chapter", response_model=schemas.ChapterResponse)
def create_chapter(chapter: schemas.ChapterCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return objectives_repository.create_chapter(db=db, chapter=chapter.model_dump())
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the chapter: {str(e)}"
        )

@router.post("/update_chapter", response_model=schemas.ChapterResponse)
def update_chapter(chapter: schemas.ChapterUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        chapter_data = chapter.model_dump()
        return objectives_repository.update_chapter(db=db, chapter_id=uuid.UUID(chapter.id), chapter=chapter_data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the chapter: {str(e)}"
        )

@router.post("/delete_chapter")
def delete_chapter(request: schemas.OnlyIdInStringFormat, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        chapter = objectives_repository.delete_chapter(db=db, chapter_id=uuid.UUID(request.id))
        if chapter is None:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return {"message": "Chapter deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the chapter: {str(e)}"
        )

@router.get("/get_all_chapters", response_model=List[schemas.ChapterResponse])
def get_all_chapters(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        chapters = objectives_repository.get_chapters(db, skip=skip, limit=limit)
        return chapters
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching chapters: {str(e)}"
        )

@router.post("/create_objective", response_model=schemas.ObjectiveResponse)
def create_objective(objective: schemas.ObjectiveCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Create the objective
        new_objective = objectives_repository.create_objective(db=db, objective=objective.model_dump())

        # Track the creation in history
        history_repository.track_insert(
            db=db,
            table_name="objectives",
            record_id=str(new_objective.id),
            user_id=current_user.id,
            user_email=current_user.email,
            new_data={
                "name": new_objective.name,
                "description": new_objective.description,
                "chapter_id": str(new_objective.chapter_id) if new_objective.chapter_id else None,
                "compliance_status_id": str(new_objective.compliance_status_id) if new_objective.compliance_status_id else None
            }
        )

        return new_objective
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the objective: {str(e)}"
        )

@router.post("/update_objective", response_model=schemas.ObjectiveResponse)
def update_objective(objective: schemas.ObjectiveUpdate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Get the old objective data first
        old_objective = objectives_repository.get_objective(db=db, objective_id=uuid.UUID(objective.id))
        if not old_objective:
            raise HTTPException(status_code=404, detail="Objective not found")

        objective_data = objective.model_dump()

        # Track changes
        changes = {}
        for key, new_value in objective_data.items():
            if key != 'id' and new_value is not None:
                old_value = getattr(old_objective, key, None)
                if old_value != new_value:
                    changes[key] = {
                        "old": str(old_value) if old_value else None,
                        "new": str(new_value) if new_value else None
                    }

        # Update the objective
        updated_objective = objectives_repository.update_objective(db=db, objective_id=uuid.UUID(objective.id), objective=objective_data)

        # Track the update in history if there were changes
        if changes:
            history_repository.track_update(
                db=db,
                table_name="objectives",
                record_id=objective.id,
                user_id=current_user.id,
                user_email=current_user.email,
                changes=changes
            )

        return updated_objective
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while updating the objective: {str(e)}"
        )

@router.post("/delete_objective")
def delete_objective(request: schemas.OnlyIdInStringFormat, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Get the objective data before deletion
        old_objective = objectives_repository.get_objective(db=db, objective_id=uuid.UUID(request.id))
        if not old_objective:
            raise HTTPException(status_code=404, detail="Objective not found")

        # Track the deletion in history
        history_repository.track_delete(
            db=db,
            table_name="objectives",
            record_id=request.id,
            user_id=current_user.id,
            user_email=current_user.email,
            old_data={
                "name": old_objective.name,
                "description": old_objective.description,
                "chapter_id": str(old_objective.chapter_id) if old_objective.chapter_id else None,
                "compliance_status_id": str(old_objective.compliance_status_id) if old_objective.compliance_status_id else None
            }
        )

        # Delete the objective
        objective = objectives_repository.delete_objective(db=db, objective_id=uuid.UUID(request.id))
        if objective is None:
            raise HTTPException(status_code=404, detail="Objective not found")
        return {"message": "Objective deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the objective: {str(e)}"
        )

@router.get("/get_all_objectives", response_model=List[schemas.ObjectiveResponse])
def get_all_objectives(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        objectives = objectives_repository.get_objectives(db, skip=skip, limit=limit, current_user=current_user)
        return objectives
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching objectives: {str(e)}"
        )

@router.get("/get_compliance_statuses", response_model=List[schemas.ComplianceStatusResponse])
def get_compliance_statuses(db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        compliance_statuses = objectives_repository.get_compliance_statuses(db)
        return compliance_statuses
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching compliance statuses: {str(e)}"
        )

@router.get("/objectives_checklist", response_model=List[schemas.ChapterWithObjectives])
def get_objectives_checklist(framework_id: str = None, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        framework_uuid = None
        if framework_id:
            framework_uuid = uuid.UUID(framework_id)
        chapters_with_objectives = objectives_repository.get_chapters_with_objectives(db, framework_uuid, current_user)
        return chapters_with_objectives
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching objectives checklist: {str(e)}"
        )

@router.get("/by_frameworks", response_model=List[schemas.ObjectiveResponse])
def get_objectives_by_frameworks(framework_ids: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Parse comma-separated framework IDs
        framework_uuid_list = []
        if framework_ids:
            for framework_id in framework_ids.split(','):
                framework_uuid_list.append(uuid.UUID(framework_id.strip()))
        
        objectives = objectives_repository.get_objectives_by_framework_ids(db, framework_uuid_list, current_user)
        return objectives
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching objectives by frameworks: {str(e)}"
        )
