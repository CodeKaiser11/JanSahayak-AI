from typing import Literal, Optional

from pydantic import BaseModel, Field

LanguageCode = Literal["en", "hi"]
IntentType = Literal[
    "service_info",
    "document_requirements",
    "application_process",
    "eligibility",
    "scheme_info",
    "application_status",
    "official_portal",
    "general_guidance",
    "unsupported",
    "ambiguous",
    "privacy_warning",
    "empty_input",
]


class ServiceRequest(BaseModel):
    message: str = Field(..., max_length=1000)
    language: Optional[LanguageCode] = None
    session_id: Optional[str] = Field(default=None, max_length=64)


class HomeResponse(BaseModel):
    project: str
    version: str
    status: str
    message: str


class HealthResponse(BaseModel):
    status: str
    version: str
    ai_configured: bool = False
    ai_provider: str = "none"
    rag_documents: int = 0


class ServiceInfo(BaseModel):
    id: str
    service_id: str
    name: str
    hindi_name: str
    description: str
    hindi_description: str
    category: str
    purpose: str
    hindi_purpose: str
    eligibility: str
    hindi_eligibility: str
    required_documents: str
    hindi_required_documents: str
    application_process: str
    hindi_application_process: str
    official_portal: str
    source_url: str
    last_verified_at: str
    verification_status: str
    status: str


class ServicesListResponse(BaseModel):
    total_services: int
    services: list[ServiceInfo]


class ServiceGuidanceResponse(BaseModel):
    service_id: str
    service_name: str
    hindi_name: str
    language: LanguageCode
    purpose: str
    eligibility: str
    required_documents: str
    application_process: str
    fees_and_timeline: str
    next_step: str
    official_portal: str
    source_url: str
    last_verified_at: str
    verification_status: str
    information_status: str


class ChecklistItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    requirement_type: Literal["preliminary_guidance"] = "preliminary_guidance"
    is_mandatory: bool = False
    source_url: str = ""


class DocumentChecklistResponse(BaseModel):
    service_id: str
    service_name: str
    hindi_name: str
    language: LanguageCode
    checklist_version: str
    verification_status: str
    is_preliminary: bool
    notice: str
    official_portal: str
    source_url: str
    last_verified_at: str
    total_items: int
    items: list[ChecklistItem]


class SourceReference(BaseModel):
    id: str
    title: str
    url: str
    retrieved_at: str
    verification_status: str
    service_id: Optional[str] = None
    excerpt: str = ""
    score: float = 0.0


class KnowledgeSourcesResponse(BaseModel):
    index_type: str
    total_documents: int
    sources: list[SourceReference]


class SchemeItem(BaseModel):
    scheme_id: str
    name: str
    hindi_name: str
    purpose: str
    summary: str
    eligibility: str
    deadline: Optional[str] = None
    official_source_url: str
    verification_status: str
    last_verified_at: Optional[str] = None


class SchemesResponse(BaseModel):
    status: str
    purpose_filter: Optional[str] = None
    language: LanguageCode
    notice: str
    official_portal: str
    total_schemes: int
    schemes: list[SchemeItem]


class RecommendationResponse(BaseModel):
    answer: str
    recommended_service: Optional[str] = None
    service_id: Optional[str] = None
    official_portal: Optional[str] = None
    language: LanguageCode
    response_mode: str = "rule_based_fallback"
    intent: IntentType = "general_guidance"
    needs_clarification: bool = False
    used_context: bool = False
    session_id: Optional[str] = None
    ai_status: str = "not_configured"
    ai_notice: Optional[str] = None
    sources: list[SourceReference] = Field(default_factory=list)
    suggested_follow_ups: list[str] = Field(default_factory=list)


class ChatResponse(RecommendationResponse):
    pass


class SessionResetResponse(BaseModel):
    session_id: str
    cleared: bool
