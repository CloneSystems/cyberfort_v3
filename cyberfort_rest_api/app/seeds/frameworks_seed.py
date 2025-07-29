# app/seeds/frameworks_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models

logger = logging.getLogger(__name__)


class FrameworksSeed(BaseSeed):
    """Seed frameworks and their associated questions"""

    def __init__(self, db, organizations, assessment_types):
        super().__init__(db)
        self.organizations = organizations
        self.assessment_types = assessment_types

    def seed(self) -> dict:
        logger.info("Creating frameworks and questions...")

        # Get default organization (assuming first one is default)
        default_org = list(self.organizations.values())[0]
        conformity_assessment_type = self.assessment_types["conformity"]

        # Create CRA Framework
        cra_framework, created = self.get_or_create(
            models.Framework,
            {"name": "CRA", "organisation_id": default_org.id},
            {
                "name": "CRA",
                "description": "Cyber Resilience Act compliance framework",
                "organisation_id": default_org.id
            }
        )

        # CRA Questions
        cra_questions_data = [
            "Have you undertaken an assessment of the cybersecurity risks associated with your product with digital elements?",
            "Do you take the outcome of the cybersecurity risk assessment into account during the planning, design, development, production, delivery and maintenance phases?",
            "Is your cybersecurity risk assessment documented and updated as appropriate during the support period?",
            "Does your cybersecurity risk assessment comprise an analysis based on the intended purpose and reasonably foreseeable use of the product?",
            "Does your risk assessment take into account the conditions of use, operational environment, and assets to be protected?",
            "Does your risk assessment consider the length of time the product is expected to be in use?",
            "Does your cybersecurity risk assessment indicate whether and how the security requirements are applicable to your product?",
            "Do you include the cybersecurity risk assessment in the technical documentation when placing the product on the market?",
            "Where certain essential cybersecurity requirements are not applicable, do you include clear justification in the technical documentation?",
            "Do you systematically document relevant cybersecurity aspects concerning your products with digital elements?",
            "Do you document vulnerabilities of which you become aware and relevant information provided by third parties?",
            "Are your products with digital elements designed, developed and produced to ensure an appropriate level of cybersecurity based on the risks?",
            "Are your products with digital elements delivered without any known exploitable vulnerabilities?",
            "Are your products made available on the market with a secure by default configuration?",
            "Do you provide the possibility to reset the product to its original state?",
            "Do you ensure that vulnerabilities can be addressed through security updates?",
            "Are automatic security updates installed within an appropriate timeframe enabled as a default setting?",
            "Do you provide a clear and easy-to-use opt-out mechanism for automatic updates?",
            "Do you notify users of available updates with the option to temporarily postpone them?",
            "Do you ensure protection from unauthorized access by appropriate control mechanisms?",
            "Do you implement authentication, identity or access management systems?",
            "Do you report on possible unauthorized access?",
            "Do you protect the confidentiality of stored, transmitted or otherwise processed data through encryption?",
            "Do you use state-of-the-art mechanisms for encrypting relevant data at rest or in transit?",
            "Do you protect the integrity of stored, transmitted or otherwise processed data, commands, programs and configuration?",
            "Do you protect against manipulation or modification not authorized by the user?",
            "Do you report on corruptions of data, commands, programs and configuration?",
            "Do you process only data that is adequate, relevant and limited to what is necessary for the intended purpose?",
            "Do you protect the availability of essential and basic functions, also after an incident?",
            "Do you implement resilience and mitigation measures against denial-of-service attacks?",
            "Do you minimize the negative impact by your products on the availability of services provided by other devices or networks?",
            "Are your products designed, developed and produced to limit attack surfaces, including external interfaces?",
            "Are your products designed to reduce the impact of an incident using appropriate exploitation mitigation mechanisms?",
            "Do you provide security-related information by recording and monitoring relevant internal activity?",
            "Do you monitor access to or modification of data, services or functions with an opt-out mechanism for users?",
            "Do you provide the possibility for users to securely and easily remove all data and settings on a permanent basis?",
            "Where data can be transferred to other products or systems, do you ensure this is done in a secure manner?",
            "Do you identify and document vulnerabilities and components contained in your products with digital elements?",
            "Do you draw up a software bill of materials in a commonly used and machine-readable format?",
            "Does your software bill of materials cover at least the top-level dependencies of the products?",
            "Do you apply effective and regular tests and reviews of the security of your products with digital elements?",
            "Once a security update is made available, do you share and publicly disclose information about fixed vulnerabilities?",
            "Do you provide a description of vulnerabilities, affected products, impacts, severity and remediation information?",
            "Do you have a policy on coordinated vulnerability disclosure in place and enforced?",
            "Do you facilitate the sharing of information about potential vulnerabilities in your product and third-party components?",
            "Do you provide a contact address for reporting vulnerabilities discovered in your products?",
            "Do you provide mechanisms to securely distribute updates for your products with digital elements?",
            "Do you ensure vulnerabilities are fixed or mitigated in a timely manner through updates?",
            "Where applicable, are security updates distributed in an automatic manner?",
            "Do you disseminate security updates without delay when they are available to address identified security issues?",
            "Are security updates provided free of charge (unless otherwise agreed for tailor-made products)?",
            "Do you accompany security updates with advisory messages providing users with relevant information?"
        ]

        # Create questions and link them to the CRA framework
        cra_questions = []
        for i, question_text in enumerate(cra_questions_data):
            question, created = self.get_or_create(
                models.Question,
                {
                    "text": question_text,
                    "assessment_type_id": conformity_assessment_type.id
                },
                {
                    "text": question_text,
                    "description": f"CRA compliance question {i+1}",
                    "mandatory": True,
                    "assessment_type_id": conformity_assessment_type.id
                }
            )
            cra_questions.append(question)

            # Create framework-question relationship
            framework_question, created = self.get_or_create(
                models.FrameworkQuestion,
                {
                    "framework_id": cra_framework.id,
                    "question_id": question.id
                },
                {
                    "framework_id": cra_framework.id,
                    "question_id": question.id,
                    "order": i + 1
                }
            )

        return {
            "frameworks": {"CRA": cra_framework},
            "cra_questions": cra_questions
        }