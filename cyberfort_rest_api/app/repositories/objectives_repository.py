# objectives_repository.py
from sqlalchemy.orm import Session
import uuid
from app.models import models
from app.dtos import schemas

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

def get_objectives(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Objectives).offset(skip).limit(limit).all()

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
def get_chapters_with_objectives(db: Session, framework_id: uuid.UUID = None):
    """Get all chapters with their objectives and compliance statuses for the checklist"""

    if framework_id:
        chapters = db.query(models.Chapters).filter(models.Chapters.framework_id == framework_id).all()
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
