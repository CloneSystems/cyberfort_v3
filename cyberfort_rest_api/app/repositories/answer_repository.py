# crud.py
import os
import shutil

from sqlalchemy import func
from sqlalchemy.orm import Session
import uuid

from app.dtos.schemas import UpdateAnswerRequest
from app.repositories import assessment_repository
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
        db_answer.value = answer.answer_value if answer.answer_value != "" else None
        db.commit()
        db.refresh(db_answer)
    return db_answer

def delete_existing_evidences(answer_id: uuid.UUID, db: Session):
    # Delete database records
    db.query(models.Evidence).filter(models.Evidence.answer_id == answer_id).delete()
    db.commit()

    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    evidence_directory = os.path.join(project_root, "uploads", str(answer_id))

    # Check if directory exists before attempting to delete it
    if os.path.exists(evidence_directory):
        shutil.rmtree(evidence_directory)  # This removes the folder and all its contents

    return

def update_evidence(evidence: schemas.EvidenceCreate ,db: Session):
    # Create new evidence
    db_evidence = models.Evidence(**evidence.model_dump())
    db.add(db_evidence)
    db.commit()
    db.refresh(db_evidence)
    return db_evidence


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

    # Convert SQLAlchemy results to a list of dictionaries that we can modify
    result_list = [result._asdict() for result in results]

    # Add evidence files for each answer
    for result_dict in result_list:
        evidence_files = db.query(models.Evidence).filter(models.Evidence.answer_id == result_dict['answer_id']).all()

        # Convert evidence files to serializable dictionaries
        result_dict['files'] = [
            {
                'id': str(file.id),
                'name': file.filename,
                'type': file.file_type,
                'size': file.file_size,
                'path': file.filepath
            }
            for file in evidence_files
        ]

    return result_list


def delete_answers_for_assessment(db, assessment_id):
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if db_assessment:
        db.delete(db_assessment)
        db_answers_for_assessment = db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).all()
        for db_answer in db_answers_for_assessment:
            db.delete(db_answer)
        db.commit()

    return db_assessment