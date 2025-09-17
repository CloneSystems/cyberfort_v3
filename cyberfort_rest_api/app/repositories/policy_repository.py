# policy_repository.py
from sqlalchemy.orm import Session
import uuid
from app.models import models
from app.dtos import schemas
from sqlalchemy.orm import joinedload

# Policy CRUD operations
def get_policy(db: Session, policy_id: uuid.UUID, current_user: schemas.UserBase = None):
    query = db.query(models.Policies).filter(models.Policies.id == policy_id)
    
    # Filter by organization for non-super_admin users
    if current_user and current_user.role_name != "super_admin":
        query = query.filter(models.Policies.organisation_id == current_user.organisation_id)
    
    return query.first()

def get_policies(db: Session, current_user: schemas.UserBase = None, skip: int = 0, limit: int = 100):
    query = db.query(models.Policies)
    
    # Filter by organization for non-super_admin users
    if current_user and current_user.role_name != "super_admin":
        query = query.filter(models.Policies.organisation_id == current_user.organisation_id)
    
    policies = query.offset(skip).limit(limit).all()

    # Enhance policies with related information
    for policy in policies:
        # Get policy status
        status = db.query(models.PolicyStatuses).filter(models.PolicyStatuses.id == policy.status_id).first()
        if status:
            policy.status = status.status

        # Get organization name
        organization = db.query(models.Organisations).filter(models.Organisations.id == policy.organisation_id).first()
        if organization:
            policy.organisation_name = organization.name

        # Get related frameworks
        policy_frameworks = db.query(models.PolicyFrameworks).filter(
            models.PolicyFrameworks.policy_id == policy.id
        ).all()

        framework_ids = [pf.framework_id for pf in policy_frameworks]
        frameworks = db.query(models.Framework).filter(
            models.Framework.id.in_(framework_ids)
        ).all()

        policy.frameworks = [framework.name for framework in frameworks]

        # Get related objectives with chapter information
        print(f"DEBUG: Looking for policy objectives for policy ID: {policy.id}")
        policy_objectives = db.query(models.PolicyObjectives).filter(
            models.PolicyObjectives.policy_id == policy.id
        ).all()
        print(f"DEBUG: Found {len(policy_objectives)} policy objectives")

        objective_ids = [po.objective_id for po in policy_objectives]
        print(f"DEBUG: Extracted objective IDs: {objective_ids}")

        if objective_ids:
            # Get objectives with their chapter information using JOIN
            objectives_with_chapters = db.query(
                models.Objectives,
                models.Chapters.title.label('chapter_title')
            ).join(
                models.Chapters, models.Objectives.chapter_id == models.Chapters.id
            ).filter(
                models.Objectives.id.in_(objective_ids)
            ).all()

            print(f"DEBUG: Found objectives_with_chapters: {len(objectives_with_chapters)}")
            policy.objectives = [obj_tuple[0].title for obj_tuple in objectives_with_chapters]
            policy.chapters = list(set([obj_tuple[1] for obj_tuple in objectives_with_chapters if obj_tuple[1]]))
            print(f"DEBUG: Policy {policy.id} objectives: {policy.objectives}")
            print(f"DEBUG: Policy {policy.id} chapters: {policy.chapters}")
        else:
            policy.objectives = []
            policy.chapters = []

    return policies

def create_policy(db: Session, policy: dict, current_user: schemas.UserBase = None):
    # Handle company name replacement in policy body
    policy_body = policy.get("body", "")
    if policy_body and policy.get("company_name"):
        policy_body = policy_body.replace("p_company_name", policy["company_name"])

    print(f"DEBUG: Creating policy with data: {policy}")

    db_policy = models.Policies(
        title=policy["title"],
        owner=policy["owner"],
        status_id=uuid.UUID(policy["status_id"]),
        body=policy_body,
        company_name=policy.get("company_name"),
        organisation_id=current_user.organisation_id if current_user else None
    )
    db.add(db_policy)
    db.commit()
    db.refresh(db_policy)

    # Handle framework relationships if provided
    if "framework_ids" in policy and policy["framework_ids"]:
        for framework_id in policy["framework_ids"]:
            add_framework_to_policy(db, db_policy.id, uuid.UUID(framework_id))

    # Handle objective relationships if provided
    if "objective_ids" in policy and policy["objective_ids"]:
        for obj in policy["objective_ids"]:
            add_objective_to_policy(db, db_policy.id, uuid.UUID(obj["id"]), obj["order"])

    return db_policy

def update_policy(db: Session, policy_id: uuid.UUID, policy: dict, current_user: schemas.UserBase = None):
    db_policy = get_policy(db, policy_id, current_user)
    if db_policy:
        # Handle company name replacement in policy body
        policy_body = policy.get("body", "")
        if policy_body and policy.get("company_name"):
            policy_body = policy_body.replace("p_company_name", policy["company_name"])

        db_policy.title = policy["title"]
        db_policy.owner = policy["owner"]
        db_policy.status_id = uuid.UUID(policy["status_id"])
        db_policy.body = policy_body
        db_policy.company_name = policy.get("company_name")
        db.commit()
        db.refresh(db_policy)

        # Handle framework relationships if provided
        if "framework_ids" in policy and policy["framework_ids"] is not None:
            # Remove existing relationships
            db.query(models.PolicyFrameworks).filter(models.PolicyFrameworks.policy_id == policy_id).delete()
            db.commit()

            # Add new relationships
            for framework_id in policy["framework_ids"]:
                add_framework_to_policy(db, policy_id, uuid.UUID(framework_id))

        # Handle objective relationships if provided
        if "objective_ids" in policy and policy["objective_ids"] is not None:
            # Remove existing relationships
            db.query(models.PolicyObjectives).filter(models.PolicyObjectives.policy_id == policy_id).delete()
            db.commit()

            # Add new relationships
            for obj in policy["objective_ids"]:
                add_objective_to_policy(db, policy_id, uuid.UUID(obj["id"]), obj["order"])

    return db_policy

def delete_policy(db: Session, policy_id: uuid.UUID, current_user: schemas.UserBase = None):
    # First get the policy to ensure it belongs to the user's organization
    db_policy = get_policy(db, policy_id, current_user)
    if not db_policy:
        return None
    
    # First delete related records in policy_frameworks and policy_objectives
    db.query(models.PolicyFrameworks).filter(models.PolicyFrameworks.policy_id == policy_id).delete()
    db.query(models.PolicyObjectives).filter(models.PolicyObjectives.policy_id == policy_id).delete()
    db.commit()

    # Then delete the policy
    db.delete(db_policy)
    db.commit()
    return db_policy

# Policy Status CRUD operations
def get_policy_status(db: Session, status_id: uuid.UUID):
    return db.query(models.PolicyStatuses).filter(models.PolicyStatuses.id == status_id).first()

def get_policy_statuses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.PolicyStatuses).offset(skip).limit(limit).all()

# Policy Framework relationship operations
def get_policy_frameworks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.PolicyFrameworks).offset(skip).limit(limit).all()

def add_framework_to_policy(db: Session, policy_id: uuid.UUID, framework_id: uuid.UUID):
    db_policy_framework = models.PolicyFrameworks(
        policy_id=policy_id,
        framework_id=framework_id
    )
    db.add(db_policy_framework)
    db.commit()
    return db_policy_framework

def remove_framework_from_policy(db: Session, policy_id: uuid.UUID, framework_id: uuid.UUID):
    db_policy_framework = db.query(models.PolicyFrameworks).filter(
        models.PolicyFrameworks.policy_id == policy_id,
        models.PolicyFrameworks.framework_id == framework_id
    ).first()

    if db_policy_framework:
        db.delete(db_policy_framework)
        db.commit()
    return db_policy_framework

# Policy Objective relationship operations
def get_policy_objectives(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.PolicyObjectives).offset(skip).limit(limit).all()

def add_objective_to_policy(db: Session, policy_id: uuid.UUID, objective_id: uuid.UUID, order: int):
    db_policy_objective = models.PolicyObjectives(
        policy_id=policy_id,
        objective_id=objective_id,
        order=order
    )
    db.add(db_policy_objective)
    db.commit()
    return db_policy_objective

def update_objective_order(db: Session, policy_id: uuid.UUID, objective_id: uuid.UUID, order: int):
    db_policy_objective = db.query(models.PolicyObjectives).filter(
        models.PolicyObjectives.policy_id == policy_id,
        models.PolicyObjectives.objective_id == objective_id
    ).first()

    if db_policy_objective:
        db_policy_objective.order = order
        db.commit()
        db.refresh(db_policy_objective)
    return db_policy_objective

def remove_objective_from_policy(db: Session, policy_id: uuid.UUID, objective_id: uuid.UUID):
    db_policy_objective = db.query(models.PolicyObjectives).filter(
        models.PolicyObjectives.policy_id == policy_id,
        models.PolicyObjectives.objective_id == objective_id
    ).first()

    if db_policy_objective:
        db.delete(db_policy_objective)
        db.commit()
    return db_policy_objective
