# crud.py
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas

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


def create_framework_question(db, framework_id, question_id):
    db_question = models.FrameworkQuestion(framework_id=framework_id, question_id=question_id)
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question


def get_framework_assessments(db, framework_id):
    return db.query(models.Assessment).filter(models.Assessment.framework_id == framework_id).all()