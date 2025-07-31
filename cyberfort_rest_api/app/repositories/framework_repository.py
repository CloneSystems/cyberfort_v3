# crud.py
from sqlalchemy.orm import Session
import uuid
from app.services.security_service import get_password_hash
from app.models import models
from app.dtos import schemas

# Framework CRUD operations
def get_framework(db: Session, framework_id: uuid.UUID):
    return db.query(models.Framework).filter(models.Framework.id == framework_id).first()


def get_frameworks(db: Session, current_user: schemas.UserBase ,skip: int = 0, limit: int = 100):
    query = db.query(models.Framework)

    if current_user.role_name != "super_admin":
        query = query.filter(models.Framework.organisation_id == current_user.organisation_id)

    return query.offset(skip).limit(limit).all()


def create_framework(db: Session, framework: schemas.FrameworkCreate, current_user: schemas.UserBase):
    # db_framework = models.Framework(**framework.model_dump())
    # db_framework.organisation_id = current_user.organisation_id
    db_framework = models.Framework(name=framework.name,description=framework.description,organisation_id=current_user.organisation_id)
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

def get_all_frameworks_for_cloning(db: Session, current_user: schemas.UserBase, skip: int = 0, limit: int = 100):
    """Get all frameworks from all organizations for cloning purposes"""
    query = db.query(models.Framework, models.Organisations.name.label("organisation_name")).join(
        models.Organisations, models.Framework.organisation_id == models.Organisations.id
    )
    
    # Exclude frameworks from the current user's organization to avoid self-cloning
    if current_user.role_name != "super_admin":
        query = query.filter(models.Framework.organisation_id != current_user.organisation_id)
    
    frameworks = query.offset(skip).limit(limit).all()
    
    # Convert to response format with organization info
    result = []
    for framework, org_name in frameworks:
        framework_response = schemas.FrameworkResponse(
            id=framework.id,
            name=f"{framework.name} (from {org_name})",
            description=framework.description,
            created_at=framework.created_at,
            updated_at=framework.updated_at
        )
        result.append(framework_response)
    
    return result

def clone_frameworks(db: Session, framework_ids: list[str], current_user: schemas.UserBase, custom_name: str = None):
    """Clone frameworks with their questions to the current user's organization"""
    cloned_frameworks = []
    
    for framework_id in framework_ids:
        # Get the original framework
        original_framework = get_framework(db, uuid.UUID(framework_id))
        if not original_framework:
            continue
            
        # Get the organization name for proper naming
        org = db.query(models.Organisations).filter(models.Organisations.id == original_framework.organisation_id).first()
        org_name = org.name if org else "Unknown"
        
        # Create a new framework for the current user's organization
        if custom_name and custom_name.strip():
            # Use custom name if provided, but only for single framework cloning
            if len(framework_ids) == 1:
                new_framework_name = custom_name.strip()
            else:
                new_framework_name = f"{custom_name.strip()} - {original_framework.name} (from {org_name})"
        else:
            new_framework_name = f"{original_framework.name} (cloned from {org_name})"
        cloned_framework = models.Framework(
            name=new_framework_name,
            description=original_framework.description,
            organisation_id=current_user.organisation_id
        )
        db.add(cloned_framework)
        db.commit()
        db.refresh(cloned_framework)
        
        # Get all questions associated with the original framework
        framework_questions = db.query(models.FrameworkQuestion).filter(
            models.FrameworkQuestion.framework_id == original_framework.id
        ).all()
        
        # Clone each question and associate it with the new framework
        for fq in framework_questions:
            original_question = db.query(models.Question).filter(models.Question.id == fq.question_id).first()
            if original_question:
                # Create a new question (clone)
                new_question = models.Question(
                    text=original_question.text,
                    description=original_question.description,
                    mandatory=original_question.mandatory,
                    assessment_type_id=original_question.assessment_type_id
                )
                db.add(new_question)
                db.commit()
                db.refresh(new_question)
                
                # Associate the new question with the new framework
                new_framework_question = models.FrameworkQuestion(
                    framework_id=cloned_framework.id,
                    question_id=new_question.id,
                    order=fq.order
                )
                db.add(new_framework_question)
        
        # Clone chapters and objectives
        original_chapters = db.query(models.Chapters).filter(
            models.Chapters.framework_id == original_framework.id
        ).all()
        
        for original_chapter in original_chapters:
            # Clone chapter
            new_chapter = models.Chapters(
                title=original_chapter.title,
                framework_id=cloned_framework.id
            )
            db.add(new_chapter)
            db.commit()
            db.refresh(new_chapter)
            
            # Clone objectives for this chapter
            original_objectives = db.query(models.Objectives).filter(
                models.Objectives.chapter_id == original_chapter.id
            ).all()
            
            for original_objective in original_objectives:
                new_objective = models.Objectives(
                    title=original_objective.title,
                    body=original_objective.body,
                    chapter_id=new_chapter.id,
                    requirement_description=original_objective.requirement_description,
                    objective_utilities=original_objective.objective_utilities,
                    compliance_status_id=original_objective.compliance_status_id
                )
                db.add(new_objective)
        
        db.commit()
        cloned_frameworks.append(cloned_framework)
    
    return cloned_frameworks