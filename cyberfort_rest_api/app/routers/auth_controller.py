# routers/auth_router.py
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from ..database.database import get_db
from ..services.auth_service import authenticate_user, create_access_token, Token, ACCESS_TOKEN_EXPIRE_MINUTES
from ..repositories import user_repository
from ..dtos import schemas

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(),db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Incorrect email or password",headers={"WWW-Authenticate": "Bearer"},)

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
            organisation_id=user_data.organisation_id,
            is_active=True
        )
        
        created_user = user_repository.create_user_in_organisation(db=db, user=user_create_data)
        
        # Convert UUIDs to strings for response
        response_data = {
            "id": str(created_user.id),
            "email": str(created_user.email),
            "role_id": str(created_user.role_id),
            "organisation_id": str(created_user.organisation_id),
            "is_active": created_user.is_active,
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