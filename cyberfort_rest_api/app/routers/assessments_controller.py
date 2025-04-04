# routers/assessments_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
from datetime import datetime

from ..repositories import assessment_repository, framework_repository, user_repository
from ..dtos import schemas
from ..database.database import get_db

router = APIRouter(prefix="/assessments",tags=["assessments"],responses={404: {"description": "Not found"}},)

@router.post("/", response_model=schemas.AssessmentResponse, status_code=status.HTTP_201_CREATED)
def create_assessment(assessment: schemas.AssessmentCreate, db: Session = Depends(get_db)):
    try:
        # Verify framework exists
        db_framework = framework_repository.get_framework(db, framework_id=assessment.framework_id)
        if not db_framework:
            raise HTTPException(status_code=404, detail="Framework not found")

        # Verify user exists
        db_user = user_repository.get_user(db, user_id=assessment.user_id)
        if not db_user:
            raise HTTPException(status_code=404, detail="User not found")

        return assessment_repository.create_assessment(db=db, assessment=assessment)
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
def get_assessments_for_framework(request: schemas.FrameworkAndUser, skip: int = 0, limit: int = 100,db: Session = Depends(get_db)):
    try:
        assessments = assessment_repository.get_assessments_for_framework_and_user(db, request=request, skip=skip, limit=limit)
        return assessments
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
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    # Update assessment attributes
    for key, value in assessment.model_dump().items():
        setattr(db_assessment, key, value)

    db.commit()
    db.refresh(db_assessment)
    return db_assessment


@router.patch("/{assessment_id}/progress", response_model=schemas.AssessmentResponse)
def update_assessment_progress(assessment_id: uuid.UUID, progress: float, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    db_assessment.progress = progress
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


@router.patch("/{assessment_id}/complete", response_model=schemas.AssessmentResponse)
def complete_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    db_assessment.status = "completed"
    db_assessment.progress = 100.0
    db_assessment.completed_at = datetime.now()
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


@router.delete("/{assessment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    db.delete(db_assessment)
    db.commit()
    return None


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