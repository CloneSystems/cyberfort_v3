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
    db_objective = models.Objectives(
        title=objective["title"],
        body=objective["body"],
        chapter_id=uuid.UUID(objective["chapter_id"]),
        requirement_description=objective["requirement_description"],
        objective_utilities=objective["objective_utilities"]
    )
    db.add(db_objective)
    db.commit()
    db.refresh(db_objective)
    return db_objective

def update_objective(db: Session, objective_id: uuid.UUID, objective: dict):
    db_objective = get_objective(db, objective_id)
    if db_objective:
        db_objective.title = objective["title"]
        db_objective.body = objective["body"]
        db_objective.chapter_id = uuid.UUID(objective["chapter_id"])
        db_objective.requirement_description = objective["requirement_description"]
        db_objective.objective_utilities = objective["objective_utilities"]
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
