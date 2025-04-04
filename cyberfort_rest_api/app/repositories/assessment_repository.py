# crud.py
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas

# Assessment CRUD operations
def get_assessment(db: Session, assessment_id: uuid.UUID):
    return db.query(models.Assessment).filter(models.Assessment.id == assessment_id).first()

#used
def get_assessments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Assessment).offset(skip).limit(limit).all()


def get_assessments_for_framework_and_user(db: Session, request: schemas.FrameworkAndUser, skip: int = 0,limit: int = 100):
    return (db.query(models.Assessment)
            .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                                              models.Assessment.user_id == uuid.UUID(request.user_id))
            .offset(skip).limit(limit).all())

def get_user_assessments(db: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100):
    return db.query(models.Assessment).filter(models.Assessment.user_id == user_id).offset(skip).limit(limit).all()

#used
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
