# crud.py
from fastapi import HTTPException, status
from sqlalchemy import text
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

def get_current_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email, models.User.is_active == True).first()

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(
        models.User.id,
        models.User.email,
        models.User.role,
        models.User.is_active,
        models.Organisations.name.label("organisation"),  # Match FullUserResponse field name
        models.Organisations.logo.label("organisationLogo")  # Match FullUserResponse field name with camelCase
    ).join(
        models.Organisations,
        models.User.organisation_id == models.Organisations.id,
        isouter=True
    ).offset(skip).limit(limit).all()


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


def truncate_all_database_tables(db: Session):
    try:
        # First, truncate dependent tables
        db.execute(text("TRUNCATE TABLE compliance_assessments.answers RESTART IDENTITY CASCADE;"))
        db.execute(text("TRUNCATE TABLE compliance_assessments.evidence RESTART IDENTITY CASCADE;"))
        db.execute(text("TRUNCATE TABLE compliance_assessments.framework_questions RESTART IDENTITY CASCADE;"))

        # Then truncate the main tables
        db.execute(text("TRUNCATE TABLE compliance_assessments.questions RESTART IDENTITY CASCADE;"))
        db.execute(text("TRUNCATE TABLE compliance_assessments.frameworks RESTART IDENTITY CASCADE;"))
        db.execute(text("TRUNCATE TABLE compliance_assessments.assessments RESTART IDENTITY CASCADE;"))

        db.commit()
        print("All tables truncated successfully with identity sequences reset.")
    except Exception as e:
        db.rollback()
        print(f"Error truncating tables: {e}")
        raise

def drop_all_database_tables(db: Session):
    try:
        # Drop tables in the specified order
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.framework_questions ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.notifications ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.evidence ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.answers ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.questions ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.assessments ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.users ;"))
        db.execute(text("DROP TABLE IF EXISTS compliance_assessments.frameworks ;"))

        db.commit()
        print("All tables dropped successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error dropping tables: {e}")
        raise


def check_organization_name_exists(db: Session, org_name: str) -> bool:
    return db.query(models.Organisations).filter(models.Organisations.name == org_name).first() is not None


def create_organisation(db: Session, request: schemas.OrganisationRequest):
    if check_organization_name_exists(db, request.name):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,detail="Organisation with this name already exists")

    db_organisation = models.Organisations(
        name=request.name,
        domain=request.domain,
        logo=request.logo,
    )
    db.add(db_organisation)
    db.commit()
    db.refresh(db_organisation)
    return db_organisation


def get_all_organisations(db):
    return db.query(models.Organisations).all()


def update_organisation(db: Session, organisation_id: uuid.UUID, request: schemas.OrganisationRequest):
    # Get the organisation by id
    db_organisation = db.query(models.Organisations).filter(models.Organisations.id == organisation_id).first()
    if db_organisation is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail=f"Organisation with id {organisation_id} not found")

    # Update the organisation attributes
    db_organisation.name = request.name
    db_organisation.domain = request.domain
    db_organisation.logo = request.logo

    # Commit the changes
    db.commit()
    db.refresh(db_organisation)
    return db_organisation
