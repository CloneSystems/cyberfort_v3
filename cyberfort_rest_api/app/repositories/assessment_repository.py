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


def get_assessments_for_framework_and_user(db: Session, request: schemas.FrameworkAndUser, current_user: schemas.UserBase, skip: int = 0, limit: int = 100):
    # If user is org_user, only return assessments for the specific user
    if current_user.role_name == "org_user":
        return (db.query(models.Assessment)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                        models.Assessment.user_id == uuid.UUID(request.user_id))
                .offset(skip).limit(limit).all())

    # If user is org_admin, return all assessments from their organization
    elif current_user.role_name == "org_admin":
        return (db.query(models.Assessment)
                .join(models.User, models.Assessment.user_id == models.User.id)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                        models.User.organisation_id == current_user.organisation_id)
                .offset(skip).limit(limit).all())

    # If user is super_admin, return all assessments
    elif current_user.role_name == "super_admin":
        return (db.query(models.Assessment)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id))
                .offset(skip).limit(limit).all())

    # Default case - return only user's assessments
    return (db.query(models.Assessment)
            .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                    models.Assessment.user_id == uuid.UUID(request.user_id))
            .offset(skip).limit(limit).all())

def get_user_assessments(db: Session, user_id: uuid.UUID, skip: int = 0, limit: int = 100):
    return db.query(models.Assessment).filter(models.Assessment.user_id == user_id).offset(skip).limit(limit).all()

def get_assessments_for_framework_user_and_assessment_type(db: Session, request: schemas.FrameworkUserAndAssessmentType, current_user: schemas.UserBase, skip: int = 0, limit: int = 100):
    # If user is org_user, only return assessments for the specific user
    if current_user.role_name == "org_user":
        return (db.query(models.Assessment)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                        models.Assessment.user_id == uuid.UUID(request.user_id),
                        models.Assessment.assessment_type_id == uuid.UUID(request.assessment_type_id))
                .offset(skip).limit(limit).all())

    # If user is org_admin, return all assessments from their organization
    elif current_user.role_name == "org_admin":
        return (db.query(models.Assessment)
                .join(models.User, models.Assessment.user_id == models.User.id)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                        models.Assessment.assessment_type_id == uuid.UUID(request.assessment_type_id),
                        models.User.organisation_id == current_user.organisation_id)
                .offset(skip).limit(limit).all())

    # If user is super_admin, return all assessments
    elif current_user.role_name == "super_admin":
        return (db.query(models.Assessment)
                .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                        models.Assessment.assessment_type_id == uuid.UUID(request.assessment_type_id))
                .offset(skip).limit(limit).all())

    # Default case - return only user's assessments
    return (db.query(models.Assessment)
            .filter(models.Assessment.framework_id == uuid.UUID(request.framework_id),
                    models.Assessment.user_id == uuid.UUID(request.user_id),
                    models.Assessment.assessment_type_id == uuid.UUID(request.assessment_type_id))
            .offset(skip).limit(limit).all())

#used
def create_assessment(db: Session, assessment: schemas.AssessmentCreate):
    db_assessment = models.Assessment(**assessment.model_dump())
    db.add(db_assessment)
    db.commit()
    db.refresh(db_assessment)
    return db_assessment


