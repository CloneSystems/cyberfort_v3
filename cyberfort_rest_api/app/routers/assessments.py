# routers/assessments.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
from datetime import datetime

from ..repositories import crud
from ..dtos import schemas
from ..database.database import get_db

router = APIRouter(
    prefix="/assessments",
    tags=["assessments"],
    responses={404: {"description": "Not found"}},
)


@router.post("/", response_model=schemas.AssessmentResponse, status_code=status.HTTP_201_CREATED)
def create_assessment(assessment: schemas.AssessmentCreate, db: Session = Depends(get_db)):
    # Verify framework exists
    db_framework = crud.get_framework(db, framework_id=assessment.framework_id)
    if not db_framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Verify user exists
    db_user = crud.get_user(db, user_id=assessment.user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    return crud.create_assessment(db=db, assessment=assessment)


@router.get("/", response_model=List[schemas.AssessmentResponse])
def read_assessments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    assessments = crud.get_assessments(db, skip=skip, limit=limit)
    return assessments


@router.get("/{assessment_id}", response_model=schemas.AssessmentResponse)
def read_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return db_assessment


@router.put("/{assessment_id}", response_model=schemas.AssessmentResponse)
def update_assessment(assessment_id: uuid.UUID, assessment: schemas.AssessmentCreate, db: Session = Depends(get_db)):
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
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
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    db_assessment.progress = progress
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


@router.patch("/{assessment_id}/complete", response_model=schemas.AssessmentResponse)
def complete_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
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
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    db.delete(db_assessment)
    db.commit()
    return None


@router.get("/{assessment_id}/answers", response_model=List[schemas.AnswerResponse])
def read_assessment_answers(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    answers = crud.get_assessment_answers(db, assessment_id=assessment_id)
    return answers


@router.get("/{assessment_id}/evidence", response_model=List[schemas.EvidenceResponse])
def read_assessment_evidence(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if db_assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    evidence = crud.get_assessment_evidence(db, assessment_id=assessment_id)
    return evidence