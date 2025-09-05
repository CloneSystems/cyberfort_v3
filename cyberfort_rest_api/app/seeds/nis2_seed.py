# app/seeds/nis2_seed.py
import logging
from .base_seed import BaseSeed
from app.models import models

logger = logging.getLogger(__name__)


class NIS2Seed(BaseSeed):
    """Seed NIS2 framework and its associated questions"""

    def __init__(self, db, organizations, assessment_types):
        super().__init__(db)
        self.organizations = organizations
        self.assessment_types = assessment_types

    def seed(self) -> dict:
        logger.info("Creating NIS2 framework and questions...")

        # Get default organization (assuming first one is default)
        default_org = list(self.organizations.values())[0]
        conformity_assessment_type = self.assessment_types["conformity"]
        audit_assessment_type = self.assessment_types["audit"]

        # Create NIS2 Framework
        nis2_framework, created = self.get_or_create(
            models.Framework,
            {"name": "NIS2", "organisation_id": default_org.id},
            {
                "name": "NIS2",
                "description": "NIS2 Directive (EU) 2022/2555 cybersecurity compliance framework",
                "organisation_id": default_org.id
            }
        )

        # Parse NIS2 data from the markdown structure
        nis2_data = self._parse_nis2_data()
        
        # Create conformity questions
        conformity_questions = []
        for i, item in enumerate(nis2_data):
            if item['conformity_question']:
                question, created = self.get_or_create(
                    models.Question,
                    {
                        "text": item['conformity_question'],
                        "assessment_type_id": conformity_assessment_type.id
                    },
                    {
                        "text": item['conformity_question'],
                        "description": f"NIS2 conformity question for {item['objective_title']}",
                        "mandatory": True,
                        "assessment_type_id": conformity_assessment_type.id
                    }
                )
                conformity_questions.append(question)

                # Create framework-question relationship
                framework_question, created = self.get_or_create(
                    models.FrameworkQuestion,
                    {
                        "framework_id": nis2_framework.id,
                        "question_id": question.id
                    },
                    {
                        "framework_id": nis2_framework.id,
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
        
        for i, item in enumerate(nis2_data):
            if item['audit_question']:
                question, created = self.get_or_create(
                    models.Question,
                    {
                        "text": item['audit_question'],
                        "assessment_type_id": audit_assessment_type.id
                    },
                    {
                        "text": item['audit_question'],
                        "description": f"NIS2 audit question for {item['objective_title']}",
                        "mandatory": True,
                        "assessment_type_id": audit_assessment_type.id
                    }
                )
                audit_questions.append(question)

                # Create framework-question relationship
                framework_question, created = self.get_or_create(
                    models.FrameworkQuestion,
                    {
                        "framework_id": nis2_framework.id,
                        "question_id": question.id
                    },
                    {
                        "framework_id": nis2_framework.id,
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

        for item in nis2_data:
            chapter_title = item['chapter_title']
            
            # Create or get chapter
            if chapter_title not in chapters_dict:
                chapter, created = self.get_or_create(
                    models.Chapters,
                    {
                        "title": chapter_title,
                        "framework_id": nis2_framework.id
                    },
                    {
                        "title": chapter_title,
                        "framework_id": nis2_framework.id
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
            "frameworks": {"NIS2": nis2_framework},
            "nis2_conformity_questions": conformity_questions,
            "nis2_audit_questions": audit_questions,
            "nis2_chapters": list(chapters_dict.values()),
            "nis2_objectives": objectives
        }

    def _parse_nis2_data(self):
        """Parse the NIS2 data structure from the markdown file content"""
        # Complete NIS2 data extracted from the markdown file
        nis2_items = [
            {
                "chapter_title": "NIS2 Article 21.2(a) - Cybersecurity Risk Management Measures / Risk Analysis and Information System Security Policies",
                "objective_title": "Cybersecurity Risk Assessment and Policy Framework",
                "requirement_description": "Policies on risk analysis and information system security covering the cybersecurity risks faced by each entity, taking into account sector-specific elements",
                "objective_utilities": "Establishes systematic approach to cybersecurity risk identification, assessment, and management appropriate to the entity's sector and risk profile",
                "audit_question": "Are cybersecurity risk analysis policies documented and do they address sector-specific cybersecurity risks?",
                "conformity_question": "Do risk analysis procedures systematically identify and assess cybersecurity risks across all business functions and technical systems?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(b) - Cybersecurity Risk Management Measures / Incident Handling",
                "objective_title": "Cybersecurity Incident Response Management",
                "requirement_description": "Incident handling procedures covering detection, response, and recovery from cybersecurity incidents",
                "objective_utilities": "Ensures systematic and effective response to cybersecurity incidents to minimize impact and restore normal operations",
                "audit_question": "Are incident handling procedures documented covering detection, response, and recovery phases of cybersecurity incidents?",
                "conformity_question": "Can the entity effectively detect, respond to, and recover from cybersecurity incidents within appropriate timeframes?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(c) - Cybersecurity Risk Management Measures / Business Continuity and Crisis Management",
                "objective_title": "Business Continuity and Crisis Management Planning",
                "requirement_description": "Business continuity, such as backup management and disaster recovery, and crisis management",
                "objective_utilities": "Maintains critical business operations and services during cybersecurity incidents and other disruptions",
                "audit_question": "Are business continuity plans documented and tested, including backup management and disaster recovery procedures?",
                "conformity_question": "Can the entity maintain critical operations and recover from disruptions within acceptable time and recovery point objectives?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(d) - Cybersecurity Risk Management Measures / Supply Chain Security",
                "objective_title": "Supply Chain Cybersecurity Management",
                "requirement_description": "Supply chain security, including security-related aspects concerning the relationships between each entity and its direct suppliers or service providers",
                "objective_utilities": "Manages cybersecurity risks from suppliers and service providers that could impact the entity's operations",
                "audit_question": "Are supply chain cybersecurity risks assessed and managed through formal procedures and contractual requirements?",
                "conformity_question": "Do supplier relationships include appropriate cybersecurity requirements and monitoring mechanisms?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(e) - Cybersecurity Risk Management Measures / Systems Acquisition, Development and Maintenance",
                "objective_title": "Secure System Lifecycle Management",
                "requirement_description": "Security in network and information systems acquisition, development and maintenance, including vulnerability handling and disclosure",
                "objective_utilities": "Ensures cybersecurity is integrated throughout system lifecycle from acquisition through maintenance and disposal",
                "audit_question": "Are security requirements integrated into system acquisition, development, and maintenance processes, including vulnerability management?",
                "conformity_question": "Do system lifecycle processes address cybersecurity requirements and include vulnerability handling procedures?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(f) - Cybersecurity Risk Management Measures / Effectiveness Assessment Policies and Procedures",
                "objective_title": "Cybersecurity Measure Effectiveness Assessment",
                "requirement_description": "Policies and procedures to assess the effectiveness of cybersecurity risk management measures",
                "objective_utilities": "Provides systematic evaluation of cybersecurity control effectiveness and drives continuous improvement",
                "audit_question": "Are policies and procedures established to regularly assess and measure cybersecurity risk management measure effectiveness?",
                "conformity_question": "Do effectiveness assessments result in documented improvements to cybersecurity risk management measures?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(g) - Cybersecurity Risk Management Measures / Basic Cyber Hygiene and Training",
                "objective_title": "Cybersecurity Hygiene and Awareness",
                "requirement_description": "Basic cyber hygiene practices and cybersecurity training",
                "objective_utilities": "Builds organizational cybersecurity culture and capability through education and fundamental security practices",
                "audit_question": "Are basic cyber hygiene practices implemented and is cybersecurity training provided to relevant personnel?",
                "conformity_question": "Do personnel demonstrate understanding of cybersecurity risks and follow established cyber hygiene practices?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(h) - Cybersecurity Risk Management Measures / Cryptography and Encryption",
                "objective_title": "Cryptographic Protection Implementation",
                "requirement_description": "Policies and procedures regarding the use of cryptography and, where appropriate, encryption",
                "objective_utilities": "Provides strong protection for data confidentiality, integrity, and authenticity through appropriate cryptographic controls",
                "audit_question": "Are policies and procedures for cryptography and encryption use documented and implemented based on risk assessment?",
                "conformity_question": "Do cryptographic implementations follow current standards and effectively protect sensitive information?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(i) - Cybersecurity Risk Management Measures / Human Resources Security and Access Control",
                "objective_title": "Personnel Security and Access Management",
                "requirement_description": "Human resources security, access control policies and asset management",
                "objective_utilities": "Ensures appropriate personnel security measures and systematic access control based on business requirements",
                "audit_question": "Are human resources security measures, access control policies, and asset management procedures documented and implemented?",
                "conformity_question": "Is access to systems and information appropriately controlled based on personnel roles and business requirements?"
            },
            {
                "chapter_title": "NIS2 Article 21.2(j) - Cybersecurity Risk Management Measures / Multi-factor Authentication and Secure Communications",
                "objective_title": "Authentication and Communication Security",
                "requirement_description": "The use, where appropriate, of multi-factor authentication or continuous authentication solutions, secured voice, video and text communications and secured emergency communication systems within the entity for the personnel in charge of managing the cybersecurity incidents",
                "objective_utilities": "Strengthens authentication mechanisms and ensures secure communications, especially for incident response personnel",
                "audit_question": "Are multi-factor authentication and secure communication systems implemented where appropriate, particularly for cybersecurity incident management personnel?",
                "conformity_question": "Do authentication and communication security measures provide adequate protection for system access and incident communications?"
            },
            {
                "chapter_title": "NIS2 Article 20.1 - Management Responsibility / Management Body Approval and Oversight",
                "objective_title": "Executive Cybersecurity Accountability",
                "requirement_description": "The management body of the entity shall approve the cybersecurity risk-management measures taken by that entity and be trained to understand and assess those measures",
                "objective_utilities": "Establishes clear management accountability and ensures cybersecurity receives appropriate executive attention and oversight",
                "audit_question": "Does the management body formally approve cybersecurity risk management measures and receive appropriate training?",
                "conformity_question": "Can management demonstrate understanding of cybersecurity risks and their oversight responsibilities?"
            },
            {
                "chapter_title": "NIS2 Article 20.2 - Management Responsibility / Management Training Requirements",
                "objective_title": "Management Cybersecurity Competence",
                "requirement_description": "Member States shall ensure that management bodies receive cybersecurity training to gain sufficient knowledge and skills to understand and assess cybersecurity risk and its impact on the services provided by the entity",
                "objective_utilities": "Builds management capability to make informed decisions about cybersecurity investments and risk tolerance",
                "audit_question": "Have management body members received cybersecurity training appropriate to their oversight responsibilities?",
                "conformity_question": "Do management personnel demonstrate adequate cybersecurity competence for effective risk oversight and decision-making?"
            },
            {
                "chapter_title": "NIS2 Article 23.1 - Reporting Obligations / Early Warning (24-hour notification)",
                "objective_title": "Rapid Incident Notification",
                "requirement_description": "Submit early warning without undue delay and in any event within 24 hours of becoming aware of the significant cybersecurity incident",
                "objective_utilities": "Enables rapid coordination and response by national authorities to contain incident impact across sectors",
                "audit_question": "Can the entity identify significant cybersecurity incidents and report them to competent authorities within 24 hours?",
                "conformity_question": "Are incident reporting procedures established with clear criteria for determining reporting requirements?"
            },
            {
                "chapter_title": "NIS2 Article 23.2 - Reporting Obligations / Incident Report (within one month)",
                "objective_title": "Comprehensive Incident Documentation",
                "requirement_description": "Submit incident report without undue delay and in any event within one month of becoming aware of the significant cybersecurity incident",
                "objective_utilities": "Provides detailed incident information to support regulatory oversight and sector-wide threat intelligence",
                "audit_question": "Are detailed incident reports prepared and submitted within one month containing required information elements?",
                "conformity_question": "Do incident reports provide sufficient detail to support regulatory assessment and sector threat analysis?"
            },
            {
                "chapter_title": "NIS2 Article 23.3 - Reporting Obligations / Final Report (upon request)",
                "objective_title": "Post-Incident Analysis and Lessons Learned",
                "requirement_description": "Submit a final report, upon request from a competent authority or CSIRT, providing detailed description of relevant details and response measures",
                "objective_utilities": "Captures comprehensive incident analysis and improvement measures for regulatory review and sector learning",
                "audit_question": "Can the entity provide comprehensive final reports upon request including incident details and response effectiveness?",
                "conformity_question": "Do final reports demonstrate adequate incident analysis and identification of improvement measures?"
            },
            {
                "chapter_title": "NIS2 Article 23.4 - Reporting Obligations / Significant Impact Assessment",
                "objective_title": "Incident Significance Determination",
                "requirement_description": "Cybersecurity incidents shall be considered significant if they have caused or are capable of causing severe operational disruption of the services or financial loss for the entity concerned, or affected other natural or legal persons",
                "objective_utilities": "Provides criteria for determining when cybersecurity incidents require reporting to authorities",
                "audit_question": "Are criteria established for determining the significance of cybersecurity incidents for reporting purposes?",
                "conformity_question": "Can the entity consistently assess whether cybersecurity incidents meet significance thresholds for mandatory reporting?"
            },
            {
                "chapter_title": "NIS2 Article 22.1 - Coordinated Security Risk Assessments / National Risk Assessment Participation",
                "objective_title": "National Cybersecurity Risk Assessment Cooperation",
                "requirement_description": "Essential and important entities shall participate in any coordinated security risk assessments of critical supply chains at the request of competent national authorities",
                "objective_utilities": "Supports national cybersecurity situational awareness and coordinated risk management across critical sectors",
                "audit_question": "Does the entity have procedures for participating in coordinated security risk assessments when requested by national authorities?",
                "conformity_question": "Can the entity provide required information and cooperation for national coordinated security risk assessments?"
            },
            {
                "chapter_title": "NIS2 Articles 26-27 - Supervision / Essential Entities Supervision (Ex-ante)",
                "objective_title": "Proactive Supervision Compliance",
                "requirement_description": "Essential entities are subject to supervision by competent authorities including regular inspections and compliance assessments",
                "objective_utilities": "Ensures ongoing compliance with cybersecurity requirements through systematic oversight",
                "audit_question": "Does the entity cooperate with supervisory activities and maintain compliance with supervision requirements?",
                "conformity_question": "Can the entity demonstrate continuous compliance with cybersecurity measures during supervisory assessments?"
            },
            {
                "chapter_title": "NIS2 Articles 26-27 - Supervision / Important Entities Supervision (Ex-post)",
                "objective_title": "Reactive Supervision Compliance",
                "requirement_description": "Important entities are subject to ex-post supervision following identification of non-compliance or significant incidents",
                "objective_utilities": "Provides oversight mechanism for important entities triggered by compliance issues or incidents",
                "audit_question": "Does the entity have procedures for responding to supervisory activities following non-compliance identification?",
                "conformity_question": "Can the entity demonstrate compliance recovery and improvement following supervisory intervention?"
            },
            {
                "chapter_title": "NIS2 Article 29 - Enforcement Measures / Administrative Penalties and Corrective Measures",
                "objective_title": "Compliance Enforcement Response",
                "requirement_description": "Competent authorities may impose administrative fines and other corrective measures for non-compliance with cybersecurity requirements",
                "objective_utilities": "Provides enforcement mechanisms to ensure compliance with NIS2 requirements",
                "audit_question": "Does the entity have procedures for responding to enforcement actions and implementing corrective measures?",
                "conformity_question": "Can the entity demonstrate corrective action implementation and compliance restoration following enforcement measures?"
            },
            {
                "chapter_title": "NIS2 Articles 8-15 - Cooperation Framework / EU Cybersecurity Coordination",
                "objective_title": "European Cybersecurity Coordination",
                "requirement_description": "Cooperation through the Cooperation Group, CSIRTs Network, and cross-border incident response mechanisms",
                "objective_utilities": "Enables coordinated EU-wide response to cybersecurity threats and information sharing",
                "audit_question": "Are procedures established for supporting cross-border cybersecurity cooperation when required by national authorities?",
                "conformity_question": "Can the entity cooperate with national authorities in cross-border cybersecurity coordination efforts?"
            },
            {
                "chapter_title": "NIS2 Article 10 - CSIRTs Network / Computer Security Incident Response Team Coordination",
                "objective_title": "National CSIRT Coordination and Support",
                "requirement_description": "Cooperation with national Computer Security Incident Response Teams for incident response, threat intelligence, and technical support",
                "objective_utilities": "Provides access to specialized cybersecurity expertise and coordinated incident response capabilities",
                "audit_question": "Are procedures established for cooperating with national CSIRTs during cybersecurity incidents and threat response?",
                "conformity_question": "Does incident response planning include coordination with national and EU-level CSIRTs for technical support and information sharing?"
            },
            {
                "chapter_title": "NIS2 Article 2 - Scope / Entity Size and Sector Coverage",
                "objective_title": "NIS2 Applicability Determination",
                "requirement_description": "Applies to medium and large entities in essential and important sectors based on Commission Recommendation 2003/361/EC criteria",
                "objective_utilities": "Defines which organizations must comply with NIS2 cybersecurity requirements",
                "audit_question": "Has the entity correctly determined its applicability under NIS2 based on size thresholds and sector classification?",
                "conformity_question": "Does the entity meet the criteria for medium or large enterprise classification in a covered sector under NIS2?"
            },
            {
                "chapter_title": "NIS2 Recital 26 - Proportionality / Risk-Based Implementation Approach",
                "objective_title": "Proportionate Cybersecurity Measures",
                "requirement_description": "Cybersecurity measures should be appropriate to the risk posed, proportionate to entity size and exposure, and cost-effective",
                "objective_utilities": "Ensures cybersecurity investments are appropriate to actual risk levels and organizational capabilities",
                "audit_question": "Are cybersecurity measures implemented proportionally based on comprehensive risk assessment and organizational size?",
                "conformity_question": "Do implemented measures demonstrate appropriate balance between security improvement and implementation cost?"
            },
            {
                "chapter_title": "NIS2 Article 21.1 - Proportionality Principle / Appropriate and Proportionate Measures",
                "objective_title": "Risk-Proportionate Security Implementation",
                "requirement_description": "Entities shall take appropriate and proportionate technical, operational and organizational measures to manage cybersecurity risks",
                "objective_utilities": "Ensures cybersecurity measures are tailored to actual risk levels and organizational context",
                "audit_question": "Are cybersecurity measures appropriate to identified risks and proportionate to the entity's size and risk exposure?",
                "conformity_question": "Do cybersecurity investments demonstrate cost-effectiveness while addressing identified risks adequately?"
            },
            {
                "chapter_title": "NIS2 Recital 90 - State of the Art / Current Technology Standards",
                "objective_title": "Technology Best Practice Implementation",
                "requirement_description": "Cybersecurity measures should reflect state-of-the-art technological developments and cybersecurity best practices",
                "objective_utilities": "Ensures cybersecurity measures keep pace with evolving technology and threat landscape",
                "audit_question": "Are cybersecurity measures based on current technological standards and recognized best practices?",
                "conformity_question": "Do implemented technologies and practices reflect current state-of-the-art cybersecurity capabilities?"
            },
            {
                "chapter_title": "NIS2 Article 39.1 - Transposition Timeline / Member State Implementation Deadline",
                "objective_title": "National Implementation Compliance",
                "requirement_description": "Member States were required to transpose NIS2 into national law by 17 October 2024",
                "objective_utilities": "Establishes timeline for national implementation and entity compliance obligations",
                "audit_question": "Does the entity comply with requirements as implemented in applicable Member State national law?",
                "conformity_question": "Are compliance procedures aligned with specific national transposition requirements and timelines?"
            },
            {
                "chapter_title": "NIS2 Article 39.2 - Application Timeline / Immediate Compliance Requirement",
                "objective_title": "Immediate Regulatory Compliance",
                "requirement_description": "NIS2 requirements apply immediately upon Member State transposition into national law",
                "objective_utilities": "Establishes when entities must demonstrate compliance with cybersecurity requirements",
                "audit_question": "Has the entity implemented required cybersecurity measures following national transposition deadlines?",
                "conformity_question": "Can the entity demonstrate compliance with NIS2 requirements from the effective date of national implementation?"
            },
            {
                "chapter_title": "NIS2 Annex I - Essential Entities / Critical Infrastructure Protection",
                "objective_title": "Critical Infrastructure Cybersecurity",
                "requirement_description": "Enhanced cybersecurity requirements for entities providing essential services across critical sectors",
                "objective_utilities": "Protects critical infrastructure services that other sectors and society depend upon",
                "audit_question": "Do cybersecurity measures address the critical infrastructure nature and dependencies of essential entity operations?",
                "conformity_question": "Are cybersecurity measures sufficient to protect critical infrastructure services from disruption?"
            },
            {
                "chapter_title": "NIS2 Annex II - Important Entities / Sector Service Continuity",
                "objective_title": "Important Service Provider Security",
                "requirement_description": "Cybersecurity requirements for entities providing important services that could impact economic and societal activities",
                "objective_utilities": "Maintains continuity of important services while supporting overall economic and social stability",
                "audit_question": "Do cybersecurity measures address the important service provider role and potential economic/social impacts?",
                "conformity_question": "Are cybersecurity measures adequate to maintain service continuity and minimize economic/social disruption?"
            },
            {
                "chapter_title": "NIS2 Recital 15 - GDPR Alignment / Data Protection Coordination",
                "objective_title": "Privacy and Cybersecurity Integration",
                "requirement_description": "NIS2 cybersecurity measures should complement and align with GDPR data protection requirements",
                "objective_utilities": "Ensures coordinated approach to cybersecurity and data protection compliance",
                "audit_question": "Are cybersecurity measures implemented in coordination with GDPR data protection requirements?",
                "conformity_question": "Do cybersecurity and data protection measures work together effectively without creating conflicts?"
            },
            {
                "chapter_title": "NIS2 Recital 16 - CER Directive Coordination / Critical Entity Resilience Alignment",
                "objective_title": "Resilience Framework Integration",
                "requirement_description": "NIS2 cybersecurity requirements complement CER Directive resilience requirements for critical entities",
                "objective_utilities": "Provides comprehensive resilience approach combining cybersecurity and physical resilience measures",
                "audit_question": "Are NIS2 cybersecurity measures coordinated with CER Directive resilience requirements where applicable?",
                "conformity_question": "Do cybersecurity and resilience measures provide comprehensive protection for critical entity operations?"
            },
            {
                "chapter_title": "NIS2 Recital 13 - Cyber Resilience Act Coordination / Product Security Alignment",
                "objective_title": "Product and Infrastructure Security Integration",
                "requirement_description": "NIS2 infrastructure security requirements should align with Cyber Resilience Act product security requirements",
                "objective_utilities": "Ensures comprehensive cybersecurity across both products and infrastructure used by covered entities",
                "audit_question": "Are infrastructure security measures coordinated with product security requirements where CRA applies?",
                "conformity_question": "Do product and infrastructure security measures provide integrated protection against cybersecurity threats?"
            }
        ]
        
        return nis2_items