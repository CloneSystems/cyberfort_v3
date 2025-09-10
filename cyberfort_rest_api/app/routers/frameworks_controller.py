# routers/frameworks_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import framework_repository, question_repository, answer_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

router = APIRouter(prefix="/frameworks",tags=["frameworks"],responses={404: {"description": "Not found"}},)

@router.post("/", response_model=schemas.FrameworkResponse, status_code=status.HTTP_201_CREATED)
def create_framework(framework: schemas.FrameworkCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        return framework_repository.create_framework(db=db, framework=framework, current_user=current_user, force_create=framework.force_create)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/", response_model=List[schemas.FrameworkResponse])
def read_frameworks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    frameworks = framework_repository.get_frameworks(db, current_user=current_user ,skip=skip, limit=limit)
    return frameworks

@router.get("/all-for-cloning", response_model=List[schemas.FrameworkResponse])
def read_all_frameworks_for_cloning(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    frameworks = framework_repository.get_all_frameworks_for_cloning(db, current_user=current_user, skip=skip, limit=limit)
    return frameworks


@router.get("/{framework_id}", response_model=schemas.FrameworkResponse)
def read_framework(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    db_framework = framework_repository.get_framework(db, framework_id=framework_id)
    if db_framework is None:
        raise HTTPException(status_code=404, detail="Framework not found")
    return db_framework


@router.post("/questions", status_code=status.HTTP_201_CREATED)
def add_framework_questions(payload: schemas.FrameworkQuestionsCreate, db: Session = Depends(get_db)):
    # First, create all questions once and collect their IDs
    created_question_ids = []
    for question_data in payload.questions:
        if not question_data or not any(question_data.model_dump().values()) or not payload.questions:
            raise HTTPException(status_code=400, detail="Question data cannot be empty or null")
        created_question = question_repository.create_question(db=db, question=schemas.QuestionCreate(**question_data.model_dump()))
        created_question_ids.append(created_question.id)

    # Then, verify all frameworks exist
    for framework_id in payload.framework_ids:
        if not framework_id or not payload.framework_ids:
            raise HTTPException(status_code=400, detail="Framework ID cannot be empty or null")
        framework = framework_repository.get_framework(db, framework_id=framework_id)
        if not framework:
            raise HTTPException(status_code=404,detail=f"Framework with ID {framework_id} not found")

    # Finally, associate each question with each framework
    for framework_id in payload.framework_ids:
        for question_id in created_question_ids:
            framework_repository.create_framework_question(db=db,framework_id=framework_id,question_id=question_id)

    #for all framework_ids collect all assessment_ids. If found then for all assessment_ids and question id create answers_ids
    for framework_id in payload.framework_ids:
        framework_assessments = framework_repository.get_framework_assessments(db, framework_id=framework_id)
        if framework_assessments:
            for assessment in framework_assessments:
                for question_id in created_question_ids:
                    answer_data = schemas.AnswerCreate(question_id=question_id,assessment_id=assessment.id)
                    answer_repository.create_answer(db=db, answer=answer_data)

    return {"message": "Question(s) successfully added to framework(s)"}

@router.post("/clone", response_model=List[schemas.FrameworkResponse])
def clone_frameworks(payload: schemas.CloneFrameworksRequest, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    cloned_frameworks = framework_repository.clone_frameworks(
        db=db, 
        framework_ids=payload.framework_ids, 
        current_user=current_user, 
        custom_name=payload.custom_name,
        target_organization_id=payload.target_organization_id
    )
    return cloned_frameworks

@router.delete("/{framework_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_framework(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    try:
        # Check if framework exists
        db_framework = framework_repository.get_framework(db, framework_id=framework_id)
        if db_framework is None:
            raise HTTPException(status_code=404, detail="Framework not found")

        # Use the new cascading delete function
        success = framework_repository.delete_framework_with_relations(db, framework_id)
        if not success:
            raise HTTPException(status_code=404, detail="Framework not found")
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
                           detail=f"An error occurred while deleting the framework: {str(e)}")
