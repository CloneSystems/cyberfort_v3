# routers/framework_questions.py
from fastapi import APIRouter, Depends, HTTPException, status, Body
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
import uuid

from ..repositories import crud
from .. import models
from ..dtos import schemas
from ..database.database import get_db

router = APIRouter(
    prefix="/framework-questions",
    tags=["framework questions"],
    responses={404: {"description": "Not found"}},
)


class FrameworkQuestionLink(BaseModel):
    question_id: uuid.UUID
    order: int = 0


@router.get("/framework/{framework_id}", response_model=List[schemas.QuestionResponse])
def read_framework_questions(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    # Verify framework exists
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if not db_framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    questions = crud.get_framework_questions(db, framework_id=framework_id)
    return questions


@router.post("/framework/{framework_id}/question/{question_id}", status_code=status.HTTP_201_CREATED)
def add_question_to_framework(
        framework_id: uuid.UUID,
        question_id: uuid.UUID,
        order: int = Body(0),
        db: Session = Depends(get_db)
):
    # Verify framework exists
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if not db_framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Verify question exists
    db_question = crud.get_question(db, question_id=question_id)
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Check if association already exists
    existing = db.query(models.FrameworkQuestion).filter(
        models.FrameworkQuestion.framework_id == framework_id,
        models.FrameworkQuestion.question_id == question_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Question already associated with this framework")

    # Create association
    association = crud.associate_question_with_framework(
        db=db,
        framework_id=framework_id,
        question_id=question_id,
        order=order
    )

    return {"status": "success", "message": "Question added to framework"}


@router.delete("/framework/{framework_id}/question/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_question_from_framework(framework_id: uuid.UUID, question_id: uuid.UUID, db: Session = Depends(get_db)):
    # Verify framework exists
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if not db_framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Verify question exists
    db_question = crud.get_question(db, question_id=question_id)
    if not db_question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Check if association exists
    existing = db.query(models.FrameworkQuestion).filter(
        models.FrameworkQuestion.framework_id == framework_id,
        models.FrameworkQuestion.question_id == question_id
    ).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Question not associated with this framework")

    # Remove association
    crud.remove_question_from_framework(db=db, framework_id=framework_id, question_id=question_id)

    return None


@router.put("/framework/{framework_id}/reorder", status_code=status.HTTP_200_OK)
def reorder_framework_questions(
        framework_id: uuid.UUID,
        question_orders: List[FrameworkQuestionLink] = Body(...),
        db: Session = Depends(get_db)
):
    # Verify framework exists
    db_framework = crud.get_framework(db, framework_id=framework_id)
    if not db_framework:
        raise HTTPException(status_code=404, detail="Framework not found")

    # Update order for each question
    for item in question_orders:
        association = db.query(models.FrameworkQuestion).filter(
            models.FrameworkQuestion.framework_id == framework_id,
            models.FrameworkQuestion.question_id == item.question_id
        ).first()

        if association:
            association.order = item.order

    db.commit()
    return {"status": "success", "message": "Questions reordered successfully"}