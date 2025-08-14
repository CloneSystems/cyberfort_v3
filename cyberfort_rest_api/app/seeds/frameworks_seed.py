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
        audit_assessment_type = self.assessment_types["audit"]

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
            # Ensure the order is set correctly even if the record already existed
            if not created and framework_question.order != i + 1:
                framework_question.order = i + 1
                self.db.commit()

        # CRA Audit Questions
        cra_audit_questions_data = [
            "Has the organization formally documented the scope of the CRA's applicability to its product portfolio and identified the role (manufacturer, importer, distributor)?",
            "Is there a comprehensive list of all products with digital elements, clearly indicating which are in scope of the CRA?",
            "Are security requirements formally defined and integrated into your product design and development lifecycle?",
            "Is there a formal, documented process for managing vulnerabilities throughout the product's entire lifecycle?",
            "How are Incidents identified, assessed, prioritized, and remediated? Can you show records of this process?",
            "Is there an approved Information Security Policy that explicitly addresses commitments related to CRA compliance and product cybersecurity?",
            "Are roles, responsibilities, and authorities for product cybersecurity clearly defined and communicated within the organization?",
            "Is comprehensive technical documentation (as per CRA requirements) available and up-to-date for each product?",
            "Is there a formal Coordinated Vulnerability Disclosure (CVD) policy in place, and is it accessible?",
            "Are security updates managed and distributed to users throughout the product's expected lifetime?",
            "Is there an established incident response plan specifically for cybersecurity incidents affecting products?",
            "Are there clear procedures for detecting, analyzing, containing, eradicating, and recovering from product-related security incidents?",
            "Are reporting obligations to ENISA and relevant CSIRTs clearly defined, including timelines and formats?",
            "Is there an approved Information Security Policy that outlines the organization's commitment to product cybersecurity and CRA compliance?",
            "Are roles, responsibilities, and authorities for cybersecurity clearly defined and communicated across all relevant teams (e.g., R&D, operations, legal)?",
            "Is a product-level cybersecurity risk management framework in place, and is it continuously applied throughout the product's lifecycle? Can you provide evidence of its application (e.g., risk registers, risk treatment plans)?",
            "Are user manuals and accompanying documentation clear, accessible, and comprehensive regarding the product's security features and secure operation?",
            "Is information on how users can report vulnerabilities or cybersecurity incidents to the manufacturer clearly provided in the product documentation?",
            "Is the defined support period for security updates clearly communicated and easily understandable by users in the product documentation?",
            "Does the organization have an EU Declaration of Conformity for each product with digital elements placed on the market?",
            "Is comprehensive technical documentation available for each product, covering all aspects required by Annex V of the CRA?",
            "Does the technical documentation include a general description, design/manufacturing info, risk assessment results, list of essential requirements, test reports, SBOM, and security update plan?",
            "Can you provide evidence of adherence to the chosen conformity assessment procedure (e.g., Module A, B+C, H) for each product category? (e.g., internal audit reports for Module A, Notified Body certificates for Modules B+C or H).",
            "Are regular internal audits conducted to verify ongoing compliance with CRA requirements for product cybersecurity?",
            "Are periodic management reviews of the ISMS conducted, including a review of product cybersecurity performance and CRA compliance status?",
            "Are procedures in place for cooperating with market surveillance authorities, including providing necessary information and assistance upon request?",
            "Are defined metrics and procedures in place for monitoring product cybersecurity performance (e.g., number of vulnerabilities, patch deployment rates, incident response times)?",
            "Are these metrics regularly collected, analyzed, and reported to relevant stakeholders?",
            "Are there established mechanisms for identifying opportunities for improvement in product cybersecurity processes and controls (e.g., lessons learned from incidents, feedback from users)?",
            "Do you have a Comprehensive Secure Development Lifecycle (SDLC) policy document?",
            "Do you have evidence of security requirements gathering in early development phases?",
            "Do you have a risk-based decision framework for security controls implementation?",
            "Do you have pre-release vulnerability scanning process documentation?",
            "Do you have a vulnerability remediation prioritization framework?",
            "Do you have documentation of secure default configurations for each product?",
            "Do you have evidence of unnecessary features and services being disabled by default?",
            "Do you have factory reset functionality design and implementation?",
            "Do you have user documentation describing secure configuration options?",
            "Does the organization periodically review system configurations to identify and disable unnecessary and/or non-secure functions, ports, protocols and services?",
            "How does the organisation ensure that only authorised users have access to systems and data, and that access is granted based on defined roles and responsibilities?",
            "What identity and access management (IAM) controls are in place to authenticate users and control their access to critical systems?",
            "Are authentication mechanisms (e.g., MFA, password policies) implemented and regularly reviewed?",
            "How is access reviewed and revoked when no longer needed (e.g., user offboarding, role change)?",
            "Are cryptographic keys securely managed and stored?",
            "What mechanisms are in place to ensure that data, software, and configurations are not tampered with or altered without authorisation?",
            "Are integrity checks (e.g. hashing, digital signatures) implemented and validated regularly?",
            "How are system and application configuration changes tracked and controlled?",
            "Is there a documented justification for each category of data processed by the product or service?",
            "Are regular reviews conducted to assess whether the data collected is still necessary?",
            "Are availability requirements defined for critical services?",
            "Is there a business continuity or disaster recovery plan to restore services in case of disruption?",
            "Are there incident detection and response mechanisms in place for availability-related threats?",
            "Does the product avoid generating unnecessary network traffic that could degrade the performance of other devices or services?",
            "Is the product designed to detect and prevent malfunctioning behaviours that could flood or overload networks or other devices?",
            "Are unnecessary services, ports, and interfaces disabled or removed from the final product?",
            "Is access to external interfaces restricted to authorised users or components only?",
            "Has a formal threat modeling or attack surface analysis been conducted during the design phase?",
            "Are secure coding practices followed to reduce vulnerabilities in the exposed functionalities?",
            "Are built-in mechanisms in place to limit the damage in case of successful exploitation (e.g., sandboxing, privilege separation)?",
            "Are security controls in place to detect and contain unusual behaviours or indicators of compromise?",
            "Are regular security updates and patches delivered to reduce residual risk from known exploits?",
            "Are logs generated for access to or modification of sensitive data, services, or configurations?",
            "Are privileged user activities and administrative actions recorded and reviewed periodically?",
            "Is alerting enabled for specific security events (e.g., failed logins, privilege escalations, data access anomalies)?",
            "Is there a defined process for developing and releasing security updates to address identified vulnerabilities?",
            "Does the product support secure delivery of updates (e.g., signed updates, secure channels)?",
            "Is automatic updating supported and enabled by default where appropriate?",
            "Are update failures logged and reported for investigation?",
            "Is there a maintained and regularly updated Software Bill of Materials (SBOM) for each release of the product?",
            "Are vulnerabilities in included components regularly identified (e.g., via automated vulnerability scanning or databases)?",
            "Is the SBOM used as part of the vulnerability management and risk assessment process?",
            "Is there a formal process to assess, prioritise, and remediate vulnerabilities based on risk?",
            "Are vulnerabilities remediated promptly in accordance with their criticality/severity (e.g., CVSS score, exploitability)?",
            "Are security updates developed and released without undue delay once a vulnerability is identified?",
            "Are regular security assessments (e.g. vulnerability scans, penetration tests, code reviews) performed on the product?",
            "Is security testing conducted during both development and post-deployment phases?",
            "Are secure coding practices enforced and verified through regular code audits or automated tools (e.g., SAST, DAST)?",
            "Are third-party components regularly tested or reviewed as part of overall product security testing?",
            "Is there a defined process for publicly disclosing fixed vulnerabilities after a security update is released?",
            "Is a clear and accessible communication channel (e.g. security advisory page, RSS feed, mailing list) available to users?",
            "Are vulnerability disclosures written in a structured format including severity (e.g., CVSS), impact, and remediation guidance?",
            "Is there a public-facing Coordinated Vulnerability Disclosure (CVD) Policy available (e.g., on your website)?",
            "Does the CVD policy define how external parties can report vulnerabilities securely (e.g., via encrypted email or web form)?",
            "Is there a dedicated, publicly accessible security contact address?",
            "Is the contact method secured (e.g., PGP key provided for encrypted communication)?",
            "Are internal procedures in place to triage and respond to vulnerability reports in a timely manner?",
            "Are vulnerability reports related to third-party components (e.g., open-source libraries) tracked and evaluated?",
            "Are security updates distributed through secure channels (e.g., TLS, VPN, secure APIs)?",
            "Are updates digitally signed to ensure their authenticity and integrity?",
            "Is there a mechanism in place to verify update authenticity before installation?",
            "Are security updates delivered automatically or promptly made available to users?",
            "Are all security patches and updates provided to users free of charge?",
            "Are patches distributed promptly once vulnerabilities are identified and fixes are available?",
            "Do users receive advisory messages along with patches or updates, explaining the issue, severity, and any action needed?"
        ]

        # Create audit questions and link them to the CRA framework
        cra_audit_questions = []
        # Start audit questions after conformity questions (52 conformity questions + 1)
        audit_start_order = len(cra_questions_data) + 1
        
        for i, question_text in enumerate(cra_audit_questions_data):
            question, created = self.get_or_create(
                models.Question,
                {
                    "text": question_text,
                    "assessment_type_id": audit_assessment_type.id
                },
                {
                    "text": question_text,
                    "description": f"CRA audit question {i+1}",
                    "mandatory": True,
                    "assessment_type_id": audit_assessment_type.id
                }
            )
            cra_audit_questions.append(question)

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
                    "order": audit_start_order + i  # Start after conformity questions
                }
            )
            # Ensure the order is set correctly even if the record already existed
            if not created and framework_question.order != audit_start_order + i:
                framework_question.order = audit_start_order + i
                self.db.commit()

        # Create CRA Chapters and Objectives
        cra_chapters_objectives_data = [
            {
                "chapter_title": "Chapter I - General Provisions",
                "objectives": [
                    {
                        "title": "Article 1 - Subject Matter and Article 2: Scope",
                        "description": "Understanding the applicability of the CRA to products with digital elements and key terminology.",
                        "needs": "Information Security Objectives and Plan, CRA Strategy Policy and Scope, Product Registry Form"
                    },
                    {
                        "title": "Article 6 (Requirements for Products with Digital Elements) & Annex I (Essential Requirements)",
                        "description": "Products with digital elements must meet essential cybersecurity requirements throughout their lifecycle, including security by design, vulnerability management, and incident prevention.",
                        "needs": "Product Registry Form, Secure Development Policy, Vulnerability Management Policy, Patch Management Policy, Logging And Monitoring Policy"
                    }
                ]
            },
            {
                "chapter_title": "Chapter II - Obligations of Economic Operators",
                "objectives": [
                    {
                        "title": "Article 13 (Obligations of Manufacturers)",
                        "description": "Manufacturers have comprehensive obligations, including ensuring products meet essential requirements, drawing up technical documentation, conducting conformity assessments, providing security updates, and handling vulnerabilities.",
                        "needs": "Information Security Policy, Organizational Roles, Responsibilities And Authorities, Product Registry Form, Vulnerability Management Policy, Incident Management Policy, Corrective Action Procedures, Product Lifecycle Management (PLM) Policy"
                    },
                    {
                        "title": "Article 14 (Reporting of Actively Exploited Vulnerabilities and Incidents)",
                        "description": "Manufacturers must report actively exploited vulnerabilities and serious cybersecurity incidents to ENISA and relevant CSIRTs within specified timelines.",
                        "needs": "Incident Management Policy, Corrective Action Procedures, External Communications Policy"
                    },
                    {
                        "title": "Article 25 (Security Measures)",
                        "description": "Manufacturers must put in place appropriate and proportionate internal processes and measures to ensure compliance with the CRA.",
                        "needs": "Information Security Policy, Product Cybersecurity Policy, Management Review Minutes, Information Security Objectives & Plan, Confidentiality Policy, Physical Security Policy, Secure Code Policy, Encryption Policy, Risk Management Policy, Risk Assessment Methodology"
                    },
                    {
                        "title": "Article 26 (Guidance)",
                        "description": "Manufacturers should provide users with clear and accessible instructions and information on the secure installation, operation, and maintenance of the product.",
                        "needs": "Product Registry Form, Information Security Policy, Secure Development Policy, Acceptable use Policy, Vulnerability Management Policy"
                    }
                ]
            },
            {
                "chapter_title": "Chapter III - Conformity of the Products with Digital Elements",
                "objectives": [
                    {
                        "title": "Article 28 (EU Declaration of Conformity) & Annex V (Technical Documentation)",
                        "description": "Manufacturers must draw up an EU declaration of conformity and compile technical documentation demonstrating that the product meets the essential requirements.",
                        "needs": "EU Declaration of Conformity Template, Product Registry Form"
                    }
                ]
            },
            {
                "chapter_title": "Chapter V - Market Surveillance, Control of Products with Digital Elements Entering the Union Market and Union Safeguard Procedure",
                "objectives": [
                    {
                        "title": "Article 52 (Market Surveillance Authorities) & Article 54 (Procedure at National Level for Products Presenting a Cybersecurity Risk)",
                        "description": "Market surveillance authorities will monitor compliance, and procedures are in place for addressing non-compliant products.",
                        "needs": "Internal Audit Procedure, Corrective Action Procedures, Information Security Policy, Procedure For Control Of Documented Information, Management Review Procedure, Information Security Communication Plan"
                    },
                    {
                        "title": "Article 70 (Evaluation and Review)",
                        "description": "The Commission will evaluate the CRA, highlighting the importance of ongoing performance assessment by economic operators.",
                        "needs": "Performance Measurement Policy, Management Review Procedure, Information Security Objectives & Plan, Information Security Policy, Information Security Communication Plan"
                    }
                ]
            },
            {
                "chapter_title": "ANNEX I",
                "objectives": [
                    {
                        "title": "1",
                        "description": "Products with digital elements shall be designed, developed and produced in such a way that they ensure an appropriate level of cybersecurity based on the risks",
                        "needs": "Comprehensive Secure Development Lifecycle (SDLC) policy document, Vulnerability Management Policy, Acceptable Use Policy"
                    },
                    {
                        "title": "2",
                        "description": "Products with digital elements shall be delivered without any known exploitable vulnerabilities",
                        "needs": "Vulnerability Management Policy, Patch Management Policy"
                    },
                    {
                        "title": "3a",
                        "description": "Be delivered with a secure by default configuration, including the possibility to reset the product to its original state",
                        "needs": "Asset Management Policy, Secure Coding Policy, Password Policy, Encryption Policy, Information Security Policy"
                    },
                    {
                        "title": "3b",
                        "description": "ensure protection from unauthorised access by appropriate control mechanisms, including but not limited to authentication, identity or access management systems;",
                        "needs": "Password Policy, Encryption Policy, Access Control Policy, Log and Monitoring Policy, Awareness Policy"
                    },
                    {
                        "title": "3c",
                        "description": "Protect the confidentiality of stored, transmitted or otherwise processed data through encryption",
                        "needs": "Encryption Policy"
                    },
                    {
                        "title": "3d",
                        "description": "Protect the integrity of stored, transmitted or otherwise processed data, commands, programs and configuration against manipulation or modification",
                        "needs": "Change Management Policy, Encryption Policy, Secure Development Policy, Logging and Monitoring Policy, Access Control Policy"
                    },
                    {
                        "title": "3e",
                        "description": "process only data, personal or other, that are adequate, relevant and limited to what is necessary in relation to the intended use of the product ('minimisation of data');",
                        "needs": "Data Retention Policy, Data Protection Policy, Access Control Policy, Third-Party Data Processing Policy, Product Registry Entry"
                    },
                    {
                        "title": "3f",
                        "description": "protect the availability of essential functions, including the resilience against and mitigation of denial of service attacks;",
                        "needs": "Monitoring and Logging Policy, Network Security Policy"
                    },
                    {
                        "title": "3g",
                        "description": "Minimize their own negative impact on the availability of services provided by other devices or networks",
                        "needs": "Incident Response Plan, Logging and Monitoring Policy"
                    },
                    {
                        "title": "3h",
                        "description": "Be designed, developed and produced to limit attack surfaces, including external interfaces",
                        "needs": "Secure Development Policy, Software Development Lifecycle (SDLC), Configuration Management Procedure, Change Management Policy, Vulnerability Management Procedure"
                    },
                    {
                        "title": "3i",
                        "description": "Be designed, developed and produced to reduce the impact of an incident using appropriate exploitation mitigation mechanisms and techniques;",
                        "needs": "Secure Development Policy, Vulnerability Management Procedure, Incident Response Plan, System Hardening Standards, Logging and Monitoring Policy"
                    },
                    {
                        "title": "3j",
                        "description": "provide security related information by recording and/or monitoring relevant internal activity, including the access to or modification of data, services or functions;",
                        "needs": "Logging and Monitoring Policy, Privileged Access Management Procedure"
                    },
                    {
                        "title": "3k",
                        "description": "ensure that vulnerabilities can be addressed through security updates, including, where applicable, through automatic updates and the notification of available updates to users.",
                        "needs": "Vulnerability Management Procedure, Secure Development Policy, Software Update and Patch Management Policy, Change Management Policy"
                    }
                ]
            },
            {
                "chapter_title": "Vulnerability Handling",
                "objectives": [
                    {
                        "title": "1",
                        "description": "identify and document vulnerabilities and components contained in the product, including by drawing up a software bill of materials in a commonly used and machine-readable format covering at the very least the top-level dependencies of the product;",
                        "needs": "Product Registry Entry, Third-Party Software Policy, Secure Development Policy, Vulnerability Management Procedure, Supply Chain Risk Management Policy, Release Management Procedure"
                    },
                    {
                        "title": "2",
                        "description": "In relation to the risks posed to the products with digital elements, address and remediate vulnerabilities without delay, including by providing security updates;",
                        "needs": "Vulnerability Management Procedure, Security Patch and Update Policy, Change Management Policy, Threat Intelligence and Monitoring Procedure"
                    },
                    {
                        "title": "3",
                        "description": "apply effective and regular tests and reviews of the security of the product with digital elements;",
                        "needs": "Secure Development Lifecycle (SDLC) Policy, Vulnerability Management Policy"
                    },
                    {
                        "title": "4",
                        "description": "once a security update has been made available, publically disclose information about fixed vulnerabilities, including a description of the vulnerabilities, information allowing users to identify the product with digital elements affected, the impacts of the vulnerabilities, their severity and information helping users to remediate the vulnerabilities;",
                        "needs": "Incident Response and Communication Plan, Security Communications Plan, Secure Development Policy"
                    },
                    {
                        "title": "5",
                        "description": "put in place and enforce a policy on coordinated vulnerability disclosure;",
                        "needs": "Vulnerability Management Policy, Incident Response Plan"
                    },
                    {
                        "title": "6",
                        "description": "take measures to facilitate the sharing of information about potential vulnerabilities in their product with digital elements as well as in third party components contained in that product, including by providing a contact address for the reporting of the vulnerabilities discovered in the product with digital elements;",
                        "needs": "Vulnerability Management Policy, Third-Party Security Policy"
                    },
                    {
                        "title": "7",
                        "description": "provide for mechanisms to securely distribute updates for products with digital elements to ensure that exploitable vulnerabilities are fixed or mitigated in a timely manner;",
                        "needs": "Patch Management and Update Policy, Secure Software Delivery Procedure, Change Management Policy, Monitoring and Logging Policy, Product Lifecycle and Support Policy"
                    },
                    {
                        "title": "8",
                        "description": "ensure that, where security patches or updates are available to address identified security issues, they are disseminated without delay and free of charge, accompanied by advisory messages providing users with the relevant information, including on potential action to be taken.",
                        "needs": "Security Patch Management Policy, Security Advisory Communication Procedure, Incident Response Plan, Vulnerability Disclosure Policy"
                    }
                ]
            }
        ]

        # Create chapters and objectives for CRA framework
        cra_chapters = []
        cra_objectives = []

        for chapter_data in cra_chapters_objectives_data:
            # Create chapter
            chapter, created = self.get_or_create(
                models.Chapters,
                {
                    "title": chapter_data["chapter_title"],
                    "framework_id": cra_framework.id
                },
                {
                    "title": chapter_data["chapter_title"],
                    "framework_id": cra_framework.id
                }
            )
            cra_chapters.append(chapter)

            # Create objectives for this chapter
            for objective_data in chapter_data["objectives"]:
                objective, created = self.get_or_create(
                    models.Objectives,
                    {
                        "title": objective_data["title"],
                        "chapter_id": chapter.id
                    },
                    {
                        "title": objective_data["title"],
                        "body": "",  # Empty body as specified in the original code
                        "chapter_id": chapter.id,
                        "requirement_description": objective_data["description"],
                        "objective_utilities": objective_data["needs"]
                    }
                )
                cra_objectives.append(objective)

        return {
            "frameworks": {"CRA": cra_framework},
            "cra_questions": cra_questions,
            "cra_audit_questions": cra_audit_questions,
            "cra_chapters": cra_chapters,
            "cra_objectives": cra_objectives
        }