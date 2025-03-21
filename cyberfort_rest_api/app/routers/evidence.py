# routers/evidence.py
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import os
import shutil
from pathlib import Path

from ..repositories import crud
from ..dtos import schemas
from .. import models
from ..database.database import get_db

# Configure upload directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

router = APIRouter(
    prefix="/evidence",
    tags=["evidence"],
    responses={404: {"description": "Not found"}},
)


@router.post("/upload", response_model=schemas.EvidenceResponse)
async def upload_evidence(
        file: UploadFile = File(...),
        assessment_id: str = Form(...),
        question_id: str = Form(...),
        answer_id: Optional[str] = Form(None),
        db: Session = Depends(get_db)
):
    # Convert string IDs to UUID
    assessment_uuid = uuid.UUID(assessment_id)
    question_uuid = uuid.UUID(question_id)
    answer_uuid = uuid.UUID(answer_id) if answer_id else None

    # Verify assessment exists
    db_assessment = crud.get_assessment(db, assessment_id=assessment_uuid)
    if not db_assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    # Verify question exists
    db_question = crud.get_question(db, question_id=question_uuid)
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Verify answer exists if provided
    if answer_uuid:
        db_answer = crud.get_answer(db, answer_id=answer_uuid)
        if not db_answer:
            raise HTTPException(status_code=404, detail="Answer not found")

    # Create upload directory if it doesn't exist
    assessment_dir = UPLOAD_DIR / f"assessment_{assessment_id}"
    assessment_dir.mkdir(exist_ok=True)

    # Save the file
    file_path = assessment_dir / file.filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Create evidence record
    evidence_data = schemas.EvidenceCreate(
        filename=file.filename,
        filepath=str(file_path),
        file_type=file.content_type,
        file_size=os.path.getsize(file_path),
        assessment_id=assessment_uuid,
        question_id=question_uuid,
        answer_id=answer_uuid
    )

    evidence = crud.create_evidence(db=db, evidence=evidence_data)
    return evidence


@router.get("/{evidence_id}", response_model=schemas.EvidenceResponse)
def read_evidence(evidence_id: uuid.UUID, db: Session = Depends(get_db)):
    evidence = db.query(models.Evidence).filter(models.Evidence.id == evidence_id).first()
    if evidence is None:
        raise HTTPException(status_code=404, detail="Evidence not found")
    return evidence


@router.delete("/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_evidence(evidence_id: uuid.UUID, db: Session = Depends(get_db)):
    evidence = db.query(models.Evidence).filter(models.Evidence.id == evidence_id).first()
    if evidence is None:
        raise HTTPException(status_code=404, detail="Evidence not found")

    # Delete the file from disk
    try:
        os.remove(str(evidence.filepath))
    except OSError:
        # File might already be deleted or not exist, continue anyway
        pass

    # Remove from database
    db.delete(evidence)
    db.commit()
    return None


@router.get("/assessment/{assessment_id}", response_model=List[schemas.EvidenceResponse])
def read_evidence_by_assessment(assessment_id: uuid.UUID, db: Session = Depends(get_db)):
    # Verify assessment exists
    db_assessment = crud.get_assessment(db, assessment_id=assessment_id)
    if not db_assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    evidence = crud.get_assessment_evidence(db, assessment_id=assessment_id)
    return evidence


@router.get("/question/{question_id}", response_model=List[schemas.EvidenceResponse])
def read_evidence_by_question(question_id: uuid.UUID, db: Session = Depends(get_db)):
    # Verify question exists
    db_question = crud.get_question(db, question_id=question_id)
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")

    evidence = db.query(models.Evidence).filter(models.Evidence.question_id == question_id).all()
    return evidence