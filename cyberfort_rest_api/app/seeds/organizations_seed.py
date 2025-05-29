# app/seeds/organizations_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models
from app.dtos import schemas
from app.repositories import user_repository

logger = logging.getLogger(__name__)


class OrganizationsSeed(BaseSeed):
    """Seed initial organizations"""

    def seed(self) -> dict:
        logger.info("Creating initial organizations...")

        # Check if Clone Systems organization exists
        db_org = self.db.query(models.Organisations).filter(
            models.Organisations.name == "Clone Systems"
        ).first()

        if not db_org:
            org_request = schemas.OrganisationRequest(
                name="Clone Systems", 
                domain="Cyber Security"
            )
            db_org = user_repository.create_organisation(self.db, org_request)
            logger.info(f"Created organization: Clone Systems with ID: {db_org.id}")
        else:
            logger.info(f"Organization Clone Systems already exists with ID: {db_org.id}")

        return {"organizations": {"clone_systems": db_org}}
