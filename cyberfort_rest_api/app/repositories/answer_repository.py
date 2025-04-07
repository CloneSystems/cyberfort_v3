# crud.py
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas

# Answer CRUD operations
def get_answer(db: Session, answer_id: uuid.UUID):
    return db.query(models.Answer).filter(models.Answer.id == answer_id).first()


def get_assessment_answers(db: Session, assessment_id: uuid.UUID):
    return db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).all()


def create_answer(db: Session, answer: schemas.AnswerCreate):
    db_answer = models.Answer(**answer.model_dump())
    db.add(db_answer)
    db.commit()
    db.refresh(db_answer)
    return db_answer


def update_answer(db: Session, answer_id: uuid.UUID, answer: schemas.AnswerCreate):
    db_answer = db.query(models.Answer).filter(models.Answer.id == answer_id).first()
    if db_answer:
        for key, value in answer.model_dump().items():
            setattr(db_answer, key, value)
        db.commit()
        db.refresh(db_answer)
    return db_answer


def create_answers_for_assessment(db: Session, framework_id: uuid.UUID, assessment_id: uuid.UUID):
    framework_questions = db.query(models.FrameworkQuestion).filter(models.FrameworkQuestion.framework_id == framework_id).all()
    for framework_question in framework_questions:
        answer_data = schemas.AnswerCreate(question_id=framework_question.question_id, assessment_id=assessment_id)
        create_answer(db, answer=answer_data)
