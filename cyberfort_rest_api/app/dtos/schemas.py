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
    is_active: bool = True

class UserCreate(UserBase):
    password: str

class SimpleUserResponse(UserBase):
    id: uuid.UUID

class UserEmail(BaseModel):
    email: EmailStr

class UserResponse(UserBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

class FullUserResponse(BaseModel):
    id: uuid.UUID
    email: EmailStr
    role_id: uuid.UUID
    organisation_id: uuid.UUID
    is_active: bool
    role_name: str
    organisation_name: str
    organisation_logo: Optional[str] = None


class UserCreateInOrganisation(BaseModel):
    email: EmailStr
    password: str
    role_id: str
    organisation_id: str
    is_active: bool

class UserUpdateInOrganisation(BaseModel):
    email: EmailStr
    password: str
    role_id: str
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
    pass

class FrameworkAndUser(BaseModel):
    framework_id: str
    user_id: str

class FrameworkResponse(FrameworkBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True

# Question schemas
class QuestionBase(BaseModel):
    text: str
    description: Optional[str] = None
    mandatory: bool = False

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


class FrameworksQuestionsResponse(BaseModel):
    key: str
    framework_id: str
    question_id: str
    framework_name: str
    framework_description: str
    question_text: str
    is_question_mandatory: bool


# Assessment schemas
class OnlyIdInStringFormat(BaseModel):
    id: str

class OnlyIdsInStringFormat(BaseModel):
    ids: List[str]

class AssessmentBase(BaseModel):
    name: str
    framework_id: uuid.UUID
    user_id: uuid.UUID
    progress: Optional[float] = None
    status: str = "in Progress"

class AssessmentCreateRequest(BaseModel):
    name: str
    framework_id: str
    user_id: str
    progress: Optional[float] = None
    status: str = "in Progress"

class AssessmentCreate(AssessmentBase):
    pass

class AssessmentResponse(AssessmentBase):
    id: uuid.UUID
    name: str
    framework_id: uuid.UUID
    user_id: uuid.UUID
    progress: Optional[float] = None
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



