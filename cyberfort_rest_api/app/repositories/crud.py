# crud.py
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas


# User CRUD operations
def get_user(db: Session, user_id: uuid.UUID):
    return db.query(models.User).filter(models.User.id == user_id).first()


def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()


def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()


def create_user(db: Session, user: schemas.UserCreate):

    # Hash the password securely
    hashed_password = get_password_hash(user.password)

    db_user = models.User(
        name=user.name,
        email=str(user.email),
        hashed_password=hashed_password,
        role=user.role,
        is_active=user.is_active
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_user(db: Session, user_id: uuid.UUID, user: schemas.UserCreate):

    db_user = db.query(models.User).filter(models.User.id == user_id).first()

    if db_user:
        # Update user attributes
        if user.name is not None:
            db_user.name = user.name
        if user.email is not None:
            db_user.email = str(user.email)
        if user.password is not None:
            # Hash the new password securely
            db_user.hashed_password = get_password_hash(user.password)
        if user.role is not None:
            db_user.role = user.role
        if user.is_active is not None:
            db_user.is_active = user.is_active

        db.commit()
        db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: uuid.UUID):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
        return True
    return False

# Framework CRUD operations
def get_framework(db: Session, framework_id: uuid.UUID):
    return db.query(models.Framework).filter(models.Framework.id == framework_id).first()


def get_frameworks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Framework).offset(skip).limit(limit).all()


def create_framework(db: Session, framework: schemas.FrameworkCreate):
    db_framework = models.Framework(**framework.model_dump())
    db.add(db_framework)
    db.commit()
    db.refresh(db_framework)
    return db_framework


# Question CRUD operations
def get_question(db: Session, question_id: uuid.UUID):
    return db.query(models.Question).filter(models.Question.id == question_id).first()


def get_questions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Question).offset(skip).limit(limit).all()


def create_question(db: Session, question: schemas.QuestionCreate):
    db_question = models.Question(**question.model_dump())
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question


# Assessment CRUD operations
def get_assessment(db: Session, assessment_id: uuid.UUID):
    return db.query(models.Assessment).filter(models.Assessment.id == assessment_id).first()


def get_assessments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Assessment).offset(skip).limit(limit).all()


def get_user_assessments(db: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100):
    return db.query(models.Assessment).filter(models.Assessment.user_id == user_id).offset(skip).limit(limit).all()


def create_assessment(db: Session, assessment: schemas.AssessmentCreate):
    db_assessment = models.Assessment(**assessment.model_dump())
    db.add(db_assessment)
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


def update_assessment_progress(db: Session, assessment_id: uuid.UUID, progress: float):
    db_assessment = db.query(models.Assessment).filter(models.Assessment.id == assessment_id).first()
    if db_assessment:
        db_assessment.progress = progress
        db.commit()
        db.refresh(db_assessment)
    return db_assessment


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


# Evidence CRUD operations
def create_evidence(db: Session, evidence: schemas.EvidenceCreate):
    db_evidence = models.Evidence(**evidence.model_dump())
    db.add(db_evidence)
    db.commit()
    db.refresh(db_evidence)
    return db_evidence


def get_assessment_evidence(db: Session, assessment_id: uuid.UUID):
    return db.query(models.Evidence).filter(models.Evidence.assessment_id == assessment_id).all()


# Notification CRUD operations
def create_notification(db: Session, notification: schemas.NotificationCreate):
    db_notification = models.Notification(**notification.model_dump())
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)
    return db_notification


def get_user_notifications(db: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100):
    return db.query(models.Notification).filter(models.Notification.user_id == user_id).offset(skip).limit(limit).all()


def mark_notification_as_read(db: Session, notification_id: uuid.UUID):
    db_notification = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if db_notification:
        db_notification.is_read = True
        db.commit()
        db.refresh(db_notification)
    return db_notification


# Add these functions to your existing crud.py file

# Framework-Question association
def associate_question_with_framework(db: Session, framework_id: uuid.UUID, question_id: uuid.UUID, order: int = 0):
    db_framework_question = models.FrameworkQuestion(
        framework_id=framework_id,
        question_id=question_id,
        order=order
    )
    db.add(db_framework_question)
    db.commit()
    return db_framework_question


def get_framework_questions(db: Session, framework_id: uuid.UUID):
    return db.query(models.Question).join(
        models.FrameworkQuestion,
        models.FrameworkQuestion.question_id == models.Question.id
    ).filter(
        models.FrameworkQuestion.framework_id == framework_id
    ).order_by(
        models.FrameworkQuestion.order
    ).all()


def remove_question_from_framework(db: Session, framework_id: uuid.UUID, question_id: uuid.UUID):
    db.query(models.FrameworkQuestion).filter(
        models.FrameworkQuestion.framework_id == framework_id,
        models.FrameworkQuestion.question_id == question_id
    ).delete()
    db.commit()


# Questions by section
def get_questions_by_section(db: Session, section: str):
    return db.query(models.Question).filter(models.Question.section == section).all()


# Assessment status update
def update_assessment_status(db: Session, assessment_id: uuid.UUID, status: str):
    db_assessment = db.query(models.Assessment).filter(models.Assessment.id == assessment_id).first()
    if db_assessment:
        db_assessment.status = status
        db.commit()
        db.refresh(db_assessment)
    return db_assessment


# Get answers by question
def get_answers_by_question(db: Session, question_id: uuid.UUID):
    return db.query(models.Answer).filter(models.Answer.question_id == question_id).all()


# Get evidence by answer
def get_evidence_by_answer(db: Session, answer_id: uuid.UUID):
    return db.query(models.Evidence).filter(models.Evidence.answer_id == answer_id).all()


# Get user's unread notifications count
def get_unread_notifications_count(db: Session, user_id: uuid.UUID):
    return db.query(models.Notification).filter(
        models.Notification.user_id == user_id,
        models.Notification.is_read == False
    ).count()


# Get frameworks with question count
def get_frameworks_with_question_count(db: Session, skip: int = 0, limit: int = 100):
    frameworks = db.query(models.Framework).offset(skip).limit(limit).all()

    result = []
    for framework in frameworks:
        question_count = db.query(models.FrameworkQuestion).filter(
            models.FrameworkQuestion.framework_id == framework.id
        ).count()

        framework_dict = {
            "id": framework.id,
            "name": framework.name,
            "description": framework.description,
            "created_at": framework.created_at,
            "updated_at": framework.updated_at,
            "question_count": question_count
        }
        result.append(framework_dict)

    return result


# Get assessment progress statistics
def get_assessment_statistics(db: Session, user_id: uuid.UUID = None):
    query = db.query(models.Assessment)

    if user_id:
        query = query.filter(models.Assessment.user_id == user_id)

    total = query.count()
    completed = query.filter(models.Assessment.status == "completed").count()
    in_progress = query.filter(models.Assessment.status == "in_progress").count()
    draft = query.filter(models.Assessment.status == "draft").count()

    return {
        "total": total,
        "completed": completed,
        "in_progress": in_progress,
        "draft": draft,
        "completion_rate": (completed / total * 100) if total > 0 else 0
    }


# Get assessment with answers count
def get_assessment_with_answers_count(db: Session, assessment_id: uuid.UUID):
    assessment = get_assessment(db, assessment_id)

    if not assessment:
        return None

    # Get the associated framework
    framework = get_framework(db, assessment_id)

    # Count total questions in the framework
    total_questions = db.query(models.FrameworkQuestion).filter(
        models.FrameworkQuestion.framework_id == framework.id
    ).count()

    # Count answered questions
    answered_questions = db.query(models.Answer).filter(
        models.Answer.assessment_id == assessment_id
    ).count()

    result = {
        "id": assessment.id,
        "name": assessment.name,
        "framework_id": assessment.framework_id,
        "framework_name": framework.name,
        "user_id": assessment.user_id,
        "progress": assessment.progress,
        "status": assessment.status,
        "created_at": assessment.created_at,
        "updated_at": assessment.updated_at,
        "completed_at": assessment.completed_at,
        "total_questions": total_questions,
        "answered_questions": answered_questions,
        "completion_percentage": (answered_questions / total_questions * 100) if total_questions > 0 else 0
    }

    return result


# Search assessments by name
def search_assessments_by_name(db: Session, search_term: str, user_id: uuid.UUID = None):
    query = db.query(models.Assessment).filter(
        models.Assessment.name.ilike(f"%{search_term}%")
    )

    if user_id:
        query = query.filter(models.Assessment.user_id == user_id)

    return query.all()


