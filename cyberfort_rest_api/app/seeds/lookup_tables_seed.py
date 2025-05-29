# app/seeds/lookup_tables_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models

logger = logging.getLogger(__name__)


class LookupTablesSeed(BaseSeed):
    """Seed lookup tables with reference data"""

    def seed(self) -> dict:
        logger.info("Creating lookup table data...")

        # Policy Statuses
        policy_statuses_data = [
            {"status": "Draft"},
            {"status": "Review"},
            {"status": "Ready for Approval"},
            {"status": "Approved"}
        ]

        policy_statuses = {}
        for status_data in policy_statuses_data:
            status, created = self.get_or_create(
                models.PolicyStatuses,
                {"status": status_data["status"]},
                status_data
            )
            policy_statuses[status_data["status"]] = status

        # Product Statuses
        product_statuses_data = [
            {"status": "Live"},
            {"status": "Testing"}
        ]

        product_statuses = {}
        for status_data in product_statuses_data:
            status, created = self.get_or_create(
                models.ProcuctStatuses,  # Note: keeping the typo from your model
                {"status": status_data["status"]},
                status_data
            )
            product_statuses[status_data["status"]] = status

        # Economic Operators
        economic_operators_data = [
            {"name": "Manufacturer"},
            {"name": "Importer"},
            {"name": "Distributor"}
        ]

        economic_operators = {}
        for operator_data in economic_operators_data:
            operator, created = self.get_or_create(
                models.EconomicOperators,
                {"name": operator_data["name"]},
                operator_data
            )
            economic_operators[operator_data["name"]] = operator

        # Product Types
        product_types_data = [
            {"name": "Hardware"},
            {"name": "Software"}
        ]

        product_types = {}
        for type_data in product_types_data:
            product_type, created = self.get_or_create(
                models.ProductTypes,
                {"name": type_data["name"]},
                type_data
            )
            product_types[type_data["name"]] = product_type

        return {
            "policy_statuses": policy_statuses,
            "product_statuses": product_statuses,
            "economic_operators": economic_operators,
            "product_types": product_types
        }
