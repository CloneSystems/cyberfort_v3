# routers/auth_router.py
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from passlib.context import CryptContext
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging
import random
import string

from ..database.database import get_db
from ..services.auth_service import authenticate_user, create_access_token, Token, ACCESS_TOKEN_EXPIRE_MINUTES
from ..services.security_service import get_password_hash
from ..repositories import user_repository, user_verification_repository, smtp_repository
from ..config.environment import get_api_base_url, get_environment_name
from ..dtos import schemas

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(),db: Session = Depends(get_db)):
    auth_result = authenticate_user(db, form_data.username, form_data.password)

    # Handle different authentication scenarios
    if auth_result["status"] == "user_not_found" or auth_result["status"] == "invalid_password":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    elif auth_result["status"] == "user_not_approved":
        user_status = auth_result.get("user_status", "pending_approval")
        if user_status == "pending_approval":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is pending approval. Please wait for administrator approval before logging in."
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Account is not active (Status: {user_status}). Please contact administrator."
            )
    elif auth_result["status"] != "success":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = auth_result["user"]
    # Create token data with user email as subject and role
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(data={"sub": user.email, "role": user.role_name},expires_delta=access_token_expires)

    return {"access_token": access_token, "token_type": "bearer", "role": user.role_name}

@router.get("/organisations", response_model=list[schemas.OrganisationResponse])
def get_organisations_for_registration(db: Session = Depends(get_db)):
    """Public endpoint to get all organisations for registration purposes"""
    try:
        organisations = user_repository.get_all_organisations_public(db)
        return organisations
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching organisations: {str(e)}"
        )

@router.get("/roles", response_model=list[schemas.RoleResponse])
def get_roles_for_registration(db: Session = Depends(get_db)):
    """Public endpoint to get org_admin and org_user roles for registration purposes"""
    try:
        roles = user_repository.get_registration_roles(db)
        return roles
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching roles: {str(e)}"
        )

@router.post("/check-org-admin")
def check_org_admin_exists(request: schemas.OnlyIdInStringFormat, db: Session = Depends(get_db)):
    """Public endpoint to check if an organisation already has an admin"""
    try:
        existing_admin = user_repository.get_org_admin(db, request.id)
        return {"has_admin": existing_admin is not None}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while checking org admin: {str(e)}"
        )

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: schemas.UserRegistration, db: Session = Depends(get_db)):
    try:
        # Check if email already exists
        db_user = user_repository.get_user_by_email(db, email=str(user_data.email))
        if db_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Check if role is valid (only org_admin and org_user allowed for registration)
        role = user_repository.get_role_by_id(db, user_data.role_id)
        if not role or role.role_name not in ['org_admin', 'org_user']:
            raise HTTPException(status_code=400, detail="Invalid role for registration")
        
        # Check if organisation exists
        organisation = user_repository.get_organisation_by_id(db, user_data.organisation_id)
        if not organisation:
            raise HTTPException(status_code=400, detail="Organisation not found")
        
        # If role is org_admin, check if org already has an admin
        if role.role_name == 'org_admin':
            existing_admin = user_repository.get_org_admin(db, user_data.organisation_id)
            if existing_admin:
                raise HTTPException(status_code=400, detail="Organisation already has an admin")
        
        # Create user with proper schema
        user_create_data = schemas.UserCreateInOrganisation(
            email=user_data.email,
            password=user_data.password,
            role_id=user_data.role_id,
            organisation_id=user_data.organisation_id
        )
        
        created_user = user_repository.create_user_in_organisation(db=db, user=user_create_data)
        
        # Convert UUIDs to strings for response
        response_data = {
            "id": str(created_user.id),
            "email": str(created_user.email),
            "role_id": str(created_user.role_id),
            "organisation_id": str(created_user.organisation_id),
            "status": created_user.status,
            "created_at": created_user.created_at,
            "updated_at": created_user.updated_at
        }
        return response_data
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during registration: {str(e)}"
        )

@router.post("/register-with-verification", status_code=status.HTTP_201_CREATED)
def register_user_with_verification(user_data: schemas.UserVerificationRegistration, db: Session = Depends(get_db)):
    """Register a new user with email verification"""
    try:
        # Check if email already exists in users table
        db_user = user_repository.get_user_by_email(db, email=str(user_data.email))
        if db_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Check if there's already a pending verification for this email
        existing_verification = user_verification_repository.get_verification_by_email(db, str(user_data.email))
        if existing_verification:
            raise HTTPException(status_code=400, detail="Verification email already sent. Please check your email or wait for it to expire.")
        
        # Hash the password using the same security service used throughout the app
        hashed_password = get_password_hash(user_data.password)
        
        # Create verification record
        verification = user_verification_repository.create_user_verification(
            db=db,
            email=str(user_data.email),
            hashed_password=hashed_password,
            expiry_hours=24
        )
        
        # Send verification email
        send_verification_email(db, str(user_data.email), str(verification.verification_key))
        
        return {"message": "Registration initiated. Please check your email for verification link."}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in registration with verification: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during registration: {str(e)}"
        )

def send_verification_email(db: Session, email: str, verification_key: str):
    """Send verification email to user"""
    try:
        # Get SMTP configuration
        smtp_config = smtp_repository.get_active_smtp_config(db)
        if not smtp_config:
            raise HTTPException(status_code=500, detail="SMTP not configured. Please contact administrator.")
        
        # Create verification URL using automatic environment detection
        api_base_url = get_api_base_url()
        verification_url = f"{api_base_url}/auth/verify-email?key={verification_key}"

        logger.info(f"Sending verification email to {email} from {get_environment_name()} environment with URL: {api_base_url}")
        
        # Create email message
        message = MIMEMultipart()
        message["From"] = smtp_config.username
        message["To"] = email
        message["Subject"] = "CyberFort Account Verification"
        
        # Email body with HTML
        body = f"""
        <html>
        <body>
        <h2>Welcome to CyberFort!</h2>
        <p>Thank you for registering with CyberFort. Please click the link below to verify your email address and complete your registration:</p>
        <p><a href="{verification_url}" style="background-color: #1890ff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email Address</a></p>
        <p>Or copy and paste this link into your browser:</p>
        <p>{verification_url}</p>
        <p><strong>This verification link will expire in 24 hours.</strong></p>
        <hr>
        <p><small>If you did not request this registration, please ignore this email.</small></p>
        </body>
        </html>
        """
        
        message.attach(MIMEText(body, "html"))
        
        # Send email
        server = smtplib.SMTP(smtp_config.smtp_server, smtp_config.smtp_port)
        if smtp_config.use_tls:
            server.starttls()
        server.login(smtp_config.username, smtp_config.password)
        
        text = message.as_string()
        server.sendmail(smtp_config.username, email, text)
        server.quit()
        
    except Exception as e:
        logger.error(f"Error sending verification email: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to send verification email. Please contact administrator.")

@router.get("/verify-email")
def verify_email(key: str, db: Session = Depends(get_db)):
    """Verify email address and complete user registration"""
    try:
        # Get verification record
        verification = user_verification_repository.get_verification_by_key(db, key)
        if not verification:
            raise HTTPException(status_code=400, detail="Invalid or expired verification link")
        
        # Extract domain from email to determine organization
        email = verification.email
        email_domain = email.split('@')[1].lower()
        org_name = email_domain.split('.')[0]  # e.g., mycompany from mycompany.com
        
        # Check if organization with this domain already exists
        existing_org = user_repository.get_organisation_by_domain(db, email_domain)
        
        if existing_org:
            # Organization exists, user gets org_user role
            organisation_id = existing_org.id
            role = user_repository.get_role_by_name(db, "org_user")
        else:
            # First user from this domain, create organization and make them org_admin
            org_data = {
                "name": org_name,
                "domain": email_domain
            }
            organisation = user_repository.create_organisation(db, org_data)
            organisation_id = organisation.id
            role = user_repository.get_role_by_name(db, "org_admin")
        
        if not role:
            raise HTTPException(status_code=500, detail="Role configuration error")
        
        # Create user with pre-hashed password
        created_user = user_repository.create_user_with_hashed_password(
            db=db,
            email=email,
            hashed_password=verification.hashed_password,
            role_id=str(role.id),
            organisation_id=str(organisation_id)
        )
        
        # Delete the verification record
        user_verification_repository.delete_verification(db, verification.id)
        
        # Return success response (could be an HTML page or redirect)
        return {
            "message": "Email verified successfully! Your account has been created. You can now login.",
            "email": email,
            "organization": org_name,
            "role": role.role_name
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in email verification: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during verification: {str(e)}"
        )

@router.post("/resend-verification", status_code=status.HTTP_200_OK)
def resend_verification_email(request: schemas.ResendVerificationRequest, db: Session = Depends(get_db)):
    """Resend verification email for existing pending verification"""
    try:
        # Check if user already exists in users table
        db_user = user_repository.get_user_by_email(db, email=str(request.email))
        if db_user:
            raise HTTPException(status_code=400, detail="Email already registered and verified. Please try logging in.")

        # Check if there's a pending verification for this email
        existing_verification = user_verification_repository.get_verification_by_email(db, str(request.email))
        if not existing_verification:
            raise HTTPException(status_code=400, detail="No pending verification found for this email. Please register first.")

        # Update the expiration time to give user more time
        user_verification_repository.update_verification_expiration(db, existing_verification.id, expiry_hours=24)

        # Resend verification email with the same verification key
        send_verification_email(db, str(request.email), str(existing_verification.verification_key))

        return {"message": "Verification email has been resent successfully. Please check your email."}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in resend verification: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while resending verification email: {str(e)}"
        )

def generate_temporary_password(length: int = 10) -> str:
    """Generate a secure temporary password"""
    # Mix of uppercase, lowercase, digits, and symbols
    characters = string.ascii_uppercase + string.ascii_lowercase + string.digits + "!@#$%&"

    # Ensure at least one character from each category
    password = [
        random.choice(string.ascii_uppercase),
        random.choice(string.ascii_lowercase),
        random.choice(string.digits),
        random.choice("!@#$%&")
    ]

    # Fill the rest randomly
    for _ in range(length - 4):
        password.append(random.choice(characters))

    # Shuffle the password
    random.shuffle(password)
    return ''.join(password)

def send_temporary_password_email(db: Session, email: str, temporary_password: str):
    """Send temporary password email to user"""
    try:
        # Get SMTP configuration
        smtp_config = smtp_repository.get_active_smtp_config(db)
        if not smtp_config:
            raise HTTPException(status_code=500, detail="SMTP not configured. Please contact administrator.")

        logger.info(f"Sending temporary password email to {email}")

        # Create email message
        message = MIMEMultipart()
        message["From"] = smtp_config.username
        message["To"] = email
        message["Subject"] = "CyberFort - Temporary Password"

        # Email body with HTML
        body = f"""
        <html>
        <body>
        <h2>CyberFort Password Reset</h2>
        <p>You have requested a password reset for your CyberFort account.</p>
        <p><strong>Your temporary password is:</strong></p>
        <p style="background-color: #f0f0f0; padding: 15px; font-family: monospace; font-size: 18px; border-radius: 5px; letter-spacing: 2px;">
            <strong>{temporary_password}</strong>
        </p>
        <p><strong>Next steps:</strong></p>
        <ol>
            <li>Log in to CyberFort using this temporary password</li>
            <li>For security, we recommend changing this password in your account settings</li>
        </ol>
        <p><em>This temporary password will work immediately and does not expire.</em></p>
        <hr>
        <p><small>If you did not request this password reset, please contact your administrator immediately.</small></p>
        </body>
        </html>
        """

        message.attach(MIMEText(body, "html"))

        # Send email
        server = smtplib.SMTP(smtp_config.smtp_server, smtp_config.smtp_port)
        if smtp_config.use_tls:
            server.starttls()
        server.login(smtp_config.username, smtp_config.password)

        text = message.as_string()
        server.sendmail(smtp_config.username, email, text)
        server.quit()

    except Exception as e:
        logger.error(f"Error sending temporary password email: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to send temporary password email. Please contact administrator.")

@router.post("/forgot-password", status_code=status.HTTP_200_OK)
def forgot_password(request: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Send temporary password to user's email for password reset"""
    try:
        # Check if user exists and is active
        db_user = user_repository.get_user_by_email(db, email=str(request.email))
        if not db_user:
            # For security, don't reveal if email exists or not
            return {"message": "If the email address exists in our system, a temporary password has been sent."}

        # Only allow password reset for active users (approved accounts)
        if db_user.status != "active":
            return {"message": "If the email address exists in our system, a temporary password has been sent."}

        # Generate temporary password
        temporary_password = generate_temporary_password()

        # Update user password in database
        hashed_temp_password = get_password_hash(temporary_password)
        import uuid
        updated_user = user_repository.update_user_password_hash(db, uuid.UUID(str(db_user.id)), hashed_temp_password)

        if not updated_user:
            raise HTTPException(status_code=500, detail="Failed to update password. Please try again.")

        # Send temporary password via email
        send_temporary_password_email(db, str(request.email), temporary_password)

        return {"message": "If the email address exists in our system, a temporary password has been sent."}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in forgot password: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing password reset request."
        )