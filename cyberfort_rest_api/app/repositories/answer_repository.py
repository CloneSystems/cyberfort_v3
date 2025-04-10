# crud.py
from sqlalchemy import func
from sqlalchemy.orm import Session
import uuid

from app.dtos.schemas import UpdateAnswerRequest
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


def update_answer(answer: UpdateAnswerRequest, db: Session):
    db_answer = db.query(models.Answer).filter(models.Answer.id == uuid.UUID(answer.answer_id)).first()
    if db_answer:
        db_answer.value = answer.answer_value
        db.commit()
        db.refresh(db_answer)
    return db_answer

def update_assessment_answers(db: Session, answers: list[UpdateAnswerRequest]):
    for answer in answers:
        update_answer(answer, db)

def create_answers_for_assessment(db: Session, framework_id: uuid.UUID, assessment_id: uuid.UUID):
    framework_questions = db.query(models.FrameworkQuestion).filter(models.FrameworkQuestion.framework_id == framework_id).all()
    for framework_question in framework_questions:
        answer_data = schemas.AnswerCreate(question_id=framework_question.question_id, assessment_id=assessment_id)
        create_answer(db, answer=answer_data)


def fetch_answers_for_assessment(db: Session, assessment_id: uuid.UUID):
    results = (
        db.query(
            models.Answer.id.label('answer_id'),
            models.Answer.assessment_id,
            models.Answer.question_id,
            models.Answer.value.label('answer_value'),
            models.Question.text.label('question_text'),
            models.Question.description.label('question_description'),
            models.Question.mandatory.label('is_question_mandatory'),
            func.string_agg(models.Framework.name, ', ').label('framework_names')
        )
        .join(models.Question, models.Answer.question_id == models.Question.id)
        .join(models.FrameworkQuestion, models.Question.id == models.FrameworkQuestion.question_id)
        .join(models.Framework, models.FrameworkQuestion.framework_id == models.Framework.id)
        .filter(models.Answer.assessment_id == assessment_id)
        .group_by(
            models.Answer.id,
            models.Answer.assessment_id,
            models.Answer.question_id,
            models.Answer.value,
            models.Question.text,
            models.Question.description,
            models.Question.mandatory
        )
        .all()
    )

    return results
