# main.py
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine, get_db
from app.routers import users_controller, frameworks_controller, questions_controller, assessments_controller, answers_controller, auth_controller, objectives_controller, products_controller, risks_controller, policies_controller, home_controller, assessment_types_controller, settings_controller, admin_controller, history_controller
from app.seeds import SeedManager
from app.config.environment import get_api_base_url, get_environment_name
import logging
from sqlalchemy import inspect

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

# Run database seeds
db = next(get_db())
try:
    seed_manager = SeedManager(db)
    seed_manager.run_all_seeds()
except Exception as e:
    logger.error(f"Error during database seeding: {str(e)}")
finally:
    db.close()

# Start FastAPI, middleware, routers
app = FastAPI(
    title="Compliance Assessment API",
    description="API for managing assessments, frameworks, and questions",
    version="1.0.0"
)

# CORS middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"]
)

# Add routers to the application
app.include_router(users_controller.router)
app.include_router(auth_controller.router)
app.include_router(admin_controller.router)
app.include_router(frameworks_controller.router)
app.include_router(questions_controller.router)
app.include_router(assessments_controller.router)
app.include_router(answers_controller.router)
app.include_router(objectives_controller.router)
app.include_router(products_controller.router)
app.include_router(risks_controller.router)
app.include_router(policies_controller.router)
app.include_router(home_controller.router)
app.include_router(assessment_types_controller.router)
app.include_router(settings_controller.router)
app.include_router(history_controller.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the Compliance Assessment API",
        "docs": "/docs",
        "version": "1.0.0",
        "environment": get_environment_name(),
        "api_base_url": get_api_base_url()
    }
