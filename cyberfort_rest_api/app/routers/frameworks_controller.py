# routers/frameworks_controller.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid
import logging

logger = logging.getLogger(__name__)

from ..repositories import framework_repository, question_repository, answer_repository, history_repository
from ..dtos import schemas
from ..database.database import get_db
from ..services.auth_service import get_current_active_user
from ..seeds.frameworks_seed import FrameworksSeed
from ..seeds.iso27001_seed import ISO27001Seed
from ..seeds.nis2_seed import NIS2Seed
from ..models import models

router = APIRouter(prefix="/frameworks",tags=["frameworks"],responses={404: {"description": "Not found"}},)

def seed_cra_framework_for_organization(db: Session, organization, assessment_types):
    """Seed CRA framework for a specific organization"""
    organizations = {organization.name: organization}
    seed_instance = FrameworksSeed(db, organizations, assessment_types)

    try:
        result = seed_instance.seed()
        db.commit()  # Single commit for entire operation
        return result["frameworks"]["CRA"]
    except Exception as e:
        db.rollback()
        raise

def seed_iso27001_framework_for_organization(db: Session, organization, assessment_types):
    """Seed ISO27001 framework for a specific organization"""
    organizations = {organization.name: organization}
    seed_instance = ISO27001Seed(db, organizations, assessment_types)

    try:
        result = seed_instance.seed()
        db.commit()  # Single commit for entire operation
        return result["frameworks"]["ISO 27001"]
    except Exception as e:
        db.rollback()
        raise

def seed_nis2_framework_for_organization(db: Session, organization, assessment_types):
    """Seed NIS2 framework for a specific organization"""
    organizations = {organization.name: organization}
    seed_instance = NIS2Seed(db, organizations, assessment_types)

    try:
        result = seed_instance.seed()
        db.commit()  # Single commit for entire operation
        return result["frameworks"]["NIS2"]
    except Exception as e:
        db.rollback()
        raise

@router.post("/", response_model=schemas.FrameworkResponse, status_code=status.HTTP_201_CREATED)
def create_framework(framework: schemas.FrameworkCreate, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Create the framework
        new_framework = framework_repository.create_framework(db=db, framework=framework, current_user=current_user, force_create=framework.force_create)

        # Track the creation in history
        history_repository.track_insert(
            db=db,
            table_name="frameworks",
            record_id=str(new_framework.id),
            user_id=current_user.id,
            user_email=current_user.email,
            new_data={
                "name": new_framework.name,
                "description": new_framework.description
            }
        )

        return new_framework
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/", response_model=List[schemas.FrameworkResponse])
def read_frameworks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    frameworks = framework_repository.get_frameworks(db, current_user=current_user ,skip=skip, limit=limit)
    return frameworks

@router.get("/all-for-cloning", response_model=List[schemas.FrameworkResponse])
def read_all_frameworks_for_cloning(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    frameworks = framework_repository.get_all_frameworks_for_cloning(db, current_user=current_user, skip=skip, limit=limit)
    return frameworks

@router.get("/templates", response_model=List[dict])
def get_framework_templates(current_user: schemas.UserBase = Depends(get_current_active_user)):
    """Get available framework templates for seeding"""
    templates = [
        {"id": "CRA", "name": "CRA", "description": "Cyber Resilience Act compliance framework"},
        {"id": "ISO27001", "name": "ISO 27001", "description": "Information Security Management System framework"},
        {"id": "NIS2", "name": "NIS2", "description": "Network and Information Systems Security framework"}
    ]
    return templates

@router.post("/seed-template", response_model=schemas.FrameworkResponse)
def seed_framework_template(template_id: str, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    """Seed a framework template for the current user's organization"""
    try:
        # Get user's organization
        user_org = db.query(models.Organisations).filter(models.Organisations.id == current_user.organisation_id).first()
        if not user_org:
            raise HTTPException(status_code=404, detail="User organization not found")

        # Check if the framework template already exists for this organization
        template_name = template_id.upper()
        existing_framework = db.query(models.Framework).filter(
            models.Framework.name == template_name,
            models.Framework.organisation_id == current_user.organisation_id
        ).first()

        if existing_framework:
            raise HTTPException(
                status_code=400,
                detail="This framework template already exists in your organization and cannot be seeded again."
            )

        # Get assessment types
        assessment_types = {}
        for assessment_type in db.query(models.AssessmentType).all():
            assessment_types[assessment_type.type_name] = assessment_type

        if not assessment_types:
            raise HTTPException(status_code=500, detail="Assessment types not found")

        # Seed the appropriate framework based on template_id
        if template_name == "CRA":
            framework = seed_cra_framework_for_organization(db, user_org, assessment_types)
        elif template_name == "ISO27001":
            framework = seed_iso27001_framework_for_organization(db, user_org, assessment_types)
        elif template_name == "NIS2":
            framework = seed_nis2_framework_for_organization(db, user_org, assessment_types)
        else:
            raise HTTPException(status_code=400, detail=f"Unknown template: {template_id}")

        return schemas.FrameworkResponse(
            id=framework.id,
            name=framework.name,
            description=framework.description,
            created_at=framework.created_at,
            updated_at=framework.updated_at
        )

    except HTTPException:
        raise
    except Exception as e:
        # Log the full error details for debugging
        import traceback
        error_details = traceback.format_exc()
        logger.error(f"Error seeding framework template {template_id}: {str(e)}")
        logger.error(f"Full traceback: {error_details}")

        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                           detail=f"An error occurred while seeding framework template {template_id}: {str(e)}")

@router.get("/{framework_id}", response_model=schemas.FrameworkResponse)
def read_framework(framework_id: uuid.UUID, db: Session = Depends(get_db)):
    db_framework = framework_repository.get_framework(db, framework_id=framework_id)
    if db_framework is None:
        raise HTTPException(status_code=404, detail="Framework not found")
    return db_framework


@router.post("/questions", status_code=status.HTTP_201_CREATED)
def add_framework_questions(payload: schemas.FrameworkQuestionsCreate, db: Session = Depends(get_db)):
    # First, create all questions once and collect their IDs
    created_question_ids = []
    for question_data in payload.questions:
        if not question_data or not any(question_data.model_dump().values()) or not payload.questions:
            raise HTTPException(status_code=400, detail="Question data cannot be empty or null")
        created_question = question_repository.create_question(db=db, question=schemas.QuestionCreate(**question_data.model_dump()))
        created_question_ids.append(created_question.id)

    # Then, verify all frameworks exist
    for framework_id in payload.framework_ids:
        if not framework_id or not payload.framework_ids:
            raise HTTPException(status_code=400, detail="Framework ID cannot be empty or null")
        framework = framework_repository.get_framework(db, framework_id=framework_id)
        if not framework:
            raise HTTPException(status_code=404,detail=f"Framework with ID {framework_id} not found")

    # Finally, associate each question with each framework
    for framework_id in payload.framework_ids:
        for question_id in created_question_ids:
            framework_repository.create_framework_question(db=db,framework_id=framework_id,question_id=question_id)

    #for all framework_ids collect all assessment_ids. If found then for all assessment_ids and question id create answers_ids
    for framework_id in payload.framework_ids:
        framework_assessments = framework_repository.get_framework_assessments(db, framework_id=framework_id)
        if framework_assessments:
            for assessment in framework_assessments:
                for question_id in created_question_ids:
                    answer_data = schemas.AnswerCreate(question_id=question_id,assessment_id=assessment.id)
                    answer_repository.create_answer(db=db, answer=answer_data)

    return {"message": "Question(s) successfully added to framework(s)"}

@router.post("/clone", response_model=List[schemas.FrameworkResponse])
def clone_frameworks(payload: schemas.CloneFrameworksRequest, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    cloned_frameworks = framework_repository.clone_frameworks(
        db=db, 
        framework_ids=payload.framework_ids, 
        current_user=current_user, 
        custom_name=payload.custom_name,
        target_organization_id=payload.target_organization_id
    )
    return cloned_frameworks

@router.delete("/{framework_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_framework(framework_id: uuid.UUID, db: Session = Depends(get_db), current_user: schemas.UserBase = Depends(get_current_active_user)):
    try:
        # Check if framework exists
        db_framework = framework_repository.get_framework(db, framework_id=framework_id)
        if db_framework is None:
            raise HTTPException(status_code=404, detail="Framework not found")

        # Track the deletion in history
        history_repository.track_delete(
            db=db,
            table_name="frameworks",
            record_id=str(framework_id),
            user_id=current_user.id,
            user_email=current_user.email,
            old_data={
                "name": db_framework.name,
                "description": db_framework.description
            }
        )

        # Use the new cascading delete function
        success = framework_repository.delete_framework_with_relations(db, framework_id)
        if not success:
            raise HTTPException(status_code=404, detail="Framework not found")

        return None
    except HTTPException:
        raise
    except ValueError as e:
        # Handle validation errors (like policy dependencies) as 400 Bad Request
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                           detail=f"An error occurred while deleting the framework: {str(e)}")
