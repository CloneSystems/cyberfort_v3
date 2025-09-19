# app/seeds/base_seed.py
import logging
from abc import ABC, abstractmethod
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


class BaseSeed(ABC):
    """Base class for all seed classes"""

    def __init__(self, db: Session):
        self.db = db

    @abstractmethod
    def seed(self) -> dict:
        """
        Execute the seeding logic.
        Returns a dictionary with created entities for reference by other seeds.
        """
        pass

    def get_or_create(self, model_class, filter_kwargs, create_kwargs=None):
        """
        Get an existing record or create a new one.
        Note: Does NOT commit - relies on caller to manage transactions

        Args:
            model_class: SQLAlchemy model class
            filter_kwargs: Dictionary of fields to filter by
            create_kwargs: Dictionary of fields to create with (defaults to filter_kwargs)

        Returns:
            Tuple of (instance, created_boolean)
        """
        if create_kwargs is None:
            create_kwargs = filter_kwargs

        instance = self.db.query(model_class).filter_by(**filter_kwargs).first()

        if instance:
            logger.info(f"{model_class.__name__} already exists: {filter_kwargs}")
            return instance, False
        else:
            instance = model_class(**create_kwargs)
            self.db.add(instance)
            self.db.flush()  # Flush instead of commit to get ID
            logger.info(f"Created {model_class.__name__}: {create_kwargs}")
            return instance, True
