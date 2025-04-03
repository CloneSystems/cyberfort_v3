# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.models import models
from app.database.database import Base, engine
from app.routers import users_controller, frameworks_controller, questions_controller, assessments_controller, answers_controller, auth_controller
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


app = FastAPI(
    title="Compliance Assessment API",
    description="API for managing assessments, frameworks, and questions",
    version="1.0.0"
)

# CORS middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins in development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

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
