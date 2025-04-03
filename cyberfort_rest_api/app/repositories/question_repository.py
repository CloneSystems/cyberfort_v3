# crud.py
from typing import List

from sqlalchemy import String
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas

# Question CRUD operations
def get_question(db: Session, question_id: uuid.UUID):
    return db.query(models.Question).filter(models.Question.id == question_id).first()


def get_questions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Question).offset(skip).limit(limit).all()


def get_all_questions_for_frameworks(db: Session, framework_ids: schemas.FrameworkIdsRequest):
    return (
        db.query(
            models.Question.id.cast(String).label("key"),
            models.Question.id.cast(String).label("question_id"),
            models.Framework.id.cast(String).label("framework_id"),
            models.Framework.name.label("framework_name"),
            models.Framework.description.label("framework_description"),
            models.Question.text.label("question_text"),
            models.Question.mandatory.label("is_question_mandatory"),
        )
        .join(models.FrameworkQuestion, models.Framework.id == models.FrameworkQuestion.framework_id)
        .join(models.Question, models.FrameworkQuestion.question_id == models.Question.id)
        .filter(models.Framework.id.in_(framework_ids.framework_ids))
        .all()
    )


def create_question(db: Session, question: schemas.QuestionCreate):
    db_question = models.Question(**question.model_dump())
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question