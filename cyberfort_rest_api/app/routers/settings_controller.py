from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from sqlalchemy.orm import Session
import logging

from app.database.database import get_db
from app.repositories import smtp_repository
from app.models import models

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/settings", tags=["Settings"])

class SMTPConfig(BaseModel):
    smtp_server: str
    smtp_port: int
    username: str
    password: str
    use_tls: bool = True

class EmailTestRequest(BaseModel):
    recipient_email: EmailStr

def load_smtp_config(db: Session) -> SMTPConfig | None:
    """Load SMTP configuration from database."""
    try:
        config = smtp_repository.get_active_smtp_config(db)
        if config:
            return SMTPConfig(
                smtp_server=config.smtp_server,
                smtp_port=config.smtp_port,
                username=config.username,
                password=config.password,
                use_tls=config.use_tls
            )
    except Exception as e:
        logger.error(f"Error loading SMTP config: {str(e)}")
    return None

def save_smtp_config(db: Session, config: SMTPConfig) -> None:
    """Save SMTP configuration to database."""
    try:
        config_data = config.dict()
        smtp_repository.create_smtp_config(db, config_data)
    except Exception as e:
        logger.error(f"Error saving SMTP config: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to save SMTP configuration")

@router.post("/smtp-config")
async def save_smtp_configuration(config: SMTPConfig, db: Session = Depends(get_db)):
    """Save SMTP configuration."""
    try:
        # Sanitize input to remove non-ASCII characters like non-breaking spaces
        config.smtp_server = config.smtp_server.strip().replace('\xa0', ' ')
        config.username = config.username.strip().replace('\xa0', ' ')
        config.password = config.password.strip().replace('\xa0', '')
        
        # Test the SMTP configuration before saving
        server = smtplib.SMTP(config.smtp_server, config.smtp_port)
        if config.use_tls:
            server.starttls()
        server.login(config.username, config.password)
        server.quit()
        
        # If successful, save the configuration
        save_smtp_config(db, config)
        
        return {"message": "SMTP configuration saved successfully"}
    except smtplib.SMTPAuthenticationError:
        raise HTTPException(status_code=400, detail="SMTP authentication failed. Please check your username and password.")
    except smtplib.SMTPConnectError:
        raise HTTPException(status_code=400, detail="Could not connect to SMTP server. Please check server and port.")
    except Exception as e:
        logger.error(f"Error saving SMTP config: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to save SMTP configuration: {str(e)}")

@router.get("/smtp-config")
async def get_smtp_configuration(db: Session = Depends(get_db)):
    """Get current SMTP configuration (without password)."""
    config = load_smtp_config(db)
    if config:
        # Return config without password for security
        config_dict = config.dict()
        config_dict.pop('password', None)
        return config_dict
    return {"message": "No SMTP configuration found"}

@router.post("/test-email")
async def send_test_email(request: EmailTestRequest, db: Session = Depends(get_db)):
    """Send a test email using the configured SMTP settings."""
    config = load_smtp_config(db)
    if not config:
        raise HTTPException(status_code=400, detail="SMTP configuration not found. Please configure SMTP settings first.")
    
    try:
        # Create message
        message = MIMEMultipart()
        message["From"] = config.username
        message["To"] = request.recipient_email
        message["Subject"] = "CyberFort SMTP Configuration Test"
        
        # Email body
        body = """
        <html>
        <body>
        <h2>CyberFort SMTP Test Email</h2>
        <p>This is a test email sent from your CyberFort application.</p>
        <p>If you received this email, your SMTP configuration is working correctly!</p>
        <hr>
        <p><small>This email was sent automatically from your CyberFort system.</small></p>
        </body>
        </html>
        """
        
        message.attach(MIMEText(body, "html"))
        
        # Connect to server and send email
        server = smtplib.SMTP(config.smtp_server, config.smtp_port)
        if config.use_tls:
            server.starttls()
        server.login(config.username, config.password)
        
        text = message.as_string()
        server.sendmail(config.username, request.recipient_email, text)
        server.quit()
        
        return {"message": f"Test email sent successfully to {request.recipient_email}"}
        
    except smtplib.SMTPAuthenticationError:
        raise HTTPException(status_code=400, detail="SMTP authentication failed. Please check your SMTP configuration.")
    except smtplib.SMTPRecipientsRefused:
        raise HTTPException(status_code=400, detail="Recipient email address was refused by the server.")
    except smtplib.SMTPConnectError:
        raise HTTPException(status_code=400, detail="Could not connect to SMTP server. Please check your SMTP configuration.")
    except Exception as e:
        logger.error(f"Error sending test email: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to send test email: {str(e)}")