# app/seeds/iso27001_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models

logger = logging.getLogger(__name__)


class ISO27001Seed(BaseSeed):
    """Seed ISO 27001 framework and its associated questions"""

    def __init__(self, db, organizations, assessment_types):
        super().__init__(db)
        self.organizations = organizations
        self.assessment_types = assessment_types

    def seed(self) -> dict:
        logger.info("Creating ISO 27001 framework and questions...")

        # Get default organization (assuming first one is default)
        default_org = list(self.organizations.values())[0]
        conformity_assessment_type = self.assessment_types["conformity"]
        audit_assessment_type = self.assessment_types["audit"]

        # Create ISO 27001 Framework
        iso27001_framework, created = self.get_or_create(
            models.Framework,
            {"name": "ISO 27001", "organisation_id": default_org.id},
            {
                "name": "ISO 27001",
                "description": "ISO/IEC 27001:2022 Information Security Management System compliance framework",
                "organisation_id": default_org.id
            }
        )

        # Parse ISO 27001 data from the markdown structure
        iso27001_data = self._parse_iso27001_data()
        
        # Create conformity questions
        conformity_questions = []
        for i, item in enumerate(iso27001_data):
            if item['conformity_question']:
                question, created = self.get_or_create(
                    models.Question,
                    {
                        "text": item['conformity_question'],
                        "assessment_type_id": conformity_assessment_type.id
                    },
                    {
                        "text": item['conformity_question'],
                        "description": f"ISO 27001 conformity question for {item['objective_title']}",
                        "mandatory": True,
                        "assessment_type_id": conformity_assessment_type.id
                    }
                )
                conformity_questions.append(question)

                # Create framework-question relationship
                framework_question, created = self.get_or_create(
                    models.FrameworkQuestion,
                    {
                        "framework_id": iso27001_framework.id,
                        "question_id": question.id
                    },
                    {
                        "framework_id": iso27001_framework.id,
                        "question_id": question.id,
                        "order": i + 1
                    }
                )
                # Ensure the order is set correctly even if the record already existed
                if not created and framework_question.order != i + 1:
                    framework_question.order = i + 1
                    self.db.commit()

        # Create audit questions
        audit_questions = []
        audit_start_order = len(conformity_questions) + 1
        
        for i, item in enumerate(iso27001_data):
            if item['audit_question']:
                question, created = self.get_or_create(
                    models.Question,
                    {
                        "text": item['audit_question'],
                        "assessment_type_id": audit_assessment_type.id
                    },
                    {
                        "text": item['audit_question'],
                        "description": f"ISO 27001 audit question for {item['objective_title']}",
                        "mandatory": True,
                        "assessment_type_id": audit_assessment_type.id
                    }
                )
                audit_questions.append(question)

                # Create framework-question relationship
                framework_question, created = self.get_or_create(
                    models.FrameworkQuestion,
                    {
                        "framework_id": iso27001_framework.id,
                        "question_id": question.id
                    },
                    {
                        "framework_id": iso27001_framework.id,
                        "question_id": question.id,
                        "order": audit_start_order + i
                    }
                )
                # Ensure the order is set correctly even if the record already existed
                if not created and framework_question.order != audit_start_order + i:
                    framework_question.order = audit_start_order + i
                    self.db.commit()

        # Create chapters and objectives
        chapters_dict = {}
        objectives = []

        for item in iso27001_data:
            chapter_title = item['chapter_title']
            
            # Create or get chapter
            if chapter_title not in chapters_dict:
                chapter, created = self.get_or_create(
                    models.Chapters,
                    {
                        "title": chapter_title,
                        "framework_id": iso27001_framework.id
                    },
                    {
                        "title": chapter_title,
                        "framework_id": iso27001_framework.id
                    }
                )
                chapters_dict[chapter_title] = chapter

            # Create objective
            chapter = chapters_dict[chapter_title]
            objective, created = self.get_or_create(
                models.Objectives,
                {
                    "title": item['objective_title'],
                    "chapter_id": chapter.id
                },
                {
                    "title": item['objective_title'],
                    "body": "",  # Empty body as specified in the original code
                    "chapter_id": chapter.id,
                    "requirement_description": item['requirement_description'],
                    "objective_utilities": item['objective_utilities']
                }
            )
            objectives.append(objective)

        return {
            "frameworks": {"ISO 27001": iso27001_framework},
            "iso27001_conformity_questions": conformity_questions,
            "iso27001_audit_questions": audit_questions,
            "iso27001_chapters": list(chapters_dict.values()),
            "iso27001_objectives": objectives
        }

    def _parse_iso27001_data(self):
        """Parse the ISO 27001 data structure from the markdown file content"""
        # Complete ISO 27001 data extracted from the markdown file
        iso27001_items = [
            # A.5 - Organizational Controls (37 controls)
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.1 Policies for Information Security",
                "requirement_description": "A set of policies for information security shall be defined, approved by management, published, communicated to and acknowledged by relevant personnel and relevant interested parties, and reviewed at planned intervals and if significant changes occur",
                "objective_utilities": "Establishes the foundation for information security management across the organization",
                "audit_question": "Are information security policies documented, approved by management, communicated to relevant personnel, and reviewed at planned intervals?",
                "conformity_question": "Do personnel acknowledge understanding of information security policies and their applicability to their roles?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.2 Information Security Roles and Responsibilities",
                "requirement_description": "Information security roles and responsibilities shall be defined and allocated in accordance with the organization's needs",
                "objective_utilities": "Ensures clear accountability for information security activities throughout the organization",
                "audit_question": "Are information security roles and responsibilities clearly defined, documented, and assigned to competent personnel?",
                "conformity_question": "Do personnel understand their specific information security responsibilities and how they contribute to overall security objectives?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.3 Segregation of Duties",
                "requirement_description": "Conflicting duties and conflicting areas of responsibility shall be segregated",
                "objective_utilities": "Reduces opportunities for unauthorized or unintentional modification or misuse of information and other assets",
                "audit_question": "Are conflicting duties identified and appropriately segregated within critical business processes?",
                "conformity_question": "Are there adequate controls to prevent any single individual from having complete control over critical security functions?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.4 Management Responsibilities",
                "requirement_description": "Management shall require all personnel to apply information security in accordance with the established policies and procedures",
                "objective_utilities": "Ensures consistent application of information security requirements across the organization",
                "audit_question": "Does management actively monitor and enforce compliance with information security policies and procedures?",
                "conformity_question": "Are there established mechanisms for management to review and approve information security activities?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.5 Contact with Authorities",
                "requirement_description": "The organization shall maintain appropriate contacts with relevant authorities",
                "objective_utilities": "Establishes proper channels for regulatory and law enforcement communication during incidents",
                "audit_question": "Are appropriate contacts with relevant authorities established, maintained, and regularly updated?",
                "conformity_question": "Do personnel know the correct procedures for contacting authorities regarding information security incidents?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.6 Contact with Special Interest Groups",
                "requirement_description": "The organization shall maintain appropriate contacts with special interest groups or other specialist security forums and professional associations",
                "objective_utilities": "Ensures access to current threat intelligence and security best practices",
                "audit_question": "Does the organization maintain active contacts with relevant security forums and professional associations?",
                "conformity_question": "Is threat intelligence and security guidance from special interest groups regularly reviewed and incorporated into security measures?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.7 Threat Intelligence",
                "requirement_description": "Information related to information security threats shall be collected and analysed to produce threat intelligence",
                "objective_utilities": "Enables proactive security measures based on current threat landscape analysis",
                "audit_question": "Is threat intelligence systematically collected, analyzed, and used to enhance information security measures?",
                "conformity_question": "Are threat intelligence findings regularly incorporated into risk assessments and security control updates?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.8 Information Security in Project Management",
                "requirement_description": "Information security shall be integrated in project management",
                "objective_utilities": "Ensures security considerations are embedded throughout project lifecycles from initiation to closure",
                "audit_question": "Are information security requirements systematically included in project management methodologies and processes?",
                "conformity_question": "Do project managers demonstrate competence in identifying and managing information security risks within their projects?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.9 Inventory of Information and Other Associated Assets",
                "requirement_description": "An inventory of information and other associated assets, including owners, shall be developed and maintained",
                "objective_utilities": "Provides comprehensive visibility and accountability for assets requiring security protection",
                "audit_question": "Is a comprehensive inventory of information and other associated assets maintained with clearly identified owners?",
                "conformity_question": "Do asset owners understand and fulfill their security responsibilities for assigned assets?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.10 Acceptable Use of Information and Other Associated Assets",
                "requirement_description": "Rules for the acceptable use of information and of assets associated with information and information processing facilities shall be identified, documented and implemented",
                "objective_utilities": "Prevents misuse of organizational assets and establishes clear usage boundaries",
                "audit_question": "Are acceptable use policies documented, communicated, and consistently enforced across the organization?",
                "conformity_question": "Do users demonstrate understanding of acceptable use requirements and acknowledge their obligations?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.11 Return of Assets",
                "requirement_description": "Personnel and other parties shall return all organizational assets in their possession upon termination of their employment, contract or agreement",
                "objective_utilities": "Prevents unauthorized retention of organizational assets and information",
                "audit_question": "Are formal procedures established and followed for asset return upon employment termination or contract completion?",
                "conformity_question": "Is asset return consistently verified and documented as part of the termination process?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.12 Classification of Information",
                "requirement_description": "Information shall be classified according to the information security requirements of the organization based on confidentiality, integrity, availability and relevant interested party requirements",
                "objective_utilities": "Enables risk-appropriate protection levels based on information sensitivity and business value",
                "audit_question": "Is information systematically classified according to documented criteria reflecting confidentiality, integrity, and availability requirements?",
                "conformity_question": "Do personnel understand and correctly apply information classification requirements in their daily activities?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.13 Labelling of Information",
                "requirement_description": "An appropriate set of procedures for information labelling shall be developed and implemented in accordance with the information classification scheme adopted by the organization",
                "objective_utilities": "Ensures appropriate handling and protection based on information sensitivity classification",
                "audit_question": "Are information labeling procedures consistently implemented across all information formats and media types?",
                "conformity_question": "Is information consistently labeled according to its classification throughout its lifecycle?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.14 Information Transfer",
                "requirement_description": "Information transfer rules, procedures or agreements shall be in place for all types of transfer facilities within the organization and between the organization and other parties",
                "objective_utilities": "Maintains information security during internal and external transmission processes",
                "audit_question": "Are formal procedures established for secure information transfer covering all communication methods and external parties?",
                "conformity_question": "Do information transfers consistently use security controls appropriate to the information classification and transfer method?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.15 Access Control",
                "requirement_description": "Rules to control access to information and information processing facilities shall be established and implemented based on business and information security requirements",
                "objective_utilities": "Ensures systematic and risk-based approach to controlling information access",
                "audit_question": "Are access control rules established based on business requirements and information security risk assessments?",
                "conformity_question": "Is access to information and systems granted, reviewed, and revoked according to documented access control policies?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.16 Identity Management",
                "requirement_description": "The full lifecycle of identities shall be managed",
                "objective_utilities": "Ensures proper control over user identities from creation through maintenance to removal",
                "audit_question": "Is there a documented identity management process covering identity creation, maintenance, and removal throughout the complete lifecycle?",
                "conformity_question": "Are user identities properly managed with appropriate approvals at each lifecycle stage?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.17 Authentication Information",
                "requirement_description": "Allocation and management of authentication information shall be controlled by a management process, including advising personnel on appropriate handling of authentication information",
                "objective_utilities": "Strengthens authentication security through proper credential management and user guidance",
                "audit_question": "Is authentication information managed through controlled processes with clear guidance provided to users?",
                "conformity_question": "Do users follow established procedures for protecting and managing their authentication information?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.18 Access Rights",
                "requirement_description": "Access rights shall be provisioned, reviewed, modified and removed in accordance with the organization's topic-specific policy on access control",
                "objective_utilities": "Maintains appropriate access levels throughout the user lifecycle and changing business needs",
                "audit_question": "Are access rights regularly reviewed, updated, and removed in accordance with established access control policies?",
                "conformity_question": "Is there a systematic process for provisioning, reviewing, and removing access rights based on business need and role changes?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.19 Information Security in Supplier Relationships",
                "requirement_description": "Processes and procedures shall be defined and implemented to manage information security risks associated with the use of supplier products or services",
                "objective_utilities": "Extends information security controls to third-party relationships and supply chain",
                "audit_question": "Are information security requirements systematically defined and implemented for supplier relationships?",
                "conformity_question": "Do suppliers demonstrate compliance with contractual information security requirements?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.20 Addressing Information Security within Supplier Agreements",
                "requirement_description": "Relevant information security requirements shall be established and agreed with each supplier based on the type of supplier relationship",
                "objective_utilities": "Ensures legal enforceability of supplier security obligations through contractual mechanisms",
                "audit_question": "Do supplier agreements include appropriate information security requirements based on risk assessment and relationship type?",
                "conformity_question": "Are information security clauses in supplier agreements regularly reviewed and updated to reflect current requirements?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.21 Managing Information Security in the ICT Supply Chain",
                "requirement_description": "Processes and procedures shall be defined and implemented to manage information security risks associated with the use of products or services in the ICT supply chain",
                "objective_utilities": "Addresses complex security risks inherent in technology supply chains and vendor dependencies",
                "audit_question": "Are ICT supply chain security risks systematically identified, assessed, and managed through documented processes?",
                "conformity_question": "Is there ongoing monitoring and management of security risks throughout the ICT supply chain lifecycle?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.22 Monitoring, Review and Change Management of Supplier Services",
                "requirement_description": "The organization shall regularly monitor, review and change manage supplier services",
                "objective_utilities": "Ensures ongoing compliance with security requirements and manages changes to supplier services",
                "audit_question": "Are supplier services regularly monitored and reviewed against established security performance criteria?",
                "conformity_question": "Is there a formal change management process for modifications to supplier services that could impact security?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.23 Information Security for Use of Cloud Services",
                "requirement_description": "Procedures for the use of cloud services shall be established based on the information security requirements",
                "objective_utilities": "Addresses unique security considerations and shared responsibility models in cloud computing",
                "audit_question": "Are procedures established for cloud service use based on information security risk assessments and requirements?",
                "conformity_question": "Do cloud service implementations comply with organizational information security policies and contractual requirements?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.24 Information Security Incident Management Planning and Preparation",
                "requirement_description": "The organization shall plan and prepare for managing information security incidents by defining, establishing and communicating information security incident management processes, roles and responsibilities",
                "objective_utilities": "Enables effective and coordinated response to information security incidents",
                "audit_question": "Are information security incident management processes, roles, and responsibilities clearly defined and communicated?",
                "conformity_question": "Are incident management processes regularly tested and personnel adequately trained on their incident response roles?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.25 Assessment and Decision on Information Security Events",
                "requirement_description": "The organization shall assess information security events and decide if they are to be categorized as information security incidents",
                "objective_utilities": "Enables appropriate escalation and response through systematic event evaluation",
                "audit_question": "Is there a documented process for assessing and categorizing information security events using defined criteria?",
                "conformity_question": "Are information security events consistently evaluated and appropriately escalated based on established thresholds?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.26 Response to Information Security Incidents",
                "requirement_description": "Information security incidents shall be responded to in accordance with the documented procedures",
                "objective_utilities": "Ensures consistent and effective incident response execution",
                "audit_question": "Are information security incidents responded to according to documented procedures with appropriate escalation and communication?",
                "conformity_question": "Is incident response effectiveness measured and continuously improved based on lessons learned?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.27 Learning from Information Security Incidents",
                "requirement_description": "Knowledge gained from analysing and resolving information security incidents shall be used to strengthen and improve the information security controls",
                "objective_utilities": "Drives systematic improvement in security controls based on incident experience and analysis",
                "audit_question": "Are lessons learned from information security incidents systematically captured and used to improve security controls?",
                "conformity_question": "Is there evidence that incident analysis results in measurable improvements to information security measures?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.28 Collection of Evidence",
                "requirement_description": "The organization shall establish and implement procedures for the identification, collection, acquisition and preservation of evidence related to information security events",
                "objective_utilities": "Supports legal proceedings, forensic analysis, and regulatory compliance requirements",
                "audit_question": "Are procedures established for identifying, collecting, and preserving digital evidence in a legally admissible manner?",
                "conformity_question": "Do evidence collection procedures maintain chain of custody and legal admissibility requirements?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.29 Information Security During Disruption",
                "requirement_description": "The organization shall plan how to maintain information security at an appropriate level during disruption",
                "objective_utilities": "Ensures security controls remain effective during business continuity and disaster recovery scenarios",
                "audit_question": "Is information security specifically addressed in business continuity and disruption response planning?",
                "conformity_question": "Can the organization maintain appropriate security levels during various disruption scenarios?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.30 ICT Readiness for Business Continuity",
                "requirement_description": "ICT readiness shall be planned, implemented, maintained and tested based on business continuity objectives and ICT continuity requirements",
                "objective_utilities": "Ensures information and communication technology supports business continuity requirements",
                "audit_question": "Is ICT continuity planning aligned with business continuity objectives and regularly tested?",
                "conformity_question": "Are ICT systems and infrastructure prepared to support business operations during continuity scenarios?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.31 Legal, Statutory, Regulatory and Contractual Requirements",
                "requirement_description": "Legal, statutory, regulatory and contractual requirements related to information security and the use of cryptographic controls shall be identified, documented and kept up to date",
                "objective_utilities": "Ensures ongoing compliance with applicable legal and regulatory obligations",
                "audit_question": "Are all applicable legal, regulatory, and contractual requirements identified, documented, and regularly reviewed for currency?",
                "conformity_question": "Is compliance with identified requirements systematically monitored and maintained?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.32 Intellectual Property Rights",
                "requirement_description": "The organization shall implement appropriate procedures to protect intellectual property rights",
                "objective_utilities": "Prevents unauthorized use or disclosure of intellectual property and proprietary information",
                "audit_question": "Are procedures implemented to identify and protect intellectual property rights related to information systems and processes?",
                "conformity_question": "Do intellectual property protection procedures effectively prevent unauthorized use or disclosure?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.33 Protection of Records",
                "requirement_description": "Records shall be protected from loss, destruction, falsification, unauthorized access and unauthorized release",
                "objective_utilities": "Maintains integrity, availability, and confidentiality of important organizational records",
                "audit_question": "Are organizational records systematically protected against identified threats throughout their retention lifecycle?",
                "conformity_question": "Do record protection measures address all significant risks including loss, destruction, and unauthorized access?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.34 Privacy and Protection of PII",
                "requirement_description": "The organization shall identify and meet requirements regarding the preservation of privacy and protection of PII according to applicable laws and regulations and contractual requirements",
                "objective_utilities": "Ensures compliance with privacy regulations and protects individual privacy rights",
                "audit_question": "Are privacy and PII protection requirements identified and systematically implemented according to applicable laws and regulations?",
                "conformity_question": "Do PII protection measures effectively maintain privacy compliance and individual rights?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.35 Independent Review of Information Security",
                "requirement_description": "The organization's approach to managing information security and its implementation shall be reviewed independently at planned intervals or when significant changes occur",
                "objective_utilities": "Provides objective assessment of ISMS effectiveness and compliance with requirements",
                "audit_question": "Are independent reviews of information security management conducted at planned intervals by qualified personnel?",
                "conformity_question": "Do independent reviews result in actionable findings that improve information security effectiveness?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.36 Compliance with Policies and Standards for Information Security",
                "requirement_description": "Compliance of information processing and procedures with the organizational policies and standards for information security, and technical compliance shall be regularly reviewed",
                "objective_utilities": "Ensures consistent adherence to established security policies and standards throughout the organization",
                "audit_question": "Is compliance with information security policies and standards regularly reviewed and monitored?",
                "conformity_question": "Are non-compliance issues systematically identified, documented, and remediated?"
            },
            {
                "chapter_title": "A.5 - Organizational Controls (37 controls)",
                "objective_title": "A.5.37 Documented Operating Procedures",
                "requirement_description": "Operating procedures for information processing facilities shall be documented and made available to users who need them",
                "objective_utilities": "Ensures consistent and secure operation of information processing facilities",
                "audit_question": "Are operating procedures for information processing facilities documented, current, and accessible to authorized users?",
                "conformity_question": "Do personnel consistently follow documented operating procedures for information processing activities?"
            },
            
            # A.6 - People Controls (8 controls)
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.1 Screening",
                "requirement_description": "Background verification checks on all candidates for employment shall be carried out prior to joining the organization and on an ongoing basis taking into consideration applicable laws, regulations and ethics and shall be proportional to the business requirements, the classification of the information to be accessed and the perceived risks",
                "objective_utilities": "Reduces risks associated with personnel having access to sensitive information and systems",
                "audit_question": "Are background verification checks conducted proportionally based on role requirements, information classification, and risk assessment?",
                "conformity_question": "Do screening procedures comply with applicable laws while effectively assessing personnel security risks?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.2 Terms and Conditions of Employment",
                "requirement_description": "The employment contractual agreements shall state the personnel's and the organization's responsibilities for information security",
                "objective_utilities": "Establishes legal foundation for information security responsibilities and accountability",
                "audit_question": "Do employment contracts clearly define both personnel and organizational responsibilities for information security?",
                "conformity_question": "Are personnel aware of their contractual information security obligations and how they are measured?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.3 Information Security Awareness, Education and Training",
                "requirement_description": "Personnel of the organization and, where relevant, contractors and users of third party services shall receive appropriate information security awareness, education and training and regular updates on the organization's information security policy and topic-specific policies and procedures, as relevant for their job function",
                "objective_utilities": "Builds organizational information security competence and maintains current awareness of threats and procedures",
                "audit_question": "Is information security awareness, education, and training provided systematically to all personnel based on their roles and responsibilities?",
                "conformity_question": "Do personnel demonstrate understanding of information security requirements relevant to their job functions?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.4 Disciplinary Process",
                "requirement_description": "A formal disciplinary process shall be in place to take action against personnel who have committed an information security violation",
                "objective_utilities": "Provides deterrent effect and ensures consistent response to information security policy violations",
                "audit_question": "Is there a formal disciplinary process specifically addressing information security violations with clear procedures and consequences?",
                "conformity_question": "Are information security violations consistently addressed through the disciplinary process with appropriate corrective actions?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.5 Information Security Responsibilities after Termination or Change of Employment",
                "requirement_description": "Information security responsibilities and duties that remain valid after termination or change of employment shall be defined, enforced and communicated to the person",
                "objective_utilities": "Maintains information protection after employment relationship changes or ends",
                "audit_question": "Are post-employment information security responsibilities clearly defined, communicated, and legally enforceable?",
                "conformity_question": "Do former personnel understand and comply with ongoing information security obligations?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.6 Confidentiality or Non-disclosure Agreements",
                "requirement_description": "Confidentiality or non-disclosure agreements reflecting the organization's needs for the protection of information shall be identified, regularly reviewed and documented",
                "objective_utilities": "Provides legal protection for confidential information through binding agreements",
                "audit_question": "Are confidentiality and non-disclosure agreements systematically used, regularly reviewed, and appropriate for information protection needs?",
                "conformity_question": "Do confidentiality agreements effectively protect organizational information and are they consistently enforced?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.7 Remote Working",
                "requirement_description": "Security measures shall be implemented when personnel are working remotely to protect information that is accessed, processed or stored outside the organization's premises",
                "objective_utilities": "Extends security controls to remote work environments and mobile computing scenarios",
                "audit_question": "Are appropriate security measures implemented and maintained for remote working arrangements?",
                "conformity_question": "Do remote workers consistently apply security measures and have secure access to required information and systems?"
            },
            {
                "chapter_title": "A.6 - People Controls (8 controls)",
                "objective_title": "A.6.8 Information Security Event Reporting",
                "requirement_description": "The organization shall provide personnel with a point of contact to report observed or suspected information security events through appropriate channels in a timely manner",
                "objective_utilities": "Enables early detection and response to information security events through personnel awareness",
                "audit_question": "Are clear reporting channels established for personnel to report observed or suspected information security events?",
                "conformity_question": "Do personnel understand how to report security events and feel confident doing so without fear of reprisal?"
            },
            
            # A.7 - Physical and Environmental Security (14 controls)
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.1 Physical Security Perimeters",
                "requirement_description": "Physical security perimeters shall be defined and used to protect areas that contain information and information processing facilities",
                "objective_utilities": "Provides first line of physical defense against unauthorized access to sensitive areas",
                "audit_question": "Are physical security perimeters clearly defined and implemented around areas containing information and information processing facilities?",
                "conformity_question": "Do physical perimeters provide effective protection appropriate to the sensitivity of the areas they protect?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.2 Physical Entry",
                "requirement_description": "Secure areas shall be protected by appropriate entry controls to ensure that only authorized personnel are allowed access",
                "objective_utilities": "Prevents unauthorized physical access to sensitive areas and information processing facilities",
                "audit_question": "Are appropriate entry controls implemented to ensure only authorized personnel can access secure areas?",
                "conformity_question": "Do physical access controls effectively verify authorization and maintain access logs for accountability?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.3 Protection Against Environmental Threats",
                "requirement_description": "Protection against environmental threats, natural disasters, malicious attack or accidents shall be designed and implemented",
                "objective_utilities": "Maintains availability and integrity of information systems against environmental hazards",
                "audit_question": "Are protection measures implemented against identified environmental threats including natural disasters and malicious attacks?",
                "conformity_question": "Do environmental protection measures effectively address all significant threats identified in risk assessments?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.4 Physical Security Monitoring",
                "requirement_description": "Premises shall be continuously monitored for unauthorized physical access",
                "objective_utilities": "Provides detection capability and deters unauthorized physical access attempts",
                "audit_question": "Is continuous monitoring implemented for premises containing sensitive information and processing facilities?",
                "conformity_question": "Does physical monitoring provide effective coverage and timely detection of unauthorized access attempts?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.5 Working in Secure Areas",
                "requirement_description": "Procedures for working in secure areas shall be designed and implemented",
                "objective_utilities": "Maintains security through procedural controls that complement physical security measures",
                "audit_question": "Are documented procedures established and followed for all work activities within secure areas?",
                "conformity_question": "Do personnel consistently follow secure area procedures and understand their security importance?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.6 Delivery and Loading Areas",
                "requirement_description": "Access points such as delivery and loading areas and other points where unauthorized persons could enter the premises shall be controlled and, if possible, isolated from information processing facilities",
                "objective_utilities": "Prevents unauthorized access through service and delivery entry points",
                "audit_question": "Are delivery and loading areas appropriately controlled and isolated from information processing facilities?",
                "conformity_question": "Do delivery area controls effectively prevent unauthorized access while maintaining operational efficiency?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.7 Clear Desk and Clear Screen",
                "requirement_description": "A clear desk policy for papers and removable storage media and a clear screen policy for information processing facilities shall be adopted",
                "objective_utilities": "Reduces risk of unauthorized information disclosure through unattended workstations and documents",
                "audit_question": "Are clear desk and clear screen policies implemented and consistently followed throughout the organization?",
                "conformity_question": "Do workstations and work areas consistently maintain clear desk and screen requirements during and after work hours?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.8 Equipment Siting and Protection",
                "requirement_description": "Equipment shall be sited securely and protected",
                "objective_utilities": "Maintains availability and prevents theft, damage, or unauthorized access to information processing equipment",
                "audit_question": "Is information processing equipment sited and protected appropriately based on environmental and security risk assessments?",
                "conformity_question": "Does equipment placement and protection effectively minimize security and environmental risks?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.9 Security of Assets Off-premises",
                "requirement_description": "Assets located away from the organization's premises shall be protected",
                "objective_utilities": "Extends security controls to assets outside organizational premises including mobile devices and remote work equipment",
                "audit_question": "Are off-premises assets identified, tracked, and protected with security measures appropriate to their location and use?",
                "conformity_question": "Do off-site security measures provide protection equivalent to on-premises controls based on risk assessment?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.10 Storage Media",
                "requirement_description": "Storage media shall be managed securely in accordance with the requirements of the information classification scheme adopted by the organization",
                "objective_utilities": "Protects information stored on various media types based on sensitivity and classification requirements",
                "audit_question": "Is storage media managed securely throughout its lifecycle according to information classification requirements?",
                "conformity_question": "Are media handling, storage, and disposal procedures consistently followed based on information sensitivity?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.11 Supporting Utilities",
                "requirement_description": "Information processing facilities shall be protected from power failures and other disruptions caused by failures in supporting utilities",
                "objective_utilities": "Maintains system availability through reliable supporting infrastructure and utility services",
                "audit_question": "Are information processing facilities protected against power failures and other utility disruptions through appropriate backup systems?",
                "conformity_question": "Do utility protection measures ensure continued operation during various types of infrastructure failures?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.12 Cabling Security",
                "requirement_description": "Cables carrying data or supporting information services shall be protected from interception, interference or damage",
                "objective_utilities": "Prevents unauthorized access to data and maintains system availability by protecting physical communications infrastructure",
                "audit_question": "Are data and communications cables appropriately protected from interception, interference, and physical damage?",
                "conformity_question": "Do cable protection measures address both security and availability risks throughout cable runs and connection points?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.13 Equipment Maintenance",
                "requirement_description": "Equipment shall be maintained correctly to ensure continued availability, integrity and confidentiality of information",
                "objective_utilities": "Ensures reliable equipment operation while maintaining security during maintenance activities",
                "audit_question": "Is equipment maintained according to manufacturer specifications with appropriate security controls during maintenance activities?",
                "conformity_question": "Do maintenance procedures maintain information security and system integrity throughout the maintenance lifecycle?"
            },
            {
                "chapter_title": "A.7 - Physical and Environmental Security (14 controls)",
                "objective_title": "A.7.14 Secure Disposal or Reuse of Equipment",
                "requirement_description": "Items of equipment containing data shall be verified to ensure that any sensitive data and licensed software has been removed or securely overwritten prior to disposal or reuse",
                "objective_utilities": "Prevents information disclosure through disposed or reused equipment",
                "audit_question": "Are procedures implemented to securely remove or overwrite sensitive data before equipment disposal or reuse?",
                "conformity_question": "Do disposal and reuse procedures ensure complete sanitization of information and licensed software?"
            },
            
            # A.8 - Technology Controls (34 controls)
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.1 User Endpoint Devices",
                "requirement_description": "Information stored on, processed by or accessible via user endpoint devices shall be protected",
                "objective_utilities": "Secures devices that access organizational information including laptops, mobile devices, and remote access equipment",
                "audit_question": "Are user endpoint devices managed with security controls appropriate to the information they access and process?",
                "conformity_question": "Do endpoint device security measures effectively protect information regardless of device location or connectivity?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.2 Privileged Access Rights",
                "requirement_description": "The allocation and use of privileged access rights shall be restricted and managed",
                "objective_utilities": "Reduces risks associated with elevated system privileges through controlled allocation and monitoring",
                "audit_question": "Are privileged access rights allocated, managed, and monitored according to the principle of least privilege?",
                "conformity_question": "Is the use of privileged access rights logged, reviewed, and justified based on business requirements?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.3 Information Access Restriction",
                "requirement_description": "Access to information and application system functions shall be restricted in accordance with the access control policy",
                "objective_utilities": "Ensures information access is limited to authorized users and purposes based on business need",
                "audit_question": "Is access to information and application systems restricted according to documented access control policies?",
                "conformity_question": "Do access restrictions align with user roles, business requirements, and information classification levels?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.4 Access to Source Code",
                "requirement_description": "Read and write access to source code, development tools and software libraries shall be appropriately managed",
                "objective_utilities": "Protects intellectual property and prevents unauthorized modifications to software systems",
                "audit_question": "Is access to source code and development tools appropriately controlled and monitored?",
                "conformity_question": "Are source code access controls based on development roles and segregation of duties principles?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.5 Secure Authentication",
                "requirement_description": "Secure authentication technologies and procedures shall be implemented based on information access restrictions and the topic-specific policy on access control",
                "objective_utilities": "Strengthens identity verification and access control through appropriate authentication mechanisms",
                "audit_question": "Are authentication technologies implemented based on risk assessment and access control requirements?",
                "conformity_question": "Do authentication procedures provide appropriate security levels for different types of system access?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.6 Capacity Management",
                "requirement_description": "The use of resources shall be monitored and tuned and projections of future capacity requirements shall be made to ensure the required system performance",
                "objective_utilities": "Maintains system availability and performance through proactive resource management",
                "audit_question": "Is system capacity monitored, tuned, and planned based on performance requirements and growth projections?",
                "conformity_question": "Are capacity management processes effective in preventing performance degradation and availability issues?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.7 Protection Against Malware",
                "requirement_description": "Protection against malware shall be implemented and supported by appropriate user awareness",
                "objective_utilities": "Prevents malware infections and reduces their impact through technical controls and user education",
                "audit_question": "Are malware protection controls implemented, maintained, and supported by user awareness programs?",
                "conformity_question": "Do malware protection measures provide comprehensive coverage across all system types and attack vectors?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.8 Management of Technical Vulnerabilities",
                "requirement_description": "Information about technical vulnerabilities of information systems being used shall be obtained in a timely manner, the organization's exposure to such vulnerabilities evaluated and appropriate measures taken to address the associated risk",
                "objective_utilities": "Reduces risk from known vulnerabilities through systematic identification, assessment, and remediation",
                "audit_question": "Are technical vulnerabilities systematically identified, assessed, and remediated within appropriate timeframes?",
                "conformity_question": "Is vulnerability management integrated with risk assessment and patch management processes?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.9 Configuration Management",
                "requirement_description": "Configurations, including security configurations, of hardware, software, services and networks shall be established, documented, implemented, monitored and reviewed",
                "objective_utilities": "Maintains secure and consistent system configurations throughout the technology environment",
                "audit_question": "Are system configurations established, documented, and maintained according to security baselines?",
                "conformity_question": "Is configuration management implemented with appropriate change control and monitoring processes?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.10 Information Deletion",
                "requirement_description": "Information stored in information systems, devices or in any other storage media shall be deleted when no longer required",
                "objective_utilities": "Reduces information exposure risk and supports privacy compliance through systematic data removal",
                "audit_question": "Is information securely deleted from systems and storage media when no longer required?",
                "conformity_question": "Do deletion procedures ensure information cannot be recovered and comply with retention requirements?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.11 Data Masking",
                "requirement_description": "Data masking shall be used in accordance with the organization's topic-specific policy on access control and other related topic-specific policies and business requirements",
                "objective_utilities": "Protects sensitive data in non-production environments while maintaining data utility for testing and development",
                "audit_question": "Is data masking implemented where appropriate to protect sensitive information in non-production environments?",
                "conformity_question": "Do data masking techniques provide adequate protection while maintaining data utility for authorized purposes?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.12 Data Leakage Prevention",
                "requirement_description": "Data leakage prevention measures shall be applied to systems, networks and any other devices that process, store or transmit sensitive information",
                "objective_utilities": "Prevents unauthorized disclosure of sensitive information through technical monitoring and control mechanisms",
                "audit_question": "Are data leakage prevention controls implemented across systems, networks, and devices handling sensitive information?",
                "conformity_question": "Do DLP measures effectively detect and prevent unauthorized information disclosure attempts?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.13 Information Backup",
                "requirement_description": "Backup copies of information, software and system images shall be taken and tested regularly in accordance with an agreed backup policy",
                "objective_utilities": "Ensures information availability and recovery capability through systematic backup processes",
                "audit_question": "Are backup copies of information and systems taken and tested regularly according to documented backup policies?",
                "conformity_question": "Can backup systems effectively restore information and systems within required recovery timeframes?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.14 Redundancy of Information Processing Facilities",
                "requirement_description": "Information processing facilities shall be implemented with sufficient redundancy to meet availability requirements",
                "objective_utilities": "Maintains service availability through redundant systems and infrastructure components",
                "audit_question": "Are information processing facilities implemented with redundancy appropriate to availability requirements?",
                "conformity_question": "Do redundancy measures effectively maintain service availability during component failures?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.15 Logging",
                "requirement_description": "Logs that record activities, exceptions, faults and other relevant events shall be produced, stored, protected and analysed",
                "objective_utilities": "Enables detection, investigation, and forensics of security events through comprehensive logging",
                "audit_question": "Are comprehensive logs produced, protected, and analyzed for security-relevant activities and events?",
                "conformity_question": "Do logging mechanisms provide adequate information for security monitoring and incident investigation?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.16 Monitoring Activities",
                "requirement_description": "Networks, systems and applications shall be monitored for anomalous behaviour and appropriate actions taken to evaluate potential information security incidents",
                "objective_utilities": "Provides early detection and response capability for security threats and anomalous activities",
                "audit_question": "Are networks, systems, and applications monitored for security threats and anomalous behavior?",
                "conformity_question": "Does security monitoring effectively detect potential incidents and trigger appropriate response actions?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.17 Clock Synchronisation",
                "requirement_description": "The clocks of information processing systems used by the organization shall be synchronised to a single reference time source",
                "objective_utilities": "Ensures accurate timestamps for logging, forensics, compliance, and system coordination",
                "audit_question": "Are system clocks synchronized to authoritative time sources across all information processing systems?",
                "conformity_question": "Is time synchronization maintained consistently and monitored for accuracy across the technology environment?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.18 Use of Utility Programs",
                "requirement_description": "The use of utility programs that might be capable of overriding system and application controls shall be restricted and tightly controlled",
                "objective_utilities": "Prevents unauthorized system access and modification through privileged utility programs",
                "audit_question": "Is the use of system utility programs that can bypass controls appropriately restricted and monitored?",
                "conformity_question": "Are utility program controls effective in preventing unauthorized access while supporting legitimate administrative functions?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.19 Installation of Software on Operational Systems",
                "requirement_description": "Procedures shall be implemented to control the installation of software on operational systems",
                "objective_utilities": "Prevents unauthorized software installation and maintains system integrity through controlled software management",
                "audit_question": "Are procedures implemented to control and authorize software installation on operational systems?",
                "conformity_question": "Do software installation controls effectively prevent unauthorized software while supporting business requirements?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.20 Networks Security Management",
                "requirement_description": "Networks and network devices shall be managed and controlled to protect information in systems and applications",
                "objective_utilities": "Protects information during network transmission and maintains network infrastructure security",
                "audit_question": "Are networks and network devices managed with appropriate security controls to protect information transmission?",
                "conformity_question": "Do network security measures address identified threats and maintain information confidentiality and integrity?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.21 Security of Network Services",
                "requirement_description": "Security mechanisms, service levels and service requirements of network services shall be identified, implemented and monitored",
                "objective_utilities": "Ensures network services meet security requirements and maintain agreed service levels",
                "audit_question": "Are security requirements for network services identified, implemented, and monitored according to service agreements?",
                "conformity_question": "Do network services consistently maintain required security levels and performance standards?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.22 Segregation of Networks",
                "requirement_description": "Groups of information services, users and information systems shall be segregated on networks",
                "objective_utilities": "Reduces security incident impact and limits unauthorized access through network segmentation",
                "audit_question": "Is network segregation implemented to separate different user groups and information services based on security requirements?",
                "conformity_question": "Does network segmentation effectively limit lateral movement and unauthorized access between network segments?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.23 Web Filtering",
                "requirement_description": "Access to external websites shall be managed to reduce exposure to malicious content",
                "objective_utilities": "Reduces risks from malicious websites and inappropriate content through controlled web access",
                "audit_question": "Is web filtering implemented to manage access to external websites and reduce exposure to malicious content?",
                "conformity_question": "Do web filtering controls effectively balance security protection with business productivity requirements?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.24 Use of Cryptography",
                "requirement_description": "Rules for the effective use of cryptography, including cryptographic key management, shall be defined and implemented",
                "objective_utilities": "Provides strong protection for information confidentiality, integrity, and authenticity through cryptographic controls",
                "audit_question": "Are cryptographic controls implemented with appropriate key management based on information protection requirements?",
                "conformity_question": "Do cryptographic implementations follow established standards and effectively protect sensitive information?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.25 Secure System Development Life Cycle",
                "requirement_description": "Rules for the secure development of software and systems shall be established and applied",
                "objective_utilities": "Integrates security throughout system development processes from requirements through deployment",
                "audit_question": "Are secure development rules established and systematically applied throughout the system development lifecycle?",
                "conformity_question": "Do development processes include appropriate security reviews, testing, and approval gates?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.26 Application Security Requirements",
                "requirement_description": "Information security requirements shall be identified, specified and approved when developing or acquiring applications",
                "objective_utilities": "Ensures applications meet security requirements from specification through deployment",
                "audit_question": "Are information security requirements systematically identified and approved for application development and acquisition?",
                "conformity_question": "Do applications consistently meet specified security requirements as verified through testing and review?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.27 Secure System Architecture and Engineering Principles",
                "requirement_description": "Principles for engineering secure systems shall be established, documented, maintained and applied to any information system implementation efforts",
                "objective_utilities": "Builds security into system foundations through established architectural principles and engineering practices",
                "audit_question": "Are secure system architecture and engineering principles established and applied to system implementation efforts?",
                "conformity_question": "Do system architectures consistently incorporate security principles and address identified threats?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.28 Secure Coding",
                "requirement_description": "Secure coding principles shall be applied to software development",
                "objective_utilities": "Reduces application vulnerabilities through secure development practices and coding standards",
                "audit_question": "Are secure coding principles systematically applied in software development processes?",
                "conformity_question": "Do coding practices effectively prevent common security vulnerabilities and follow established security standards?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.29 Security Testing in Development and Acceptance",
                "requirement_description": "Security testing processes shall be defined and implemented in the development life cycle",
                "objective_utilities": "Validates security implementation and identifies vulnerabilities before production deployment",
                "audit_question": "Are security testing processes integrated into development and acceptance testing phases?",
                "conformity_question": "Does security testing effectively identify and address vulnerabilities before system deployment?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.30 Outsourced Development",
                "requirement_description": "The organization shall direct, monitor and review the information security activities of outsourced system development",
                "objective_utilities": "Extends security controls and oversight to outsourced development activities and vendors",
                "audit_question": "Are outsourced development activities monitored and reviewed for compliance with information security requirements?",
                "conformity_question": "Do outsourced developers consistently meet organizational security standards and contractual obligations?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.31 Separation of Development, Test and Production Environments",
                "requirement_description": "Development, testing and production environments shall be separated and secured",
                "objective_utilities": "Prevents production system compromise through development activities and maintains data integrity",
                "audit_question": "Are development, test, and production environments appropriately separated with distinct security controls?",
                "conformity_question": "Do environment separation controls effectively prevent unauthorized access and maintain production system integrity?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.32 Change Management",
                "requirement_description": "Changes to information processing facilities and information systems shall be subject to change management procedures",
                "objective_utilities": "Maintains system integrity and security through controlled change processes",
                "audit_question": "Are changes to information systems managed through formal change management procedures?",
                "conformity_question": "Do change management processes maintain system security and stability while enabling necessary modifications?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.33 Test Information",
                "requirement_description": "Test information shall be appropriately selected, protected and controlled",
                "objective_utilities": "Protects sensitive information used in testing environments and prevents unauthorized disclosure",
                "audit_question": "Is test information appropriately selected, protected, and managed throughout the testing lifecycle?",
                "conformity_question": "Do test data management practices effectively protect sensitive information while supporting testing objectives?"
            },
            {
                "chapter_title": "A.8 - Technology Controls (34 controls)",
                "objective_title": "A.8.34 Protection of Information Systems During Audit Testing",
                "requirement_description": "Audit tests and other assurance activities involving assessment of operational systems shall be planned and agreed between the tester and appropriate management to minimize disruptions to business processes",
                "objective_utilities": "Maintains system availability and security during audit and assessment activities",
                "audit_question": "Are audit and assessment activities planned and coordinated to minimize disruption to operational systems?",
                "conformity_question": "Do audit procedures protect system availability and integrity while providing necessary assurance activities?"
            }
        ]
        
        return iso27001_items