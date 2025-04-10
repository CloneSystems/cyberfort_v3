# main.py
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import EmailStr
from pydantic.v1 import EmailStr

from app.dtos import schemas
from app.models import models
from app.database.database import Base, engine, get_db
from app.repositories import user_repository
from app.routers import users_controller, frameworks_controller, questions_controller, assessments_controller, answers_controller, auth_controller
import logging
from sqlalchemy import inspect
import os
from dotenv import load_dotenv

from app.services.security_service import get_password_hash

logger = logging.getLogger(__name__)

# Log the tables that will be created
metadata = Base.metadata
logger.info(f"Attempting to create the following tables: {', '.join(metadata.tables.keys())}")

# Create tables
Base.metadata.create_all(bind=engine)

# Verify which tables were created
inspector = inspect(engine)
tables = inspector.get_table_names()
logger.info(f"Tables in database: {', '.join(tables)}")

# Get the directory of the current file (main.py)
current_dir = Path(__file__).parent

# Path to the .env file (assuming it's in the app directory)
env_path = current_dir / ".env"

# Load environment variables with specific path
load_dotenv(dotenv_path=env_path)

# Get admin credentials from environment or config
admin_email = EmailStr(os.getenv("ADMIN_EMAIL", "admin@clone-systems.com"))
admin_password = os.getenv("ADMIN_PASSWORD", "admin")  # Always provide a default value

# Check if admin password is set
if not admin_password:
    logger.warning("ADMIN_PASSWORD environment variable is not set. Using DEFAULT password. Consider setting a secure password in production.")

# Create the super admin only for the first time.
db = next(get_db())  # Ensure get_db() is properly iterated to retrieve the session
try:
    db_user = user_repository.get_user_by_email(db, email="admin@clone-systems.com")
    if not db_user:
        super_admin = schemas.UserCreate(name="Super Admin",email=admin_email,password=admin_password,role="admin",is_active=True)
        user_repository.create_user(db, user=super_admin)
        logger.info(f"Super Admin user created with email: {admin_email}")
    else:
        logger.info("Super Admin user already exists, skipping creation")
except Exception as e:
    logger.error(f"Error creating Super Admin user: {str(e)}")
finally:
    db.close()


#Start FastAPI ,middleware, routers
app = FastAPI(title="Compliance Assessment API",description="API for managing assessments, frameworks, and questions",version="1.0.0")

# CORS middleware setup
app.add_middleware(CORSMiddleware,allow_origins=["*"], allow_credentials=True,allow_methods=["*"], allow_headers=["*"], )

# Add routers to the application
app.include_router(users_controller.router)
app.include_router(auth_controller.router)

app.include_router(frameworks_controller.router)
app.include_router(questions_controller.router)
app.include_router(assessments_controller.router)
app.include_router(answers_controller.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the Compliance Assessment API",
        "docs": "/docs",
        "version": "1.0.0"
    }
