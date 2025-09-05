# objectives_repository.py
from sqlalchemy.orm import Session
import uuid
import logging
from typing import List
from app.models import models
from app.dtos import schemas

logger = logging.getLogger(__name__)

# Chapter CRUD operations
def get_chapter(db: Session, chapter_id: uuid.UUID):
    return db.query(models.Chapters).filter(models.Chapters.id == chapter_id).first()

def get_chapters(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Chapters).offset(skip).limit(limit).all()

def create_chapter(db: Session, chapter: dict):
    db_chapter = models.Chapters(
        title=chapter["title"],
        framework_id=uuid.UUID(chapter["framework_id"])
    )
    db.add(db_chapter)
    db.commit()
    db.refresh(db_chapter)
    return db_chapter

def update_chapter(db: Session, chapter_id: uuid.UUID, chapter: dict):
    db_chapter = get_chapter(db, chapter_id)
    if db_chapter:
        db_chapter.title = chapter["title"]
        db_chapter.framework_id = uuid.UUID(chapter["framework_id"])
        db.commit()
        db.refresh(db_chapter)
    return db_chapter

def delete_chapter(db: Session, chapter_id: uuid.UUID):
    db_chapter = get_chapter(db, chapter_id)
    if db_chapter:
        # Get all objectives associated with this chapter
        objectives = db.query(models.Objectives).filter(models.Objectives.chapter_id == chapter_id).all()

        for objective in objectives:
            # First delete any policy_objectives relationships
            db.query(models.PolicyObjectives).filter(models.PolicyObjectives.objective_id == objective.id).delete()

        # Then delete all objectives associated with this chapter
        db.query(models.Objectives).filter(models.Objectives.chapter_id == chapter_id).delete()

        # Finally delete the chapter
        db.delete(db_chapter)
        db.commit()
    return db_chapter

# Objective CRUD operations
def get_objective(db: Session, objective_id: uuid.UUID):
    return db.query(models.Objectives).filter(models.Objectives.id == objective_id).first()

def get_objectives(db: Session, skip: int = 0, limit: int = 100, current_user: schemas.UserBase = None):
    try:
        # Base query with JOIN to get objectives with chapter names
        query = db.query(
            models.Objectives,
            models.Chapters.title.label('chapter_title')
        ).join(
            models.Chapters, models.Objectives.chapter_id == models.Chapters.id
        ).join(
            models.Framework, models.Chapters.framework_id == models.Framework.id
        )
        
        # Filter by organization for non-super_admin users
        if current_user and current_user.role_name != "super_admin":
            query = query.filter(models.Framework.organisation_id == current_user.organisation_id)
        
        objectives_with_chapters = query.offset(skip).limit(limit).all()
        
        # Convert to list of objectives with chapter_name attribute
        objectives = []
        for obj_tuple in objectives_with_chapters:
            objective = obj_tuple[0]  # The Objectives object
            chapter_title = obj_tuple[1]  # The chapter title
            objective.chapter_name = chapter_title
            objectives.append(objective)
        
        return objectives
    except Exception as e:
        logger.error(f"Error getting objectives: {str(e)}")
        return []

def create_objective(db: Session, objective: dict):
    compliance_status_id = None
    if objective.get("compliance_status_id"):
        compliance_status_id = uuid.UUID(objective["compliance_status_id"])

    db_objective = models.Objectives(
        title=objective["title"],
        body=objective["body"],
        chapter_id=uuid.UUID(objective["chapter_id"]),
        requirement_description=objective["requirement_description"],
        objective_utilities=objective["objective_utilities"],
        compliance_status_id=compliance_status_id
    )
    db.add(db_objective)
    db.commit()
    db.refresh(db_objective)
    return db_objective

def update_objective(db: Session, objective_id: uuid.UUID, objective: dict):
    db_objective = get_objective(db, objective_id)
    if db_objective:
        compliance_status_id = None
        if objective.get("compliance_status_id"):
            compliance_status_id = uuid.UUID(objective["compliance_status_id"])

        db_objective.title = objective["title"]
        db_objective.body = objective["body"]
        db_objective.chapter_id = uuid.UUID(objective["chapter_id"])
        db_objective.requirement_description = objective["requirement_description"]
        db_objective.objective_utilities = objective["objective_utilities"]
        db_objective.compliance_status_id = compliance_status_id
        db.commit()
        db.refresh(db_objective)
    return db_objective

def delete_objective(db: Session, objective_id: uuid.UUID):
    db_objective = get_objective(db, objective_id)
    if db_objective:
        # First delete any policy_objectives relationships
        db.query(models.PolicyObjectives).filter(models.PolicyObjectives.objective_id == objective_id).delete()

        # Then delete the objective
        db.delete(db_objective)
        db.commit()
    return db_objective

# Compliance Status CRUD operations
def get_compliance_statuses(db: Session):
    return db.query(models.ComplianceStatuses).all()

def get_compliance_status(db: Session, status_id: uuid.UUID):
    return db.query(models.ComplianceStatuses).filter(models.ComplianceStatuses.id == status_id).first()

# Objectives Checklist functionality
def get_chapters_with_objectives(db: Session, framework_id: uuid.UUID = None, current_user: schemas.UserBase = None):
    """Get all chapters with their objectives and compliance statuses for the checklist"""

    if framework_id:
        # Filter by framework_id and ensure the framework belongs to the current user's organization
        if current_user and current_user.role_name != "super_admin":
            # First verify the framework belongs to the user's organization
            framework = db.query(models.Framework).filter(
                models.Framework.id == framework_id,
                models.Framework.organisation_id == current_user.organisation_id
            ).first()
            if not framework:
                return []  # Return empty list if framework doesn't belong to user's org
        
        chapters = db.query(models.Chapters).filter(models.Chapters.framework_id == framework_id).all()
    else:
        # If no framework_id provided, get chapters from all frameworks of the user's organization
        if current_user and current_user.role_name != "super_admin":
            # Get all frameworks belonging to user's organization, then get their chapters
            user_framework_ids = db.query(models.Framework.id).filter(
                models.Framework.organisation_id == current_user.organisation_id
            ).all()
            framework_ids = [fw.id for fw in user_framework_ids]
            chapters = db.query(models.Chapters).filter(
                models.Chapters.framework_id.in_(framework_ids)
            ).all() if framework_ids else []
        else:
            chapters = db.query(models.Chapters).all()

    # For each chapter, get objectives with compliance status details
    result = []
    for chapter in chapters:
        chapter_data = {
            "id": chapter.id,
            "title": chapter.title,
            "framework_id": chapter.framework_id,
            "created_at": chapter.created_at,
            "updated_at": chapter.updated_at,
            "objectives": []
        }

        objectives = db.query(models.Objectives).filter(
            models.Objectives.chapter_id == chapter.id
        ).all()

        for objective in objectives:
            compliance_status_name = None
            if objective.compliance_status_id:
                compliance_status = db.query(models.ComplianceStatuses).filter(
                    models.ComplianceStatuses.id == objective.compliance_status_id
                ).first()
                if compliance_status:
                    compliance_status_name = compliance_status.status_name

            objective_data = {
                "id": objective.id,
                "title": objective.title,
                "body": objective.body,
                "chapter_id": objective.chapter_id,
                "requirement_description": objective.requirement_description,
                "objective_utilities": objective.objective_utilities,
                "compliance_status_id": objective.compliance_status_id,
                "compliance_status": compliance_status_name,
                "created_at": objective.created_at,
                "updated_at": objective.updated_at
            }
            chapter_data["objectives"].append(objective_data)

        result.append(chapter_data)

    return result

def get_objectives_by_framework_ids(db: Session, framework_ids: List[uuid.UUID], current_user: schemas.UserBase = None):
    """Get objectives for specific framework IDs"""
    try:
        if not framework_ids:
            return []
        
        # Filter by organization for non-super_admin users
        if current_user and current_user.role_name != "super_admin":
            # Verify all frameworks belong to the user's organization
            user_frameworks = db.query(models.Framework.id).filter(
                models.Framework.id.in_(framework_ids),
                models.Framework.organisation_id == current_user.organisation_id
            ).all()
            verified_framework_ids = [fw.id for fw in user_frameworks]
        else:
            verified_framework_ids = framework_ids
        
        if not verified_framework_ids:
            return []
        
        # Get chapters for the verified frameworks
        chapters = db.query(models.Chapters).filter(
            models.Chapters.framework_id.in_(verified_framework_ids)
        ).all()
        
        if not chapters:
            return []
        
        chapter_ids = [chapter.id for chapter in chapters]
        
        # Get objectives with chapter names using JOIN
        objectives_with_chapters = db.query(
            models.Objectives,
            models.Chapters.title.label('chapter_title')
        ).join(
            models.Chapters, models.Objectives.chapter_id == models.Chapters.id
        ).filter(
            models.Objectives.chapter_id.in_(chapter_ids)
        ).all()
        
        # Convert to list of objectives with chapter_name attribute
        objectives = []
        for obj_tuple in objectives_with_chapters:
            objective = obj_tuple[0]  # The Objectives object
            chapter_title = obj_tuple[1]  # The chapter title
            objective.chapter_name = chapter_title
            objectives.append(objective)
        
        return objectives
    except Exception as e:
        logger.error(f"Error getting objectives by framework IDs: {str(e)}")
        return []
