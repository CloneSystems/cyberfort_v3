# app/seeds/seed_manager.py
import logging
from sqlalchemy.orm import Session

from .roles_seed import RolesSeed
from .organizations_seed import OrganizationsSeed
from .users_seed import UsersSeed
from .lookup_tables_seed import LookupTablesSeed
from .frameworks_seed import FrameworksSeed
from .iso27001_seed import ISO27001Seed
from .nis2_seed import NIS2Seed
from .smtp_seed import SmtpSeed

logger = logging.getLogger(__name__)


class SeedManager:
    """Manages the execution of all seeds in the correct order"""

    def __init__(self, db: Session):
        self.db = db

    def run_all_seeds(self):
        """Run all seeds in the correct order"""
        logger.info("Starting database seeding...")

        try:
            # Seed roles first (they're referenced by users)
            roles_seed = RolesSeed(self.db)
            roles_result = roles_seed.seed()

            # Seed organizations
            organizations_seed = OrganizationsSeed(self.db)
            organizations_result = organizations_seed.seed()

            # Seed users (requires roles and organizations)
            users_seed = UsersSeed(
                self.db, 
                roles_result["roles"], 
                organizations_result["organizations"]
            )
            users_result = users_seed.seed()

            # Seed lookup tables
            lookup_seed = LookupTablesSeed(self.db)
            lookup_result = lookup_seed.seed()

            # Seed frameworks (requires organizations and assessment types from lookup tables)
            frameworks_seed = FrameworksSeed(
                self.db,
                organizations_result["organizations"],
                lookup_result["assessment_types"]
            )
            frameworks_result = frameworks_seed.seed()

            # Seed ISO 27001 framework (requires organizations and assessment types)
            iso27001_seed = ISO27001Seed(
                self.db,
                organizations_result["organizations"],
                lookup_result["assessment_types"]
            )
            iso27001_result = iso27001_seed.seed()

            # Seed NIS2 framework (requires organizations and assessment types)
            nis2_seed = NIS2Seed(
                self.db,
                organizations_result["organizations"],
                lookup_result["assessment_types"]
            )
            nis2_result = nis2_seed.seed()

            # Seed SMTP configuration (independent)
            smtp_seed = SmtpSeed(self.db)
            smtp_result = smtp_seed.seed()

            logger.info("Database seeding completed successfully!")

            return {
                "roles": roles_result,
                "organizations": organizations_result,
                "users": users_result,
                "lookup_tables": lookup_result,
                "frameworks": frameworks_result,
                "iso27001": iso27001_result,
                "nis2": nis2_result,
                "smtp": smtp_result
            }

        except Exception as e:
            logger.error(f"Error during database seeding: {str(e)}")
            self.db.rollback()
            raise
        finally:
            self.db.close()
