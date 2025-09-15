# models.py
from sqlalchemy import Column, String, Boolean, Float, ForeignKey, Integer, DateTime, Text, func
from sqlalchemy.dialects.postgresql import UUID
from ..database.database import Base
import uuid


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.id"))
    organisation_id = Column(UUID(as_uuid=True), ForeignKey("organisations.id"))
    status = Column(String(50), nullable=False, default="pending_approval")  # pending_approval, active, inactive
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class Role(Base):
    __tablename__ = "roles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role_name = Column(String(50), unique=True, nullable=False)
    created_at = Column(DateTime, default=func.now())

class Framework(Base):
    __tablename__ = "frameworks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    organisation_id = Column(UUID(as_uuid=True), ForeignKey("organisations.id"))
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class AssessmentType(Base):
    __tablename__ = "assessment_types"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    type_name = Column(String(50), unique=True, nullable=False)
    created_at = Column(DateTime, default=func.now())


class Question(Base):
    __tablename__ = "questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    text = Column(Text, nullable=False)
    description = Column(Text)
    mandatory = Column(Boolean, default=False)
    assessment_type_id = Column(UUID(as_uuid=True), ForeignKey("assessment_types.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class FrameworkQuestion(Base):
    __tablename__ = "framework_questions"

    framework_id = Column(UUID(as_uuid=True), ForeignKey("frameworks.id"), primary_key=True)
    question_id = Column(UUID(as_uuid=True), ForeignKey("questions.id"), primary_key=True)
    order = Column(Integer, default=0)


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    framework_id = Column(UUID(as_uuid=True), ForeignKey("frameworks.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    assessment_type_id = Column(UUID(as_uuid=True), ForeignKey("assessment_types.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    completed_at = Column(DateTime, nullable=True)


class Answer(Base):
    __tablename__ = "answers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    assessment_id = Column(UUID(as_uuid=True), ForeignKey("assessments.id"), nullable=False)
    question_id = Column(UUID(as_uuid=True), ForeignKey("questions.id"), nullable=False)
    value = Column(String(50), nullable=True)
    notes = Column(Text)
    policy_id = Column(UUID(as_uuid=True), ForeignKey("policies.id"), nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(255), nullable=False)
    file_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)
    answer_id = Column(UUID(as_uuid=True), ForeignKey("answers.id", ondelete="SET NULL"), nullable=True)
    uploaded_at = Column(DateTime, default=func.now())

class Organisations(Base):
    __tablename__ = "organisations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    domain = Column(String(255), nullable=True)
    logo = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class Policies(Base):
    __tablename__ = "policies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    owner = Column(String(255), nullable=True)
    status_id = Column(UUID(as_uuid=True), ForeignKey("policy_statuses.id"), nullable=False)
    body = Column(Text, nullable=True)
    company_name = Column(String(255), nullable=True)
    organisation_id = Column(UUID(as_uuid=True), ForeignKey("organisations.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())

class PolicyStatuses(Base):
    __tablename__ = "policy_statuses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    status = Column(String(50), nullable=False) #Draft, Review, Ready for Approval, Approved

class PolicyFrameworks(Base):
    __tablename__ = "policy_frameworks"

    policy_id = Column(UUID(as_uuid=True), ForeignKey("policies.id"), primary_key=True)
    framework_id = Column(UUID(as_uuid=True), ForeignKey("frameworks.id"), primary_key=True)

class Chapters(Base):
    __tablename__ = "chapters"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    framework_id = Column(UUID(as_uuid=True), ForeignKey("frameworks.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class Objectives(Base):
    __tablename__ = "objectives"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    body = Column(Text, nullable=True)
    chapter_id = Column(UUID(as_uuid=True), ForeignKey("chapters.id"), nullable=False)
    requirement_description = Column(Text, nullable=True)
    objective_utilities = Column(Text, nullable=True)
    compliance_status_id = Column(UUID(as_uuid=True), ForeignKey("compliance_statuses.id"), nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class PolicyObjectives(Base):
    __tablename__ = "policy_objectives"

    policy_id = Column(UUID(as_uuid=True), ForeignKey("policies.id"), primary_key=True)
    objective_id = Column(UUID(as_uuid=True), ForeignKey("objectives.id"), primary_key=True)
    order = Column(Integer, default=0)

class Products(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_name = Column(String(255), nullable=False)
    product_version = Column(String(255), nullable=False)
    justification = Column(String(255), nullable=False)
    license_model = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    sbom = Column(Text, nullable=True)  # Software Bill of Materials
    product_status_id = Column(UUID(as_uuid=True), ForeignKey("product_statuses.id"), nullable=False)
    economic_operator_id = Column(UUID(as_uuid=True), ForeignKey("economic_operators.id"), nullable=False)
    product_type_id = Column(UUID(as_uuid=True), ForeignKey("product_types.id"), nullable=False)
    criticality_id = Column(UUID(as_uuid=True), ForeignKey("criticalities.id"), nullable=True)
    organisation_id = Column(UUID(as_uuid=True), ForeignKey("organisations.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class ProductStatuses(Base):
    __tablename__ = "product_statuses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    status = Column(String(50), nullable=False) #Live, Testing

class EconomicOperators(Base):
    __tablename__ = "economic_operators"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False) #Manufacturer, Importer, Distributor

class Criticalities(Base):
    __tablename__ = "criticalities"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    label = Column(String(500), nullable=False)  # Full title content
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class CriticalityOptions(Base):
    __tablename__ = "criticality_options"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    criticality_id = Column(UUID(as_uuid=True), ForeignKey("criticalities.id"), nullable=False)
    value = Column(String(500), nullable=False)  # The option value
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class ProductTypes(Base):
    __tablename__ = "product_types"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False) #Hardware, Software

#Risks
class Risks(Base):
    __tablename__ = "risks"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_type_id = Column(UUID(as_uuid=True), ForeignKey("product_types.id"), nullable=True)
    risk_category_name = Column(String(255), nullable=False)
    risk_category_description = Column(Text, nullable=True)
    risk_potential_impact = Column(Text, nullable=True)
    risk_control = Column(Text, nullable=True)
    likelihood = Column(UUID(as_uuid=True), ForeignKey("risk_severity.id"), nullable=False)
    residual_risk = Column(UUID(as_uuid=True), ForeignKey("risk_severity.id"), nullable=False)
    risk_severity_id = Column(UUID(as_uuid=True), ForeignKey("risk_severity.id"), nullable=False)
    risk_status_id = Column(UUID(as_uuid=True), ForeignKey("risk_status.id"), nullable=False)
    organisation_id = Column(UUID(as_uuid=True), ForeignKey("organisations.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class RiskCategories(Base):
    __tablename__ = "risk_categories"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    # Making product_type_id nullable to work with existing database schema
    product_type_id = Column(UUID(as_uuid=True), ForeignKey("product_types.id"), nullable=True)
    risk_category_name = Column(String(255), nullable=False)
    risk_category_description = Column(Text, nullable=True)
    risk_potential_impact = Column(Text, nullable=True)
    risk_control = Column(Text, nullable=True)

class RiskSeverity(Base):
    __tablename__ = "risk_severity"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    risk_severity_name = Column(String(255), nullable=False) #Low, Medium, High, Critical

class RiskStatuses(Base):
    __tablename__ = "risk_status"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    risk_status_name = Column(String(255), nullable=False) #Reduce, Avoid, Transfer, Share, Accept, Remediated

class ComplianceStatuses(Base):
    __tablename__ = "compliance_statuses"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    status_name = Column(String(255), nullable=False) #not assessed, not compliant, partially compliant, in review, compliant, not applicable

class SMTPConfiguration(Base):
    __tablename__ = "smtp_configurations"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    smtp_server = Column(String(255), nullable=False)
    smtp_port = Column(Integer, nullable=False)
    username = Column(String(255), nullable=False)
    password = Column(String(500), nullable=False)  # This should be encrypted in production
    use_tls = Column(Boolean, default=True)
    is_active = Column(Boolean, default=True)  # To support multiple configs but only one active
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class UserVerification(Base):
    __tablename__ = "user_verifications"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    verification_key = Column(UUID(as_uuid=True), unique=True, nullable=False, default=uuid.uuid4)
    email = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=func.now())


class History(Base):
    __tablename__ = "history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    table_name_changed = Column(String(100), nullable=False)  # products, policies, risks, objectives
    record_id = Column(String(255), nullable=False)  # ID of the record that was changed
    initial_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)  # User who created the record
    initial_user_email = Column(String(255), nullable=True)  # Store email for reference
    last_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)  # User who made the change
    last_user_email = Column(String(255), nullable=False)  # Store email for reference
    last_timestamp = Column(DateTime, default=func.now(), nullable=False)
    column_name = Column(String(100), nullable=True)  # Column that was changed (null for insert/delete)
    old_data = Column(Text, nullable=True)  # JSON string of old data
    new_data = Column(Text, nullable=True)  # JSON string of new data
    action = Column(String(20), nullable=False)  # insert, update, delete
    created_at = Column(DateTime, default=func.now())
