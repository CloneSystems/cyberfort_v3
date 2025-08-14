# risks_repository.py
from sqlalchemy.orm import Session
import uuid
import logging
from app.models import models
from app.dtos import schemas

logger = logging.getLogger(__name__)

# Risk CRUD operations
def get_risk(db: Session, risk_id: uuid.UUID, current_user: schemas.UserBase = None):
    try:
        query = db.query(models.Risks).filter(models.Risks.id == risk_id)
        
        # Filter by organization for non-super_admin users
        if current_user and current_user.role_name != "super_admin":
            query = query.filter(models.Risks.organisation_id == current_user.organisation_id)
        
        return query.first()
    except Exception as e:
        logger.error(f"Error getting risk with ID {risk_id}: {str(e)}")
        return None

def get_risks(db: Session, current_user: schemas.UserBase = None, skip: int = 0, limit: int = 100):
    try:
        query = db.query(models.Risks)
        
        # Filter by organization for non-super_admin users
        if current_user and current_user.role_name != "super_admin":
            query = query.filter(models.Risks.organisation_id == current_user.organisation_id)
        
        risks = query.offset(skip).limit(limit).all()

        # Enhance risks with related information
        for risk in risks:
            try:
                # Get organization name
                organization = db.query(models.Organisations).filter(models.Organisations.id == risk.organisation_id).first()
                if organization:
                    risk.organisation_name = organization.name

                # Get product type
                product_type = db.query(models.ProductTypes).filter(models.ProductTypes.id == risk.product_type_id).first()
                if product_type:
                    risk.product_type = product_type.name

                # Get risk severity
                risk_severity = db.query(models.RiskSeverity).filter(models.RiskSeverity.id == risk.risk_severity_id).first()
                if risk_severity:
                    risk.risk_severity = risk_severity.risk_severity_name

                # Get risk status
                risk_status = db.query(models.RiskStatuses).filter(models.RiskStatuses.id == risk.risk_status_id).first()
                if risk_status:
                    risk.risk_status = risk_status.risk_status_name
            except Exception as e:
                logger.error(f"Error enhancing risk with ID {risk.id}: {str(e)}")
                # Continue with next risk even if there's an error with one

        return risks
    except Exception as e:
        logger.error(f"Error getting risks: {str(e)}")
        return []

def create_risk(db: Session, risk: dict, current_user: schemas.UserBase = None):
    try:
        db_risk = models.Risks(
            product_type_id=uuid.UUID(risk["product_type_id"]) if risk["product_type_id"] else None,
            risk_category_name=risk["risk_category_name"],
            risk_category_description=risk["risk_category_description"],
            risk_potential_impact=risk["risk_potential_impact"],
            risk_control=risk["risk_control"],
            likelihood=uuid.UUID(risk["likelihood"]),
            residual_risk=uuid.UUID(risk["residual_risk"]),
            risk_severity_id=uuid.UUID(risk["risk_severity_id"]),
            risk_status_id=uuid.UUID(risk["risk_status_id"]),
            organisation_id=current_user.organisation_id if current_user else None
        )
        db.add(db_risk)
        db.commit()
        db.refresh(db_risk)
        return db_risk
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating risk: {str(e)}")
        return None

def update_risk(db: Session, risk_id: uuid.UUID, risk: dict, current_user: schemas.UserBase = None):
    try:
        db_risk = get_risk(db, risk_id, current_user)
        if db_risk:
            db_risk.product_type_id = uuid.UUID(risk["product_type_id"]) if risk["product_type_id"] else None
            db_risk.risk_category_name = risk["risk_category_name"]
            db_risk.risk_category_description = risk["risk_category_description"]
            db_risk.risk_potential_impact = risk["risk_potential_impact"]
            db_risk.risk_control = risk["risk_control"]
            db_risk.likelihood = uuid.UUID(risk["likelihood"])
            db_risk.residual_risk = uuid.UUID(risk["residual_risk"])
            db_risk.risk_severity_id = uuid.UUID(risk["risk_severity_id"])
            db_risk.risk_status_id = uuid.UUID(risk["risk_status_id"])
            db.commit()
            db.refresh(db_risk)
        return db_risk
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating risk with ID {risk_id}: {str(e)}")
        return None

def delete_risk(db: Session, risk_id: uuid.UUID, current_user: schemas.UserBase = None):
    try:
        db_risk = get_risk(db, risk_id, current_user)
        if db_risk:
            db.delete(db_risk)
            db.commit()
        return db_risk
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting risk with ID {risk_id}: {str(e)}")
        return None

# Risk Category CRUD operations
def get_risk_category(db: Session, category_id: uuid.UUID):
    try:
        return db.query(models.RiskCategories).filter(models.RiskCategories.id == category_id).first()
    except Exception as e:
        logger.error(f"Error getting risk category with ID {category_id}: {str(e)}")
        return None

def get_risk_categories(db: Session, product_type_id: uuid.UUID = None, skip: int = 0, limit: int = 100):
    try:
        query = db.query(models.RiskCategories)
        if product_type_id:
            query = query.filter(models.RiskCategories.product_type_id == product_type_id)
        return query.offset(skip).limit(limit).all()
    except Exception as e:
        logger.error(f"Error getting risk categories: {str(e)}")
        return []

# Risk Severity CRUD operations
def get_risk_severity(db: Session, severity_id: uuid.UUID):
    try:
        return db.query(models.RiskSeverity).filter(models.RiskSeverity.id == severity_id).first()
    except Exception as e:
        logger.error(f"Error getting risk severity with ID {severity_id}: {str(e)}")
        return None

def get_risk_severities(db: Session, skip: int = 0, limit: int = 100):
    try:
        return db.query(models.RiskSeverity).offset(skip).limit(limit).all()
    except Exception as e:
        logger.error(f"Error getting risk severities: {str(e)}")
        return []

# Risk Status CRUD operations
def get_risk_status(db: Session, status_id: uuid.UUID):
    try:
        return db.query(models.RiskStatuses).filter(models.RiskStatuses.id == status_id).first()
    except Exception as e:
        logger.error(f"Error getting risk status with ID {status_id}: {str(e)}")
        return None

def get_risk_statuses(db: Session, skip: int = 0, limit: int = 100):
    try:
        return db.query(models.RiskStatuses).offset(skip).limit(limit).all()
    except Exception as e:
        logger.error(f"Error getting risk statuses: {str(e)}")
        return []
