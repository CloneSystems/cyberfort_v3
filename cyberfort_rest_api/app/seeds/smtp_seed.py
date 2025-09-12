# app/seeds/smtp_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models
from app.repositories import smtp_repository

logger = logging.getLogger(__name__)


class SmtpSeed(BaseSeed):
    """Seed default SMTP configuration"""

    def seed(self) -> dict:
        logger.info("Creating default SMTP configuration...")

        # Check if SMTP configuration already exists
        existing_smtp = smtp_repository.get_active_smtp_config(self.db)
        
        if not existing_smtp:
            # Create default SMTP configuration
            smtp_data = {
                "smtp_server": "smtp.gmail.com",
                "smtp_port": 587,
                "username": "miaritisnestor@gmail.com", 
                "password": "gyve dotr eyap nzdj",
                "use_tls": True,
                "is_active": True
            }
            
            created_smtp = smtp_repository.create_smtp_config(self.db, smtp_data)
            logger.info(f"Created default SMTP configuration with server: {created_smtp.smtp_server}")
            return {"smtp": created_smtp}
        else:
            logger.info(f"SMTP configuration already exists with server: {existing_smtp.smtp_server}")
            return {"smtp": existing_smtp}