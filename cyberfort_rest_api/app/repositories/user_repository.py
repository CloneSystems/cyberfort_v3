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
    result = db.query(models.User.id,models.User.email,models.User.hashed_password,models.User.role_id,models.User.organisation_id,models.User.status,models.Role.role_name,models.Organisations.name.label("organisation_name"),models.Organisations.logo.label("organisation_logo")
    ).join(
        models.Role, models.User.role_id == models.Role.id
    ).join(
        models.Organisations, models.User.organisation_id == models.Organisations.id, isouter=True
    ).filter(models.User.email == email).first()

    if not result:
        return None

    user = models.User()
    user.id = result.id
    user.email = result.email
    user.hashed_password = result.hashed_password
    user.role_id = result.role_id
    user.organisation_id = result.organisation_id
    user.status = result.status
    user.role_name = result.role_name
    user.organisation_name = result.organisation_name
    user.organisation_logo = result.organisation_logo

    return user

def get_current_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email, models.User.status == "active").first()

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(
        models.User.id,
        models.User.email,
        models.User.role_id,
        models.User.status,
                models.Role.role_name,
        models.Organisations.id.label("organisation_id"),
        models.Organisations.name.label("organisation_name"),
        models.Organisations.logo.label("organisation_logo")
    ).join(
        models.Organisations,
        models.User.organisation_id == models.Organisations.id,
        isouter=True
    ).join(
        models.Role,
        models.User.role_id == models.Role.id,
        isouter=True  # Using outer join in case some users don't have a role assigned
    ).offset(skip).limit(limit).all()


def create_user(db: Session, user: schemas.UserCreate):

    # Hash the password securely
    hashed_password = get_password_hash(user.password)
    
    # Determine status based on role - super_admin and org_admin get active, org_user gets pending_approval
    role = db.query(models.Role).filter(models.Role.id == user.role_id).first()
    user_status = "active" if role and role.role_name in ["super_admin", "org_admin"] else "pending_approval"

    db_user = models.User(name=user.name,email=str(user.email),hashed_password=hashed_password,role_id=user.role_id, organisation_id=user.organisation_id,status=user_status)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def create_user_in_organisation(db, user):
    #hash the password securely
    hashed_password = get_password_hash(user.password)

    # Get the role and organisation for names
    role = db.query(models.Role).filter(models.Role.id == uuid.UUID(user.role_id)).first()
    organisation = db.query(models.Organisations).filter(models.Organisations.id == uuid.UUID(user.organisation_id)).first()

    #check if user email already exists
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    # Determine status based on role
    role = db.query(models.Role).filter(models.Role.id == uuid.UUID(user.role_id)).first()
    user_status = "active" if role and role.role_name in ["super_admin", "org_admin"] else "pending_approval"

    db_user = models.User(name=user.email.split('@')[0], email=str(user.email), hashed_password=hashed_password,role_id=user.role_id, organisation_id=user.organisation_id, status=user_status)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)


    # Add the additional fields to the user object
    db_user.role_name = role.role_name
    db_user.organisation_name = organisation.name
    db_user.organisation_logo = organisation.logo

    return db_user


def update_user_in_organisation(db, user):
    try:
        # Find the user with user.user_id first
        user_uuid = uuid.UUID(user.user_id) if isinstance(user.user_id, str) else user.user_id
        db_user = db.query(models.User).filter(models.User.id == user_uuid).first()
        if not db_user:
            raise HTTPException(status_code=404, detail="User not found")

        # Get the current role of the user (will be used if role_id is not being updated)
        role = db.query(models.Role).filter(models.Role.id == db_user.role_id).first()

        # Update the user attributes
        if user.email is not None:
            db_user.email = str(user.email)
        if user.password is not None and user.password != "":
            # Hash the password securely
            hashed_password = get_password_hash(user.password)
            db_user.hashed_password = hashed_password
        if user.role_id is not None:
            db_user.role_id = user.role_id
            # If role_id is being updated, get the new role for the response
            role = db.query(models.Role).filter(models.Role.id == uuid.UUID(user.role_id)).first()

        # Get the organisation based on the user's organisation_id (which comes from user_id lookup)
        organisation = db.query(models.Organisations).filter(models.Organisations.id == db_user.organisation_id).first()

        # Commit the changes to the database
        db.commit()
        db.refresh(db_user)

        # Add the additional fields to the user object for the response
        db_user.role_name = role.role_name if role else None
        db_user.organisation_name = organisation.name if organisation else None
        db_user.organisation_logo = organisation.logo if organisation else None

        # Return the updated user object with all required fields
        return db_user
    except Exception as e:
        print(f"Error updating user: {e}")
        raise HTTPException(status_code=500, detail="Error updating user")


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
        if hasattr(user, 'status') and user.status is not None:
            db_user.status = user.status

        db.commit()
        db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: uuid.UUID):
    from app.repositories.answer_repository import delete_existing_evidences

    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        return False

    try:
        # Step 1: Handle History table foreign key constraints
        # Update history records where this user is referenced as initial_user_id (set to NULL - it's nullable)
        db.query(models.History).filter(models.History.initial_user_id == user_id).update(
            {models.History.initial_user_id: None}
        )

        # For history records where this user is last_user_id (not nullable), we need to handle this differently
        # We could either delete these history records or assign them to a system user
        # For now, we'll delete the history records as they're audit trails for this user's actions
        db.query(models.History).filter(models.History.last_user_id == user_id).delete()

        # Step 2: Delete assessments and their related data (answers, evidence)
        user_assessments = db.query(models.Assessment).filter(models.Assessment.user_id == user_id).all()
        for assessment in user_assessments:
            # Get all answers for this assessment
            answers = db.query(models.Answer).filter(models.Answer.assessment_id == assessment.id).all()

            # Delete evidence files and database records for each answer using the existing utility
            for answer in answers:
                delete_existing_evidences(answer_id=answer.id, db=db)

            # Delete all answers for this assessment
            db.query(models.Answer).filter(models.Answer.assessment_id == assessment.id).delete()

        # Step 3: Delete all assessments created by this user
        db.query(models.Assessment).filter(models.Assessment.user_id == user_id).delete()

        # Step 4: Check if this is the last user in the organization
        remaining_users_count = db.query(models.User).filter(
            models.User.organisation_id == db_user.organisation_id,
            models.User.id != user_id
        ).count()

        # Step 5: Delete the user
        user_organisation_id = db_user.organisation_id
        db.delete(db_user)

        # Step 6: If this was the last user, delete the organization and its frameworks
        if remaining_users_count == 0:
            # Delete organization frameworks and their related data using existing function
            from app.repositories.framework_repository import delete_framework_with_relations

            # Get all frameworks for this organization
            org_frameworks = db.query(models.Framework).filter(
                models.Framework.organisation_id == user_organisation_id
            ).all()

            # Delete each framework with its relations
            for framework in org_frameworks:
                delete_framework_with_relations(db, framework.id)

            # Delete the organization itself
            db.query(models.Organisations).filter(models.Organisations.id == user_organisation_id).delete()

        db.commit()
        return True

    except Exception as e:
        db.rollback()
        print(f"Error deleting user {user_id}: {str(e)}")
        raise e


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


def get_all_organisations(db, current_user):
    user_with_role = db.query(models.User, models.Role.role_name).join(
        models.Role, models.User.role_id == models.Role.id
    ).filter(models.User.id == current_user.id).first()

    if user_with_role.role_name == "super_admin":
        return db.query(models.Organisations).all()
    else:
        return db.query(models.Organisations).filter(
            models.Organisations.id == current_user.organisation_id
        ).all()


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


def get_all_roles(db):
    return db.query(models.Role).all()


def get_organisation_users(db, organisation_id):
    return db.query(
        models.User.id,
        models.User.email,
        models.User.role_id,
        models.User.status,
                models.Role.role_name,
        models.Organisations.id.label("organisation_id"),
        models.Organisations.name.label("organisation_name"),
        models.Organisations.logo.label("organisation_logo")
    ).join(
        models.Organisations,
        models.User.organisation_id == models.Organisations.id,
        isouter=True
    ).join(
        models.Role,
        models.User.role_id == models.Role.id,
        isouter=True
    ).filter(models.User.organisation_id == organisation_id).all()


def get_role_by_id(db: Session, role_id: str):
    return db.query(models.Role).filter(models.Role.id == uuid.UUID(role_id)).first()


def get_organisation_by_id(db: Session, organisation_id: str):
    return db.query(models.Organisations).filter(models.Organisations.id == uuid.UUID(organisation_id)).first()


def get_org_admin(db: Session, organisation_id: str):
    """Get the org_admin user for a specific organisation"""
    return db.query(models.User).join(
        models.Role, models.User.role_id == models.Role.id
    ).filter(
        models.User.organisation_id == uuid.UUID(organisation_id),
        models.Role.role_name == 'org_admin'
    ).first()


def get_all_organisations_public(db: Session):
    """Public endpoint to get all organisations for registration"""
    return db.query(models.Organisations).all()


def get_registration_roles(db: Session):
    """Get only org_admin and org_user roles for registration"""
    return db.query(models.Role).filter(
        models.Role.role_name.in_(['org_admin', 'org_user'])
    ).all()


def delete_organisation(db: Session, organisation_id: uuid.UUID):
    """Delete organization with complete cascading deletes"""
    db_organisation = db.query(models.Organisations).filter(models.Organisations.id == organisation_id).first()
    if not db_organisation:
        return False
    
    try:
        # Get all users in this organization
        org_users = db.query(models.User).filter(models.User.organisation_id == organisation_id).all()
        
        # For each user, delete their assessments and answers
        for user in org_users:
            user_assessments = db.query(models.Assessment).filter(models.Assessment.user_id == user.id).all()
            for assessment in user_assessments:
                # Delete all evidence for answers of this assessment
                answer_ids = db.query(models.Answer.id).filter(models.Answer.assessment_id == assessment.id).all()
                for answer_id_tuple in answer_ids:
                    db.query(models.Evidence).filter(models.Evidence.answer_id == answer_id_tuple[0]).delete()
                
                # Delete all answers for this assessment
                db.query(models.Answer).filter(models.Answer.assessment_id == assessment.id).delete()
            
            # Delete all assessments created by this user
            db.query(models.Assessment).filter(models.Assessment.user_id == user.id).delete()
        
        # Delete all users in this organization
        db.query(models.User).filter(models.User.organisation_id == organisation_id).delete()
        
        # Get all frameworks for this organization
        org_frameworks = db.query(models.Framework).filter(models.Framework.organisation_id == organisation_id).all()
        
        for framework in org_frameworks:
            # Delete all assessments using this framework (that weren't deleted above)
            db.query(models.Assessment).filter(models.Assessment.framework_id == framework.id).delete()
            
            # Get all chapters for this framework
            framework_chapters = db.query(models.Chapters).filter(models.Chapters.framework_id == framework.id).all()
            
            for chapter in framework_chapters:
                # Get all objectives for this chapter
                chapter_objectives = db.query(models.Objectives).filter(models.Objectives.chapter_id == chapter.id).all()
                
                for objective in chapter_objectives:
                    # Delete policy objectives relationships
                    db.query(models.PolicyObjectives).filter(models.PolicyObjectives.objective_id == objective.id).delete()
                
                # Delete all objectives in this chapter
                db.query(models.Objectives).filter(models.Objectives.chapter_id == chapter.id).delete()
            
            # Delete all chapters in this framework
            db.query(models.Chapters).filter(models.Chapters.framework_id == framework.id).delete()
            
            # Get all question IDs associated with this framework
            framework_question_ids = db.query(models.FrameworkQuestion.question_id).filter(
                models.FrameworkQuestion.framework_id == framework.id
            ).all()
            
            # Delete framework questions relationships
            db.query(models.FrameworkQuestion).filter(models.FrameworkQuestion.framework_id == framework.id).delete()
            
            # Delete the actual questions that were linked to this framework
            for question_id_tuple in framework_question_ids:
                db.query(models.Question).filter(models.Question.id == question_id_tuple[0]).delete()
        
        # Delete all frameworks in this organization
        db.query(models.Framework).filter(models.Framework.organisation_id == organisation_id).delete()
        
        # Finally delete the organization
        db.delete(db_organisation)
        db.commit()
        return True
        
    except Exception as e:
        db.rollback()
        print(f"Error deleting organisation: {e}")
        return False

def get_organisation_by_domain(db: Session, domain: str):
    """Get organization by domain"""
    return db.query(models.Organisations).filter(models.Organisations.domain == domain).first()

def get_role_by_name(db: Session, role_name: str):
    """Get role by role name"""
    return db.query(models.Role).filter(models.Role.role_name == role_name).first()

def create_organisation(db: Session, org_data: dict):
    """Create a new organization from dict data"""
    organisation = models.Organisations(**org_data)
    db.add(organisation)
    db.commit()
    db.refresh(organisation)
    return organisation

def update_user_password_hash(db: Session, user_id: uuid.UUID, hashed_password: str):
    """Update user's password hash directly"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user:
        user.hashed_password = hashed_password
        db.commit()
        db.refresh(user)
    return user

def create_user_with_hashed_password(db: Session, email: str, hashed_password: str, role_id: str, organisation_id: str, status: str = None):
    """Create user with already hashed password"""
    # Check if user email already exists
    db_user = db.query(models.User).filter(models.User.email == email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Determine status based on role - org_admin gets active, org_user gets pending_approval
    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    user_status = "active" if role and role.role_name == "org_admin" else "pending_approval"
    
    # Create user with pre-hashed password
    db_user = models.User(
        name=email.split('@')[0], 
        email=email, 
        hashed_password=hashed_password,
        role_id=role_id, 
        organisation_id=organisation_id,
        status=user_status if status is None else status
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_user_status(db: Session, user_id: uuid.UUID, new_status: str):
    """Update user status (pending_approval, active, inactive)"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.status = new_status
    db.commit()
    db.refresh(user)
    return user


def get_pending_users_for_approval(db: Session, current_user):
    """Get pending users for approval based on current user's role and organization"""
    # Get current user's role
    user_role = db.query(models.Role).filter(models.Role.id == current_user.role_id).first()
    
    if user_role.role_name == "super_admin":
        # Super admin can see all pending users
        return db.query(
            models.User.id,
            models.User.email,
            models.User.role_id,
            models.User.status,
            models.User.created_at,
            models.Role.role_name,
            models.Organisations.name.label("organisation_name")
        ).join(
            models.Role, models.User.role_id == models.Role.id
        ).join(
            models.Organisations, models.User.organisation_id == models.Organisations.id
        ).filter(models.User.status == "pending_approval").all()
    
    elif user_role.role_name == "org_admin":
        # Org admin can only see pending users from same organization
        return db.query(
            models.User.id,
            models.User.email,
            models.User.role_id,
            models.User.status,
            models.User.created_at,
            models.Role.role_name,
            models.Organisations.name.label("organisation_name")
        ).join(
            models.Role, models.User.role_id == models.Role.id
        ).join(
            models.Organisations, models.User.organisation_id == models.Organisations.id
        ).filter(
            models.User.status == "pending_approval",
            models.User.organisation_id == current_user.organisation_id
        ).all()
    
    else:
        # org_user cannot see any pending users
        return []

