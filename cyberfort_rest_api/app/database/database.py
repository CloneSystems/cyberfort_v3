# database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Database connection
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://miaritisnestor:nestor@localhost:5432/local_applications")
# DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:your_pass_here@localhost:5432/postgres")
logger.info(f"Connecting to database with URL: {DATABASE_URL}")

try:
    DATABASE_SCHEMA = os.getenv("DATABASE_SCHEMA", "compliance_assessments")
    # DATABASE_SCHEMA = os.getenv("DATABASE_SCHEMA", "public")
    engine = create_engine(DATABASE_URL, connect_args={"options": f"-c search_path={DATABASE_SCHEMA}"})
    # Test the connection
    with engine.connect() as connection:
        logger.info("Successfully connected to the database!")
except Exception as e:
    logger.error(f"Database connection failed: {str(e)}")
    raise

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()