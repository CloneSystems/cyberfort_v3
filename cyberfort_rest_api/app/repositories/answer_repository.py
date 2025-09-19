# crud.py
import os
import shutil
import zipfile
from io import BytesIO
from typing import List

from sqlalchemy import func, distinct
from sqlalchemy.orm import Session
import uuid

from app.dtos.schemas import UpdateAnswerRequest
from app.repositories import assessment_repository
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas
from app.database.database import db_operation

# Answer CRUD operations
def get_answer(db: Session, answer_id: uuid.UUID):
    return db.query(models.Answer).filter(models.Answer.id == answer_id).first()


def get_assessment_answers(db: Session, assessment_id: uuid.UUID):
    return db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).all()


@db_operation
def create_answer(db: Session, answer: schemas.AnswerCreate):
    db_answer = models.Answer(**answer.model_dump())
    db.add(db_answer)
    db.commit()
    db.refresh(db_answer)
    return db_answer


@db_operation
def update_answer(answer: UpdateAnswerRequest, db: Session):
    db_answer = db.query(models.Answer).filter(models.Answer.id == uuid.UUID(answer.answer_id)).first()
    if db_answer:
        db_answer.value = answer.answer_value if answer.answer_value != "" else None
        if hasattr(answer, 'notes') and answer.notes is not None:
            db_answer.notes = answer.notes if answer.notes != "" else None
        if hasattr(answer, 'policy_id'):
            if answer.policy_id is None or answer.policy_id == "":
                db_answer.policy_id = None
            else:
                db_answer.policy_id = uuid.UUID(answer.policy_id)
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


def get_answer_id_for_evidences(db: Session, evidence_ids: List[str]) -> str:
    """
    Get the common answer_id for a list of evidence IDs.
    Returns None if evidences belong to different answers or don't exist.
    """
    result = db.query(distinct(models.Evidence.answer_id)) \
        .filter(models.Evidence.id.in_(evidence_ids)) \
        .all()

    # Check if there's exactly one answer_id (all evidence belongs to same answer)
    if len(result) == 1:
        return str(result[0][0])
    return None


def create_zip_file(db: Session, evidence_ids: List[str]) -> BytesIO:
    """
    Creates a zip file containing all evidence files for the given evidence IDs.
    Assumes all evidence IDs belong to the same answer.
    """
    # Get the common answer_id for all evidence
    answer_id = get_answer_id_for_evidences(db, evidence_ids)
    if not answer_id:
        raise ValueError("The selected files don't belong to the same answer or don't exist")

    # Create in-memory zip buffer
    zip_buffer = BytesIO()

    # Path to the uploads folder for this answer
    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    answer_directory = os.path.join(project_root, "uploads", answer_id)

    # Check if directory exists
    if not os.path.exists(answer_directory):
        raise ValueError(f"Upload directory for answer {answer_id} not found")

    # Create zip file from the answer directory
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        # Walk through the directory
        for root, _, files in os.walk(answer_directory):
            for file in files:
                file_path = os.path.join(root, file)
                # Calculate arcname (path within zip) relative to parent directory
                arcname = os.path.relpath(file_path, os.path.dirname(answer_directory))
                zip_file.write(file_path, arcname=arcname)

    zip_buffer.seek(0)
    return zip_buffer


@db_operation
def update_evidence(evidence: schemas.EvidenceCreate ,db: Session):
    # Create new evidence
    db_evidence = models.Evidence(**evidence.model_dump())
    db.add(db_evidence)
    db.commit()
    db.refresh(db_evidence)
    return db_evidence


@db_operation
def update_assessment_answers(db: Session, answers: list[UpdateAnswerRequest]):
    for answer in answers:
        update_answer(answer, db)

@db_operation
def create_answers_for_assessment(db: Session, framework_id: uuid.UUID, assessment_id: uuid.UUID, assessment_type_id: uuid.UUID):
    # Get framework questions that match the specific assessment type
    framework_questions = (db.query(models.FrameworkQuestion)
                          .join(models.Question, models.FrameworkQuestion.question_id == models.Question.id)
                          .filter(models.FrameworkQuestion.framework_id == framework_id,
                                 models.Question.assessment_type_id == assessment_type_id)
                          .order_by(models.FrameworkQuestion.order)
                          .all())
    
    for framework_question in framework_questions:
        answer_data = schemas.AnswerCreate(question_id=framework_question.question_id, assessment_id=assessment_id)
        create_answer(db, answer=answer_data)


@db_operation
def fetch_answers_for_assessment(db: Session, assessment_id: uuid.UUID):
    results = (
        db.query(
            models.Answer.id.label('answer_id'),
            models.Answer.assessment_id,
            models.Answer.question_id,
            models.Answer.value.label('answer_value'),
            models.Answer.policy_id,
            models.Question.text.label('question_text'),
            models.Question.description.label('question_description'),
            models.Question.mandatory.label('is_question_mandatory'),
            models.AssessmentType.type_name.label('assessment_type'),
            models.Policies.title.label('policy_title'),
            func.string_agg(models.Framework.name, ', ').label('framework_names')
        )
        .join(models.Question, models.Answer.question_id == models.Question.id)
        .join(models.AssessmentType, models.Question.assessment_type_id == models.AssessmentType.id)
        .join(models.FrameworkQuestion, models.Question.id == models.FrameworkQuestion.question_id)
        .join(models.Framework, models.FrameworkQuestion.framework_id == models.Framework.id)
        .outerjoin(models.Policies, models.Answer.policy_id == models.Policies.id)
        .filter(models.Answer.assessment_id == assessment_id)
        .group_by(
            models.Answer.id,
            models.Answer.assessment_id,
            models.Answer.question_id,
            models.Answer.value,
            models.Answer.policy_id,
            models.Question.text,
            models.Question.description,
            models.Question.mandatory,
            models.AssessmentType.type_name,
            models.Policies.title,
            models.FrameworkQuestion.order
        )
        .order_by(models.FrameworkQuestion.order)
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


def delete_answers_for_assessment(db: Session, assessment_id: uuid.UUID):
    print(f"DEBUG: delete_answers_for_assessment called with db={db}, assessment_id={assessment_id}")
    db_assessment = assessment_repository.get_assessment(db, assessment_id=assessment_id)
    if not db_assessment:
        return None

    db_answers_for_assessment = db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).all()
    for db_answer in db_answers_for_assessment:
        delete_existing_evidences(answer_id=db_answer.id, db=db)
        db.delete(db_answer)

    db.delete(db_assessment)
    db.commit()

    return db_assessment
