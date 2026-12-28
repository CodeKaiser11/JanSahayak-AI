import logging
import os
import re
from typing import Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

load_dotenv()

logger = logging.getLogger("jansahayak")
logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(name)s - %(message)s",
)

OFFICIAL_PORTAL_URL = "https://mpedistrict.gov.in/"
LAST_VERIFIED_DATE = "2026-12-28"
APP_VERSION = "0.4.0"

# Configure allowed CORS origins via environment variable for deployment safety.
_default_origins = "http://localhost:5173,http://127.0.0.1:5173"
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app = FastAPI(
    title="JanSahayak AI",
    description="Citizen Service Assistant for Madhya Pradesh",
    version=APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


# ---------------------------------------------------------------------------
# Global safety net: never expose raw stack traces or secrets to citizens
# ---------------------------------------------------------------------------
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


# ---------------------------------------------------------------------------
# Request / Response Models
# ---------------------------------------------------------------------------
LanguageCode = Literal["en", "hi"]


class ServiceRequest(BaseModel):
    message: str = Field(..., max_length=1000)
    language: Optional[LanguageCode] = None


class HomeResponse(BaseModel):
    project: str
    version: str
    status: str
    message: str


class HealthResponse(BaseModel):
    status: str
    version: str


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
    next_step: str
    official_portal: str
    source_url: str
    last_verified_at: str
    verification_status: str
    information_status: str


class RecommendationResponse(BaseModel):
    answer: str
    recommended_service: Optional[str] = None
    service_id: Optional[str] = None
    official_portal: Optional[str] = None
    language: LanguageCode
    response_mode: str = "rule_based"


class ChatResponse(RecommendationResponse):
    pass


# ---------------------------------------------------------------------------
# Citizen service catalog (no unverified fees, timelines, or doc mandates)
# ---------------------------------------------------------------------------
_COMMON_VERIFICATION_STATUS = "Needs verification"
_COMMON_INFO_EN = (
    "General guidance only — verify current eligibility, fees, documents, and "
    "timelines on the official MP e-District portal before applying."
)
_COMMON_INFO_HI = (
    "यह केवल सामान्य मार्गदर्शन है — आवेदन से पहले आधिकारिक MP e-District पोर्टल पर "
    "वर्तमान पात्रता, शुल्क, दस्तावेज़ और समय-सीमा अवश्य जाँचें।"
)

SERVICES: dict[str, dict] = {
    "sc_st_certificate": {
        "id": "sc_st_certificate",
        "service_id": "sc_st_certificate",
        "name": "SC/ST Caste Certificate",
        "hindi_name": "SC/ST जाति प्रमाण पत्र",
        "description": (
            "General guidance on the SC/ST caste certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में SC/ST जाति प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Caste Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an SC/ST caste certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में SC/ST जाति प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government rules. "
            "Confirm your eligibility on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर अपनी पात्रता की पुष्टि करें।"
        ),
        "required_documents": (
            "Exact required documents vary by case. Confirm the latest list "
            "on the official MP e-District portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ मामले के अनुसार भिन्न हो सकते हैं। कृपया आधिकारिक "
            "MP e-District पोर्टल या अधिकृत लोक सेवा केंद्र पर नवीनतम सूची की पुष्टि करें।"
        ),
        "application_process": (
            "Visit the official MP e-District portal for online citizen options "
            "or ask at your nearest authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "ऑनलाइन आवेदन विकल्प के लिए आधिकारिक MP e-District पोर्टल पर जाएँ या "
            "नज़दीकी अधिकृत लोक सेवा केंद्र से जानकारी प्राप्त करें।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": _COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "obc_certificate": {
        "id": "obc_certificate",
        "service_id": "obc_certificate",
        "name": "OBC Caste Certificate",
        "hindi_name": "OBC जाति प्रमाण पत्र",
        "description": (
            "General guidance on the OBC caste certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में OBC जाति प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Caste Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an OBC caste certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में OBC जाति प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility (including category and creamy/non-creamy layer rules "
            "where applicable) must be confirmed on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता (श्रेणी और लागू क्रीमी/नॉन-क्रीमी लेयर नियमों सहित) की पुष्टि "
            "आधिकारिक MP e-District पोर्टल पर करें।"
        ),
        "required_documents": (
            "Exact required documents vary by case. Confirm the latest list "
            "on the official MP e-District portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ मामले के अनुसार भिन्न हो सकते हैं। कृपया आधिकारिक "
            "MP e-District पोर्टल या अधिकृत लोक सेवा केंद्र पर नवीनतम सूची की पुष्टि करें।"
        ),
        "application_process": (
            "Visit the official MP e-District portal for online citizen options "
            "or ask at your nearest authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "ऑनलाइन आवेदन विकल्प के लिए आधिकारिक MP e-District पोर्टल पर जाएँ या "
            "नज़दीकी अधिकृत लोक सेवा केंद्र से जानकारी प्राप्त करें।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": _COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "income_certificate": {
        "id": "income_certificate",
        "service_id": "income_certificate",
        "name": "Income Certificate",
        "hindi_name": "आय प्रमाण पत्र",
        "description": (
            "General guidance on the income certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में आय प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for an income certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में आय प्रमाण पत्र के आवेदन से जुड़े आधिकारिक नियमों "
            "को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government service rules. "
            "Confirm on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान सेवा नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर पुष्टि करें।"
        ),
        "required_documents": (
            "Confirm the current required document list (such as identity, address, "
            "and income declaration forms) on the official MP e-District portal."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ों (जैसे पहचान, पता और आय घोषणा पत्र) की वर्तमान सूची "
            "आधिकारिक MP e-District पोर्टल पर जाँचें।"
        ),
        "application_process": (
            "Check the official MP e-District portal for current online procedures "
            "or visit an authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "वर्तमान ऑनलाइन आवेदन प्रक्रिया के लिए आधिकारिक MP e-District पोर्टल देखें "
            "या अधिकृत लोक सेवा केंद्र पर जाएँ।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": _COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
    "domicile_certificate": {
        "id": "domicile_certificate",
        "service_id": "domicile_certificate",
        "name": "Domicile Certificate",
        "hindi_name": "निवास प्रमाण पत्र",
        "description": (
            "General guidance on the domicile (residence) certificate application "
            "process in Madhya Pradesh."
        ),
        "hindi_description": (
            "मध्य प्रदेश में मूल निवासी / निवास प्रमाण पत्र आवेदन प्रक्रिया की सामान्य जानकारी।"
        ),
        "category": "Certificates",
        "purpose": (
            "Helps citizens understand where and how to check official rules "
            "for applying for a domicile certificate in Madhya Pradesh."
        ),
        "hindi_purpose": (
            "मध्य प्रदेश में निवास (मूल निवासी) प्रमाण पत्र के आवेदन से जुड़े आधिकारिक "
            "नियमों को कहाँ और कैसे जाँचें, यह समझने में सहायता करता है।"
        ),
        "eligibility": (
            "Eligibility depends on current Madhya Pradesh government residency rules. "
            "Confirm on the official MP e-District portal."
        ),
        "hindi_eligibility": (
            "पात्रता मध्य प्रदेश शासन के वर्तमान निवास नियमों पर निर्भर करती है। "
            "कृपया आधिकारिक MP e-District पोर्टल पर पुष्टि करें।"
        ),
        "required_documents": (
            "Confirm the current required document list on the official MP e-District "
            "portal or at an authorized Lok Seva Kendra."
        ),
        "hindi_required_documents": (
            "आवश्यक दस्तावेज़ों की वर्तमान सूची आधिकारिक MP e-District पोर्टल या "
            "अधिकृत लोक सेवा केंद्र पर जाँचें।"
        ),
        "application_process": (
            "Check the official MP e-District portal for current online procedures "
            "or visit an authorized Lok Seva Kendra."
        ),
        "hindi_application_process": (
            "वर्तमान ऑनलाइन आवेदन प्रक्रिया के लिए आधिकारिक MP e-District पोर्टल देखें "
            "या अधिकृत लोक सेवा केंद्र पर जाएँ।"
        ),
        "official_portal": OFFICIAL_PORTAL_URL,
        "source_url": OFFICIAL_PORTAL_URL,
        "last_verified_at": LAST_VERIFIED_DATE,
        "verification_status": _COMMON_VERIFICATION_STATUS,
        "status": "prototype",
    },
}


# ---------------------------------------------------------------------------
# Matching helpers (word boundaries prevent false positives like "school"->"sc")
# ---------------------------------------------------------------------------
_DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")
_SENSITIVE_DATA_RE = re.compile(
    r"\b(?:\d{4}[\s-]?\d{4}[\s-]?\d{4})\b|"
    r"\b(?:aadhaar|aadhar|adhar|otp|password|pin)\b|"
    r"(?:आधार|ओटीपी|पासवर्ड)",
    re.IGNORECASE,
)

SERVICE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    (
        "obc_certificate",
        re.compile(
            r"\b(?:obc|o\.b\.c\.?|other\s+backward\s+class(?:es)?|"
            r"backward\s+class|pichda\s+varg|pichhda|pichada|non[\s-]?creamy)\b|"
            r"(?:पिछड़ा\s*वर्ग|अन्य\s*पिछड़ा\s*वर्ग|ओबीसी)",
            re.IGNORECASE,
        ),
    ),
    (
        "sc_st_certificate",
        re.compile(
            r"\b(?:sc\s*/\s*st|sc\s+st|sc|st|scheduled\s+caste|scheduled\s+tribe|"
            r"anusuchit\s+jati|anusuchit\s+janjati|anushuchit)\b|"
            r"(?:अनुसूचित\s*जाति|अनुसूचित\s*जनजाति|एससी|एसटी)",
            re.IGNORECASE,
        ),
    ),
    (
        "income_certificate",
        re.compile(
            r"\b(?:income(?:\s+certificat\w*)?|incom|incm|annual\s+income|"
            r"aay(?:\s+praman\s+patra)?|aaye\s+praman|salary\s+certificate)\b|"
            r"(?:आय\s*प्रमाण\s*पत्र|आय\s*प्रमाणपत्र|आय\s*सर्टिफिकेट)",
            re.IGNORECASE,
        ),
    ),
    (
        "domicile_certificate",
        re.compile(
            r"\b(?:domicil\w*|domocil\w*|residence\s+certificat\w*|"
            r"resident\s+certificat\w*|niwas(?:\s+praman\s+patra)?|"
            r"niwasi|mul\s+niwas\w*|mool\s+niwas\w*)\b|"
            r"(?:निवास\s*प्रमाण\s*पत्र|निवास\s*प्रमाणपत्र|"
            r"मूल\s*निवासी(?:\s*प्रमाण\s*पत्र)?|स्थानीय\s*निवासी)",
            re.IGNORECASE,
        ),
    ),
]

_GENERIC_CASTE_RE = re.compile(
    r"\b(?:caste(?:\s+certificat\w*)?|cast\s+certificat\w*|"
    r"jati(?:\s+praman\s+patra)?|jaati(?:\s+praman\s+patra)?)\b|"
    r"(?:जाति\s*प्रमाण\s*पत्र|जाति\s*प्रमाणपत्र)",
    re.IGNORECASE,
)


def _resolve_language(message: str, explicit_language: Optional[LanguageCode]) -> LanguageCode:
    if explicit_language in ("en", "hi"):
        return explicit_language
    if _DEVANAGARI_RE.search(message):
        return "hi"
    return "en"


def _match_service(message: str) -> Optional[str]:
    for service_id, pattern in SERVICE_PATTERNS:
        if pattern.search(message):
            return service_id
    return None


def _build_recommendation(request: ServiceRequest) -> RecommendationResponse:
    raw_message = request.message or ""
    cleaned = raw_message.strip()
    language = _resolve_language(cleaned, request.language)

    # Empty or whitespace-only input
    if not cleaned:
        answer = (
            "कृपया अपना सवाल लिखें। आप OBC, SC/ST, आय (Income), या निवास (Domicile) "
            "प्रमाण पत्र के बारे में पूछ सकते हैं।"
            if language == "hi"
            else "Please enter a question. You can ask about OBC, SC/ST, Income, "
            "or Domicile certificates in Madhya Pradesh."
        )
        return RecommendationResponse(
            answer=answer,
            recommended_service=None,
            service_id=None,
            official_portal=OFFICIAL_PORTAL_URL,
            language=language,
        )

    # Privacy safeguard: discourage sharing sensitive personal identifiers
    if _SENSITIVE_DATA_RE.search(cleaned):
        answer = (
            "सुरक्षा के लिए कृपया इस चैट में अपना आधार नंबर, OTP, पासवर्ड या निजी जानकारी "
            "साझा न करें। कृपया केवल यह बताएँ कि आपको किस प्रमाण पत्र (OBC, SC/ST, आय, या "
            "निवास) की सामान्य जानकारी चाहिए।"
            if language == "hi"
            else "For your privacy and security, please do not share Aadhaar numbers, "
            "OTPs, passwords, or personal details in this chat. Just mention which "
            "certificate (OBC, SC/ST, Income, or Domicile) you want general guidance for."
        )
        return RecommendationResponse(
            answer=answer,
            recommended_service=None,
            service_id=None,
            official_portal=OFFICIAL_PORTAL_URL,
            language=language,
        )

    service_id = _match_service(cleaned)

    # Generic caste certificate query without specifying OBC vs SC/ST
    if service_id is None and _GENERIC_CASTE_RE.search(cleaned):
        answer = (
            "आप जाति प्रमाण पत्र के बारे में पूछ रहे हैं। कृपया स्पष्ट करें कि आपको "
            "OBC जाति प्रमाण पत्र या SC/ST जाति प्रमाण पत्र की जानकारी चाहिए।"
            if language == "hi"
            else "It looks like you are asking about a caste certificate. Please clarify "
            "whether you need guidance for an OBC Caste Certificate or an SC/ST Caste Certificate."
        )
        return RecommendationResponse(
            answer=answer,
            recommended_service=None,
            service_id=None,
            official_portal=OFFICIAL_PORTAL_URL,
            language=language,
        )

    # Unsupported / unrecognized query
    if service_id is None:
        answer = (
            "माफ़ कीजिए, मैं अभी केवल मध्य प्रदेश के चार प्रमाण पत्रों की सामान्य जानकारी "
            "दे सकता हूँ: OBC जाति प्रमाण पत्र, SC/ST जाति प्रमाण पत्र, आय प्रमाण पत्र, "
            "और निवास प्रमाण पत्र। कृपया इनमें से किसी एक के बारे में पूछें।"
            if language == "hi"
            else "Sorry, I can currently provide general guidance only for four "
            "Madhya Pradesh certificates: OBC Caste Certificate, SC/ST Caste Certificate, "
            "Income Certificate, and Domicile Certificate. Please ask about one of these."
        )
        return RecommendationResponse(
            answer=answer,
            recommended_service=None,
            service_id=None,
            official_portal=OFFICIAL_PORTAL_URL,
            language=language,
        )

    service = SERVICES[service_id]
    if language == "hi":
        answer = (
            f"आपकी जानकारी के लिए {service['hindi_name']} प्रासंगिक हो सकता है। "
            f"{service['hindi_description']} "
            f"अगला कदम: आवेदन प्रक्रिया, पात्रता और दस्तावेज़ों की नवीनतम जानकारी "
            f"आधिकारिक MP e-District पोर्टल ({OFFICIAL_PORTAL_URL}) पर अवश्य जाँचें।"
        )
        recommended_name = service["hindi_name"]
    else:
        answer = (
            f"You may need guidance for the {service['name']}. "
            f"{service['description']} "
            f"Next step: check current eligibility, required documents, and application "
            f"steps on the official MP e-District portal ({OFFICIAL_PORTAL_URL})."
        )
        recommended_name = service["name"]

    return RecommendationResponse(
        answer=answer,
        recommended_service=recommended_name,
        service_id=service_id,
        official_portal=service["official_portal"],
        language=language,
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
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
    return HealthResponse(status="healthy", version=APP_VERSION)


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
            next_step=(
                "आधिकारिक MP e-District पोर्टल पर वर्तमान पात्रता, दस्तावेज़ और "
                "आवेदन प्रक्रिया की पुष्टि करें।"
            ),
            official_portal=service["official_portal"],
            source_url=service["source_url"],
            last_verified_at=service["last_verified_at"],
            verification_status=service["verification_status"],
            information_status=_COMMON_INFO_HI,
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
        next_step=(
            "Verify current eligibility, required documents, and application "
            "steps on the official MP e-District portal."
        ),
        official_portal=service["official_portal"],
        source_url=service["source_url"],
        last_verified_at=service["last_verified_at"],
        verification_status=service["verification_status"],
        information_status=_COMMON_INFO_EN,
    )


@app.post("/recommend-service", response_model=RecommendationResponse)
def recommend_service(request: ServiceRequest):
    return _build_recommendation(request)


@app.post("/chat", response_model=ChatResponse)
def chat(request: ServiceRequest):
    result = _build_recommendation(request)
    return ChatResponse(**result.model_dump())
