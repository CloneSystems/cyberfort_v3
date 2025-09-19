from sqlalchemy.orm import Session
from sqlalchemy import func, case, literal
import uuid
from app.models import models
from app.dtos import schemas

# Helper function to check if an assessment is completed
def is_assessment_completed(db: Session, assessment_id: uuid.UUID):
    """
    Check if an assessment is completed based on its answers.
    An assessment is considered completed if all answers have non-null values.
    """
    # Count total answers for the assessment
    total_answers = db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).count()

    # Count non-null answer values
    answered_count = db.query(models.Answer).filter(
        models.Answer.assessment_id == assessment_id,
        models.Answer.value.isnot(None)
    ).count()

    # Assessment is completed if all answers have values
    return total_answers > 0 and answered_count == total_answers

# Helper function to calculate assessment progress
def calculate_assessment_progress(db: Session, assessment_id: uuid.UUID):
    """
    Calculate the progress of an assessment based on its answers.
    Progress is calculated as (total not null answer values) / (total assessment answers).
    Returns a float between 0 and 1, or 0 if there are no answers.
    """
    # Count total answers for the assessment
    total_answers = db.query(models.Answer).filter(models.Answer.assessment_id == assessment_id).count()

    # Count non-null answer values
    answered_count = db.query(models.Answer).filter(
        models.Answer.assessment_id == assessment_id,
        models.Answer.value.isnot(None)
    ).count()

    # Calculate progress (avoid division by zero)
    if total_answers > 0:
        return (answered_count / total_answers)*100
    else:
        return 0

# Dashboard metrics
def get_dashboard_metrics(db: Session, current_user: schemas.UserBase):
    """
    Get dashboard metrics including total assessments, completed assessments, and compliance frameworks.
    Filters data based on user's role and organization.
    """
    # Base query for assessments
    assessments_query = db.query(models.Assessment)
    # Base query for frameworks
    frameworks_query = db.query(models.Framework)

    # Apply role-based filtering
    if current_user.role_name != "super_admin":
        # For org_admin and org_user, only show data from their organization
        assessments_query = assessments_query.join(
            models.User, 
            models.Assessment.user_id == models.User.id
        ).filter(models.User.organisation_id == current_user.organisation_id)

        frameworks_query = frameworks_query.filter(
            models.Framework.organisation_id == current_user.organisation_id
        )

    # For org_user, only show their own assessments
    if current_user.role_name == "org_user":
        assessments_query = assessments_query.filter(
            models.Assessment.user_id == current_user.id
        )

    # Count total assessments
    total_assessments = assessments_query.count()

    # Get all assessments
    assessments = assessments_query.all()

    # Count completed assessments
    completed_assessments = 0
    for assessment in assessments:
        if is_assessment_completed(db, assessment.id):
            completed_assessments += 1

    # Count compliance frameworks
    compliance_frameworks = frameworks_query.count()

    return {
        "totalAssessments": total_assessments,
        "completedAssessments": completed_assessments,
        "complianceFrameworks": compliance_frameworks
    }

# Pie chart data
def get_pie_chart_data(db: Session, current_user: schemas.UserBase):
    """
    Get pie chart data showing the count of in-progress and completed assessments.
    Filters data based on user's role and organization.
    """
    # Base query for assessments
    assessments_query = db.query(models.Assessment)

    # Apply role-based filtering
    if current_user.role_name != "super_admin":
        # For org_admin and org_user, only show data from their organization
        assessments_query = assessments_query.join(
            models.User, 
            models.Assessment.user_id == models.User.id
        ).filter(models.User.organisation_id == current_user.organisation_id)

    # For org_user, only show their own assessments
    if current_user.role_name == "org_user":
        assessments_query = assessments_query.filter(
            models.Assessment.user_id == current_user.id
        )

    # Get all assessments
    assessments = assessments_query.all()

    # Count in-progress and completed assessments
    in_progress = 0
    completed = 0
    for assessment in assessments:
        if is_assessment_completed(db, assessment.id):
            completed += 1
        else:
            in_progress += 1

    return {
        "inProgress": in_progress,
        "completed": completed
    }

# Frameworks
def get_dashboard_frameworks(db: Session, current_user: schemas.UserBase, skip: int = 0, limit: int = 100):
    """
    Get frameworks for the dashboard.
    Only returns initially seeded frameworks (like CRA) to avoid confusion with org-specific frameworks.
    """
    # Get the Clone Systems organization ID (the initial seeded organization)
    clone_systems_org = db.query(models.Organisations).filter(
        models.Organisations.name == "Clone Systems"
    ).first()

    if not clone_systems_org:
        # Fallback: if Clone Systems doesn't exist, return empty list
        return []

    # Only return frameworks from the initial seeded organization
    query = db.query(models.Framework).filter(
        models.Framework.organisation_id == clone_systems_org.id
    )

    frameworks = query.offset(skip).limit(limit).all()

    # Convert to the format expected by the frontend
    result = []
    for framework in frameworks:
        result.append({
            "id": str(framework.id),
            "name": framework.name,
            "description": framework.description
        })

    return result

# Assessments
def get_dashboard_assessments(db: Session, current_user: schemas.UserBase, skip: int = 0, limit: int = 100):
    """
    Get assessments for the dashboard.
    Filters based on user's role and organization.
    """
    # Base query for assessments with joins to get related data
    query = db.query(
        models.Assessment,
        models.Framework.name.label("framework_name"),
        models.User.email.label("user_email"),
        models.AssessmentType.type_name.label("assessment_type_name"),
        models.Organisations.name.label("organisation_name")
    ).join(
        models.Framework,
        models.Assessment.framework_id == models.Framework.id
    ).join(
        models.User,
        models.Assessment.user_id == models.User.id
    ).join(
        models.AssessmentType,
        models.Assessment.assessment_type_id == models.AssessmentType.id
    ).join(
        models.Organisations,
        models.User.organisation_id == models.Organisations.id
    )

    # Apply role-based filtering
    if current_user.role_name == "super_admin":
        # Super admin can see all assessments
        pass
    elif current_user.role_name == "org_admin":
        # Org admin can see all assessments in their organization
        query = query.filter(models.User.organisation_id == current_user.organisation_id)
    else:
        # Regular users can only see their own assessments
        query = query.filter(models.Assessment.user_id == current_user.id)

    # Execute query with pagination
    results = query.offset(skip).limit(limit).all()

    # Convert to the format expected by the frontend
    assessments = []
    for assessment, framework_name, user_email, assessment_type_name, organisation_name in results:
        # Check if assessment is completed
        completed = is_assessment_completed(db, assessment.id)

        # Calculate progress
        progress = calculate_assessment_progress(db, assessment.id)

        assessments.append({
            "id": str(assessment.id),
            "name": assessment.name,
            "framework": framework_name,
            "framework_id": str(assessment.framework_id),
            "user": user_email,
            "user_id": str(assessment.user_id),
            "assessment_type": assessment_type_name,
            "completed": completed,
            "progress": progress,
            "organisation": organisation_name
        })

    return assessments
