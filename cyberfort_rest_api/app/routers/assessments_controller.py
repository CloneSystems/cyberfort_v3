# routers/assessments_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
from datetime import datetime

from ..dtos.schemas import OnlyIdInStringFormat
from ..repositories import assessment_repository, framework_repository, user_repository, answer_repository, assessment_type_repository, history_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user

#protect all routes here by adding dependencies attribute to router APIRouter
# By using `Depends(get_current_active_user)`, you're ensuring that:
# 1. The JWT token is validated
# 2. The user is authenticated
# 3. The user is active
# 4. The route can only be accessed by authenticated users

router = APIRouter(prefix="/assessments",tags=["assessments"],responses={404: {"description": "Not found"}}, dependencies=[Depends(get_current_active_user)])

@router.post("/", response_model=schemas.AssessmentResponse, status_code=status.HTTP_201_CREATED)
def create_assessment(request: schemas.AssessmentCreateRequest, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Verify framework exists
        db_framework = framework_repository.get_framework(db, framework_id=uuid.UUID(request.framework_id))
        if not db_framework:
            raise HTTPException(status_code=404, detail="Framework not found")

        # Verify user exists
        db_user = user_repository.get_user(db, user_id=uuid.UUID(request.user_id))
        if not db_user:
            raise HTTPException(status_code=404, detail="User not found")

        # Verify assessment type exists
        db_assessment_type = assessment_type_repository.get_assessment_type(db, assessment_type_id=uuid.UUID(request.assessment_type_id))
        if not db_assessment_type:
            raise HTTPException(status_code=404, detail="Assessment type not found")

        request.user_id = uuid.UUID(request.user_id)
        request.framework_id = uuid.UUID(request.framework_id)
        request.assessment_type_id = uuid.UUID(request.assessment_type_id)
        created_assessment = assessment_repository.create_assessment(db=db, assessment=request)

        # Track the creation in history
        history_repository.track_insert(
            db=db,
            table_name="assessments",
            record_id=str(created_assessment.id),
            user_id=current_user.id,
            user_email=current_user.email,
            new_data={
                "framework_id": str(created_assessment.framework_id),
                "user_id": str(created_assessment.user_id),
                "assessment_type_id": str(created_assessment.assessment_type_id),
                "framework_name": db_framework.name if db_framework else None
            }
        )

        #create all null answers for the questions of this assessment with specific assessment type
        answer_repository.create_answers_for_assessment(db=db, framework_id=request.framework_id, assessment_id=created_assessment.id, assessment_type_id=request.assessment_type_id)
        return created_assessment
    except HTTPException:
        # Re-raise HTTP exceptions as they are already properly formatted
        raise
    except Exception as e:
        # Log the exception if you have logging configured
        # logger.error(f"Error creating assessment: {str(e)}")

        # Return a generic error message to the client
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,detail=f"An error occurred while creating the assessment: {str(e)}")


@router.get("/", response_model=List[schemas.AssessmentResponse])
def read_assessments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    assessments = assessment_repository.get_assessments(db, skip=skip, limit=limit)
    return assessments

@router.post("/assessments_for_framework_and_user", response_model=List[schemas.AssessmentResponse])
def get_assessments_for_framework(request: schemas.FrameworkAndUser, skip: int = 0, limit: int = 100,db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        assessments = assessment_repository.get_assessments_for_framework_and_user(db, request=request, current_user=current_user,skip=skip, limit=limit)
        return assessments
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"An error occurred: {str(e)}")

@router.post("/assessments_for_framework_user_and_assessment_type", response_model=List[schemas.AssessmentResponse])
def get_assessments_for_framework_user_and_assessment_type(request: schemas.FrameworkUserAndAssessmentType, skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        assessments = assessment_repository.get_assessments_for_framework_user_and_assessment_type(db, request=request, current_user=current_user, skip=skip, limit=limit)
        return assessments
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"An error occurred: {str(e)}")

@router.post("/fetch_assessment_answers", response_model=List[schemas.AssessmentAnswersResponse])
def fetch_assessment_answers(request: schemas.AssessmentAnswersRequest, db: Session = Depends(get_db)):
    try:
        assessments = answer_repository.fetch_answers_for_assessment(db, assessment_id=uuid.UUID(request.assessment_id))
        return assessments
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"An error occurred: {str(e)}")

@router.post("/delete_assessment_answers", response_model=schemas.AssessmentResponse)
def delete_assessment_answers(request: OnlyIdInStringFormat, db: Session = Depends(get_db)):
    print(f"DEBUG: delete_assessment_answers controller called with request.id={request.id}")
    try:
        db_assessment = answer_repository.delete_answers_for_assessment(db, assessment_id=uuid.UUID(request.id))
        return db_assessment
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"An error occurred: {str(e)}")


@router.get("/{assessment_id}", response_model=schemas.AssessmentResponse)
def read_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return db_assessment


@router.put("/{assessment_id}", response_model=schemas.AssessmentResponse)
def update_assessment(assessment_id: uuid.UUID, assessment: schemas.AssessmentCreate, db: Session = Depends(get_db)):
    try:
        db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
        if db_assessment is None:
            raise HTTPException(status_code=404, detail="Assessment not found")

        # Update assessment attributes
        for key, value in assessment.model_dump().items():
            setattr(db_assessment, key, value)

        db.commit()
        db.refresh(db_assessment)
        return db_assessment
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
                           detail=f"An error occurred while updating the assessment: {str(e)}")




@router.patch("/{assessment_id}/complete", response_model=schemas.AssessmentResponse)
def complete_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    try:
        db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
        if db_assessment is None:
            raise HTTPException(status_code=404, detail="Assessment not found")

        db_assessment.completed_at = datetime.now()
        db.commit()
        db.refresh(db_assessment)
        return db_assessment
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
                           detail=f"An error occurred while completing the assessment: {str(e)}")


@router.get("/{assessment_id}/answers", response_model=List[schemas.AnswerResponse])
def read_assessment_answers(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    answers = assessment_repository.get_assessment_answers(db, assessment_id=assessment_id)
    return answers


@router.get("/{assessment_id}/evidence", response_model=List[schemas.EvidenceResponse])
def read_assessment_evidence(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    evidence = assessment_repository.get_assessment_evidence(db, assessment_id=assessment_id)
    return evidence
