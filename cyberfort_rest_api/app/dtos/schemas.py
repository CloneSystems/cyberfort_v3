# schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
import uuid

# User schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role_id: str
    organisation_id: str
    status: str = "pending_approval"

class UserCreate(UserBase):
    password: str

class SimpleUserResponse(UserBase):
    id: uuid.UUID

class UserEmail(BaseModel):
    email: EmailStr

class UserStatusUpdate(BaseModel):
    status: str

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    role_id: str
    organisation_id: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

class FullUserResponse(BaseModel):
    id: uuid.UUID
    email: EmailStr
    role_id: uuid.UUID
    organisation_id: uuid.UUID
    status: str
    role_name: str
    organisation_name: str
    organisation_logo: Optional[str] = None


class UserCreateInOrganisation(BaseModel):
    email: EmailStr
    password: str
    role_id: str
    organisation_id: str

class UserRegistration(BaseModel):
    email: EmailStr
    password: str
    role_id: str
    organisation_id: str

class UserVerificationRegistration(BaseModel):
    email: EmailStr
    password: str

class ResendVerificationRequest(BaseModel):
    email: EmailStr

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class UserUpdateInOrganisation(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role_id: Optional[str] = None
    user_id: str

class OrganisationRequest(BaseModel):
    id: Optional[str] = None
    name: str
    domain: str
    logo: Optional[str] = None

class OrganisationResponse(BaseModel):
    id: uuid.UUID
    name: str
    domain: str
    logo: Optional[str] = None


class RoleResponse(BaseModel):
    id: uuid.UUID
    role_name: str


# Framework schemas
class FrameworkBase(BaseModel):
    name: str
    description: Optional[str] = None

class FrameworkCreate(FrameworkBase):
    force_create: Optional[bool] = False

class FrameworkAndUser(BaseModel):
    framework_id: str
    user_id: str

class FrameworkUserAndAssessmentType(BaseModel):
    framework_id: str
    user_id: str
    assessment_type_id: str

class FrameworkResponse(FrameworkBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    organisation_domain: Optional[str] = None

    class Config:
        orm_mode = True

# Question schemas
class QuestionBase(BaseModel):
    text: str
    description: Optional[str] = None
    mandatory: bool = False
    assessment_type_id: uuid.UUID

class QuestionCreate(QuestionBase):
    pass

class QuestionResponse(QuestionBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

class FrameworkIdsRequest(BaseModel):
    framework_ids: List[str]

class CloneFrameworksRequest(BaseModel):
    framework_ids: List[str]
    custom_name: Optional[str] = None
    target_organization_id: Optional[str] = None


class FrameworksQuestionsResponse(BaseModel):
    key: str
    framework_id: str
    question_id: str
    framework_name: str
    framework_description: str
    question_text: str
    is_question_mandatory: bool
    assessment_type: str


# Assessment schemas
class OnlyIdInStringFormat(BaseModel):
    id: str

class OnlyIdsInStringFormat(BaseModel):
    ids: List[str]

# Assessment Type schemas
class AssessmentTypeResponse(BaseModel):
    id: uuid.UUID
    type_name: str
    created_at: datetime

    class Config:
        orm_mode = True

class AssessmentBase(BaseModel):
    name: str
    framework_id: uuid.UUID
    user_id: uuid.UUID
    assessment_type_id: uuid.UUID

class AssessmentCreateRequest(BaseModel):
    name: str
    framework_id: str
    user_id: str
    assessment_type_id: str

class AssessmentCreate(AssessmentBase):
    pass

class AssessmentResponse(AssessmentBase):
    id: uuid.UUID
    name: str
    framework_id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        orm_mode = True

# Answer schemas
class AnswerBase(BaseModel):
    assessment_id: uuid.UUID
    question_id: uuid.UUID
    value: Optional[str] = None
    notes: Optional[str] = None
    policy_id: Optional[uuid.UUID] = None

class AnswerCreate(AnswerBase):
    pass

class AnswerResponse(AnswerBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

class UpdateAnswerRequest(BaseModel):
    answer_id: str
    answer_value: Optional[str] = None
    notes: Optional[str] = None
    policy_id: Optional[str] = None

class AssessmentAnswersRequest(BaseModel):
    assessment_id: str

class EvidenceFileResponse(BaseModel):
    id: str
    name: str
    type: str
    size: int
    path: str


class AssessmentAnswersResponse(BaseModel):
    answer_id: uuid.UUID
    assessment_id: uuid.UUID
    question_id: uuid.UUID
    answer_value: Optional[str]
    question_text: str
    question_description: Optional[str]
    is_question_mandatory: bool
    framework_names: str
    files: List[EvidenceFileResponse] = []
    assessment_type: str
    policy_id: Optional[uuid.UUID] = None
    policy_title: Optional[str] = None

# Evidence schemas
class EvidenceBase(BaseModel):
    filename: str
    file_type: str
    file_size: int
    answer_id: uuid.UUID

class EvidenceCreate(EvidenceBase):
    filepath: str

class EvidenceResponse(EvidenceBase):
    id: uuid.UUID
    filepath: str
    uploaded_at: datetime

    class Config:
        orm_mode = True

# Notification schemas
class NotificationBase(BaseModel):
    user_id: uuid.UUID
    message: str
    type: str
    related_id: Optional[str] = None

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    id: uuid.UUID
    is_read: bool
    created_at: datetime

    class Config:
        orm_mode = True

class FrameworkQuestionsCreate(BaseModel):
    framework_ids: List[str]
    questions: List[QuestionBase]


# Chapter schemas
class ChapterBase(BaseModel):
    title: str
    framework_id: str

class ChapterCreate(ChapterBase):
    pass

class ChapterUpdate(ChapterBase):
    id: str

class ChapterResponse(BaseModel):
    id: uuid.UUID
    title: str
    framework_id: uuid.UUID  # Changed from str to uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

# Compliance Status schemas
class ComplianceStatusBase(BaseModel):
    status_name: str

class ComplianceStatusCreate(ComplianceStatusBase):
    pass

class ComplianceStatusResponse(BaseModel):
    id: uuid.UUID
    status_name: str

    class Config:
        orm_mode = True

# Objective schemas
class ObjectiveBase(BaseModel):
    title: str
    body: Optional[str] = None
    chapter_id: str
    requirement_description: Optional[str] = None
    objective_utilities: Optional[str] = None
    compliance_status_id: Optional[str] = None

class ObjectiveCreate(ObjectiveBase):
    pass

class ObjectiveUpdate(ObjectiveBase):
    id: str

class ObjectiveResponse(BaseModel):
    id: uuid.UUID
    title: str
    body: Optional[str] = None
    chapter_id: uuid.UUID  # Changed from str to uuid.UUID
    requirement_description: Optional[str] = None
    objective_utilities: Optional[str] = None
    compliance_status_id: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    # Additional fields for UI display
    compliance_status: Optional[str] = None
    chapter_name: Optional[str] = None

    class Config:
        orm_mode = True

# Objectives Checklist schemas
class ObjectiveChecklistItem(BaseModel):
    id: uuid.UUID
    title: str
    body: Optional[str] = None
    chapter_id: uuid.UUID
    requirement_description: Optional[str] = None
    objective_utilities: Optional[str] = None
    compliance_status_id: Optional[uuid.UUID] = None
    compliance_status: Optional[str] = None
    created_at: datetime
    updated_at: datetime

class ChapterWithObjectives(BaseModel):
    id: uuid.UUID
    title: str
    framework_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    objectives: List[ObjectiveChecklistItem]

# Product schemas
class ProductBase(BaseModel):
    product_name: str
    product_version: str
    justification: str
    license_model: str
    description: str
    sbom: Optional[str] = None  # Software Bill of Materials
    product_status_id: str
    economic_operator_id: str
    product_type_id: str
    criticality_id: Optional[str] = None
    criticality_value: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(ProductBase):
    id: str

class ProductResponse(BaseModel):
    id: uuid.UUID
    product_name: str
    product_version: str
    justification: str
    license_model: str
    description: str
    sbom: Optional[str] = None  # Software Bill of Materials
    product_status_id: uuid.UUID
    economic_operator_id: uuid.UUID
    product_type_id: uuid.UUID
    criticality_id: Optional[uuid.UUID] = None
    organisation_id: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    # Additional fields for UI display
    product_status: Optional[str] = None
    economic_operator: Optional[str] = None
    product_type: Optional[str] = None
    criticality: Optional[str] = None
    organisation_name: Optional[str] = None

    class Config:
        orm_mode = True

# Product Status schemas
class ProductStatusBase(BaseModel):
    status: str

class ProductStatusCreate(ProductStatusBase):
    pass

class ProductStatusResponse(BaseModel):
    id: uuid.UUID
    status: str

    class Config:
        orm_mode = True

# Economic Operator schemas
class EconomicOperatorBase(BaseModel):
    name: str

class EconomicOperatorCreate(EconomicOperatorBase):
    pass

class EconomicOperatorResponse(BaseModel):
    id: uuid.UUID
    name: str

    class Config:
        orm_mode = True

# Product Type schemas
class ProductTypeBase(BaseModel):
    name: str

class ProductTypeCreate(ProductTypeBase):
    pass

class ProductTypeResponse(BaseModel):
    id: uuid.UUID
    name: str

    class Config:
        orm_mode = True

# Criticality Option schemas
class CriticalityOptionBase(BaseModel):
    value: str

class CriticalityOptionCreate(CriticalityOptionBase):
    criticality_id: str

class CriticalityOptionResponse(BaseModel):
    id: uuid.UUID
    criticality_id: uuid.UUID
    value: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

# Criticality schemas
class CriticalityBase(BaseModel):
    label: str

class CriticalityCreate(CriticalityBase):
    pass

class CriticalityResponse(BaseModel):
    id: uuid.UUID
    label: str
    options: List[CriticalityOptionResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

# Risk schemas
class RiskBase(BaseModel):
    product_type_id: str
    risk_category_name: str
    risk_category_description: Optional[str] = None
    risk_potential_impact: Optional[str] = None
    risk_control: Optional[str] = None
    likelihood: str
    residual_risk: str
    risk_severity_id: str
    risk_status_id: str

class RiskCreate(RiskBase):
    pass

class RiskUpdate(RiskBase):
    id: str

class RiskResponse(BaseModel):
    id: uuid.UUID
    product_type_id: uuid.UUID
    risk_category_name: str
    risk_category_description: Optional[str] = None
    risk_potential_impact: Optional[str] = None
    risk_control: Optional[str] = None
    likelihood: uuid.UUID
    residual_risk: uuid.UUID
    risk_severity_id: uuid.UUID
    risk_status_id: uuid.UUID
    organisation_id: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    # Additional fields for UI display
    product_type: Optional[str] = None
    risk_severity: Optional[str] = None
    risk_status: Optional[str] = None
    organisation_name: Optional[str] = None

    class Config:
        orm_mode = True

# Risk Category schemas
class RiskCategoryBase(BaseModel):
    product_type_id: str
    risk_category_name: str
    risk_category_description: Optional[str] = None
    risk_potential_impact: Optional[str] = None
    risk_control: Optional[str] = None

class RiskCategoryCreate(RiskCategoryBase):
    pass

class RiskCategoryResponse(BaseModel):
    id: uuid.UUID
    product_type_id: uuid.UUID
    risk_category_name: str
    risk_category_description: Optional[str] = None
    risk_potential_impact: Optional[str] = None
    risk_control: Optional[str] = None

    class Config:
        orm_mode = True

# Risk Severity schemas
class RiskSeverityBase(BaseModel):
    risk_severity_name: str

class RiskSeverityCreate(RiskSeverityBase):
    pass

class RiskSeverityResponse(BaseModel):
    id: uuid.UUID
    risk_severity_name: str

    class Config:
        orm_mode = True

# Risk Status schemas
class RiskStatusBase(BaseModel):
    risk_status_name: str

class RiskStatusCreate(RiskStatusBase):
    pass

class RiskStatusResponse(BaseModel):
    id: uuid.UUID
    risk_status_name: str

    class Config:
        orm_mode = True

# Policy schemas
class PolicyBase(BaseModel):
    title: str
    owner: Optional[str] = None
    status_id: str
    body: Optional[str] = None

class PolicyCreate(PolicyBase):
    framework_ids: Optional[List[str]] = None
    objective_ids: Optional[List[dict]] = None
    company_name: Optional[str] = None

class PolicyUpdate(PolicyBase):
    id: str
    framework_ids: Optional[List[str]] = None
    objective_ids: Optional[List[dict]] = None
    company_name: Optional[str] = None

class PolicyResponse(BaseModel):
    id: uuid.UUID
    title: str
    owner: Optional[str] = None
    status_id: uuid.UUID
    body: Optional[str] = None
    company_name: Optional[str] = None
    organisation_id: Optional[uuid.UUID] = None
    created_at: datetime
    # Additional fields for UI display
    status: Optional[str] = None
    organisation_name: Optional[str] = None
    frameworks: Optional[List[str]] = None
    objectives: Optional[List[str]] = None
    chapters: Optional[List[str]] = None

    class Config:
        orm_mode = True

# Policy Status schemas
class PolicyStatusBase(BaseModel):
    status: str

class PolicyStatusCreate(PolicyStatusBase):
    pass

class PolicyStatusResponse(BaseModel):
    id: uuid.UUID
    status: str

    class Config:
        orm_mode = True

# Policy Framework relationship schemas
class PolicyFrameworkBase(BaseModel):
    policy_id: str
    framework_id: str

class PolicyFrameworkCreate(PolicyFrameworkBase):
    pass

class PolicyFrameworkResponse(BaseModel):
    policy_id: uuid.UUID
    framework_id: uuid.UUID

    class Config:
        orm_mode = True

# Policy Objective relationship schemas
class PolicyObjectiveBase(BaseModel):
    policy_id: str
    objective_id: str
    order: int

class PolicyObjectiveCreate(PolicyObjectiveBase):
    pass

class PolicyObjectiveResponse(BaseModel):
    policy_id: uuid.UUID
    objective_id: uuid.UUID
    order: int

    class Config:
        orm_mode = True
