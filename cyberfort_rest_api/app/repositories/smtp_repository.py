from sqlalchemy.orm import Session
from app.models import models
from typing import Optional
import uuid

def get_active_smtp_config(db: Session) -> Optional[models.SMTPConfiguration]:
    """Get the active SMTP configuration"""
    return db.query(models.SMTPConfiguration).filter(
        models.SMTPConfiguration.is_active == True
    ).first()

def create_smtp_config(db: Session, smtp_config_data: dict) -> models.SMTPConfiguration:
    """Create a new SMTP configuration and deactivate any existing ones"""
    # Deactivate all existing configs
    db.query(models.SMTPConfiguration).update({models.SMTPConfiguration.is_active: False})
    
    # Create new config
    smtp_config = models.SMTPConfiguration(**smtp_config_data)
    smtp_config.is_active = True
    
    db.add(smtp_config)
    db.commit()
    db.refresh(smtp_config)
    
    return smtp_config

def update_smtp_config(db: Session, config_id: uuid.UUID, smtp_config_data: dict) -> Optional[models.SMTPConfiguration]:
    """Update an existing SMTP configuration"""
    smtp_config = db.query(models.SMTPConfiguration).filter(
        models.SMTPConfiguration.id == config_id
    ).first()
    
    if smtp_config:
        for key, value in smtp_config_data.items():
            setattr(smtp_config, key, value)
        
        db.commit()
        db.refresh(smtp_config)
    
    return smtp_config