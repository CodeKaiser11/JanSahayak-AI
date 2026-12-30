import logging
import threading
import time
from collections import deque
from typing import Optional

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.chat_orchestrator import ChatOrchestrator
from app.config import APP_VERSION, CHECKLIST_VERSION, OFFICIAL_PORTAL_URL, settings
from app.llm_provider import LLMProvider
from app.retriever import LocalKnowledgeRetriever
from app.schemas import (
    ChatResponse,
    ChecklistItem,
    DocumentChecklistResponse,
    HealthResponse,
    HomeResponse,
    KnowledgeSourcesResponse,
    LanguageCode,
    RecommendationResponse,
    SchemeItem,
    SchemesResponse,
    ServiceGuidanceResponse,
    ServiceInfo,
    ServiceRequest,
    ServicesListResponse,
    SessionResetResponse,
)
from app.services_data import (
    CHECKLIST_NOTICE_EN,
    CHECKLIST_NOTICE_HI,
    COMMON_INFO_EN,
    COMMON_INFO_HI,
    DOCUMENT_CHECKLISTS,
    FEES_TIMELINE_EN,
    FEES_TIMELINE_HI,
    SCHEME_LIMITED_NOTICE_EN,
    SCHEME_LIMITED_NOTICE_HI,
    SERVICES,
    VERIFIED_SCHEMES,
)
from app.sessions import SessionStore

logger = logging.getLogger("jansahayak")
logging.basicConfig(
    level=settings.log_level,
    format="%(asctime)s %(levelname)s %(name)s - %(message)s",
)

app = FastAPI(
    title="JanSahayak AI",
    description="Citizen Service Assistant for Madhya Pradesh",
    version=APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# Application components (replaceable behind module interfaces)
session_store = SessionStore(
    ttl_seconds=settings.session_ttl_seconds,
    max_sessions=settings.max_sessions,
    max_turns=settings.max_history_turns,
)
knowledge_retriever = LocalKnowledgeRetriever()
llm_provider = LLMProvider(settings)
chat_orchestrator = ChatOrchestrator(
    settings=settings,
    sessions=session_store,
    retriever=knowledge_retriever,
    llm_provider=llm_provider,
)

# Lightweight per-IP sliding-window rate limiter for POST /chat
_rate_buckets: dict[str, deque[float]] = {}
_rate_lock = threading.Lock()


def _check_chat_rate_limit(client_ip: str) -> None:
    now = time.time()
    window = 60.0
    limit = settings.chat_rate_limit_per_minute
    with _rate_lock:
        bucket = _rate_buckets.setdefault(client_ip, deque())
        while bucket and (now - bucket[0]) > window:
            bucket.popleft()
        if len(bucket) >= limit:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a minute and try again.",
            )
        bucket.append(now)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={
            "detail": (
                "An unexpected server error occurred. "
                "Please try again in a moment."
            )
        },
    )


@app.get("/", response_model=HomeResponse)
def home():
    return HomeResponse(
        project="JanSahayak AI",
        version=APP_VERSION,
        status="running",
        message="Welcome to JanSahayak AI!",
    )


@app.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="healthy",
        version=APP_VERSION,
        ai_configured=llm_provider.is_configured,
        ai_provider=settings.ai_provider if llm_provider.is_configured else "none",
        rag_documents=knowledge_retriever.document_count,
    )


@app.get("/services", response_model=ServicesListResponse)
def get_services():
    items = [ServiceInfo(**service) for service in SERVICES.values()]
    return ServicesListResponse(total_services=len(items), services=items)


@app.get("/services/{service_id}", response_model=ServiceInfo)
def get_service(service_id: str):
    service = SERVICES.get(service_id)
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found.")
    return ServiceInfo(**service)


@app.get("/services/{service_id}/guidance", response_model=ServiceGuidanceResponse)
def get_service_guidance(
    service_id: str,
    language: LanguageCode = Query(default="en"),
):
    service = SERVICES.get(service_id)
    if service is None:
        raise HTTPException(status_code=404, detail="Service guidance not found.")

    if language == "hi":
        return ServiceGuidanceResponse(
            service_id=service["service_id"],
            service_name=service["hindi_name"],
            hindi_name=service["hindi_name"],
            language="hi",
            purpose=service["hindi_purpose"],
            eligibility=service["hindi_eligibility"],
            required_documents=service["hindi_required_documents"],
            application_process=service["hindi_application_process"],
            fees_and_timeline=FEES_TIMELINE_HI,
            next_step=(
                "आधिकारिक MP e-District पोर्टल पर वर्तमान पात्रता, दस्तावेज़ और "
                "आवेदन प्रक्रिया की पुष्टि करें।"
            ),
            official_portal=service["official_portal"],
            source_url=service["source_url"],
            last_verified_at=service["last_verified_at"],
            verification_status=service["verification_status"],
            information_status=COMMON_INFO_HI,
        )

    return ServiceGuidanceResponse(
        service_id=service["service_id"],
        service_name=service["name"],
        hindi_name=service["hindi_name"],
        language="en",
        purpose=service["purpose"],
        eligibility=service["eligibility"],
        required_documents=service["required_documents"],
        application_process=service["application_process"],
        fees_and_timeline=FEES_TIMELINE_EN,
        next_step=(
            "Verify current eligibility, required documents, and application "
            "steps on the official MP e-District portal."
        ),
        official_portal=service["official_portal"],
        source_url=service["source_url"],
        last_verified_at=service["last_verified_at"],
        verification_status=service["verification_status"],
        information_status=COMMON_INFO_EN,
    )


@app.get("/services/{service_id}/checklist", response_model=DocumentChecklistResponse)
def get_service_checklist(
    service_id: str,
    language: LanguageCode = Query(default="en"),
):
    service = SERVICES.get(service_id)
    raw_items = DOCUMENT_CHECKLISTS.get(service_id)
    if service is None or raw_items is None:
        raise HTTPException(status_code=404, detail="Document checklist not found.")

    is_hindi = language == "hi"
    items = [
        ChecklistItem(
            id=item["id"],
            title=item["title_hi"] if is_hindi else item["title_en"],
            description=item["description_hi"] if is_hindi else item["description_en"],
            category=item["category_hi"] if is_hindi else item["category_en"],
            requirement_type="preliminary_guidance",
            is_mandatory=False,
            source_url=item.get("source_url", service["official_portal"]),
        )
        for item in raw_items
    ]

    return DocumentChecklistResponse(
        service_id=service["service_id"],
        service_name=service["hindi_name"] if is_hindi else service["name"],
        hindi_name=service["hindi_name"],
        language=language,
        checklist_version=CHECKLIST_VERSION,
        verification_status=service["verification_status"],
        is_preliminary=True,
        notice=CHECKLIST_NOTICE_HI if is_hindi else CHECKLIST_NOTICE_EN,
        official_portal=service["official_portal"],
        source_url=service["source_url"],
        last_verified_at=service["last_verified_at"],
        total_items=len(items),
        items=items,
    )


@app.get("/knowledge/sources", response_model=KnowledgeSourcesResponse)
def list_knowledge_sources(language: LanguageCode = Query(default="en")):
    sources = knowledge_retriever.list_sources(language=language)
    return KnowledgeSourcesResponse(
        index_type=knowledge_retriever.index_type,
        total_documents=len(sources),
        sources=sources,
    )


@app.get("/schemes", response_model=SchemesResponse)
def discover_schemes(
    purpose: Optional[str] = Query(default=None, max_length=64),
    language: LanguageCode = Query(default="en"),
):
    purpose_clean = purpose.strip().lower() if purpose and purpose.strip() else None
    matched = [
        SchemeItem(**scheme)
        for scheme in VERIFIED_SCHEMES
        if not purpose_clean or scheme.get("purpose", "").lower() == purpose_clean
    ]
    return SchemesResponse(
        status="needs_verified_data" if not VERIFIED_SCHEMES else "ok",
        purpose_filter=purpose_clean,
        language=language,
        notice=SCHEME_LIMITED_NOTICE_HI if language == "hi" else SCHEME_LIMITED_NOTICE_EN,
        official_portal=OFFICIAL_PORTAL_URL,
        total_schemes=len(matched),
        schemes=matched,
    )


@app.post("/recommend-service", response_model=RecommendationResponse)
def recommend_service(request: ServiceRequest):
    return chat_orchestrator.recommend(
        message=request.message,
        explicit_language=request.language,
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ServiceRequest, http_request: Request):
    client_ip = http_request.client.host if http_request.client else "unknown"
    _check_chat_rate_limit(client_ip)
    return await chat_orchestrator.chat(
        message=request.message,
        explicit_language=request.language,
        session_id=request.session_id,
    )


@app.delete("/chat/session/{session_id}", response_model=SessionResetResponse)
def reset_chat_session(session_id: str):
    cleared = session_store.clear(session_id)
    return SessionResetResponse(session_id=session_id, cleared=cleared)
