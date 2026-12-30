import re
from dataclasses import dataclass
from typing import Optional

from .schemas import IntentType, LanguageCode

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

INTENT_PATTERNS: list[tuple[IntentType, re.Pattern[str]]] = [
    (
        "application_status",
        re.compile(
            r"\b(?:status|track|tracking|application\s+number|pending|"
            r"approved|download\s+certificate|check\s+status)\b|"
            r"(?:स्थिति|स्टेटस|ट्रैक|डाउनलोड)",
            re.IGNORECASE,
        ),
    ),
    (
        "document_requirements",
        re.compile(
            r"\b(?:documents?|documnts?|doc|paperwork|papers?|dastavez|kagaz|"
            r"kaun\s*se\s+document|what\s+documents|checklist)\b|"
            r"(?:दस्तावेज़|दस्तावेज|कागजात|कागज़|डॉक्यूमेंट|चेकलिस्ट)",
            re.IGNORECASE,
        ),
    ),
    (
        "eligibility",
        re.compile(
            r"\b(?:eligib\w*|patrata|who\s+can\s+apply|can\s+i\s+apply|"
            r"criteria|qualify|valid\s+for)\b|"
            r"(?:पात्रता|पात्र|कौन\s*आवेदन|योग्यता)",
            re.IGNORECASE,
        ),
    ),
    (
        "application_process",
        re.compile(
            r"\b(?:how\s+to\s+apply|apply|application\s+process|process|procedure|"
            r"steps?|banaye|banana|banwaye|banwane|kaise|prakriya|aavedan|avedan|"
            r"lok\s+seva|fee|fees|charge|timeline|time)\b|"
            r"(?:आवेदन|प्रक्रिया|कैसे\s*बन|बनवाएं|बनवायें|बनाना|चरण|शुल्क|फीस|समय)",
            re.IGNORECASE,
        ),
    ),
    (
        "scheme_info",
        re.compile(
            r"\b(?:scheme|schemes|yojana|yojna|scholarship|livelihood|"
            r"financial\s+assistance|subsidy)\b|"
            r"(?:योजना|योजनाएं|छात्रवृत्ति|आर्थिक\s*सहायता)",
            re.IGNORECASE,
        ),
    ),
    (
        "official_portal",
        re.compile(
            r"\b(?:portal|website|official\s+link|link|url|mpedistrict|mponline)\b|"
            r"(?:पोर्टल|वेबसाइट|लिंक|आधिकारिक)",
            re.IGNORECASE,
        ),
    ),
]

_FOLLOW_UP_INTENTS: set[IntentType] = {
    "document_requirements",
    "eligibility",
    "application_process",
    "application_status",
    "official_portal",
}


@dataclass(frozen=True)
class IntentResult:
    intent: IntentType
    service_id: Optional[str]
    language: LanguageCode
    needs_clarification: bool
    used_context: bool
    is_sensitive: bool
    is_empty: bool


def resolve_language(message: str, explicit_language: Optional[LanguageCode]) -> LanguageCode:
    if explicit_language in ("en", "hi"):
        return explicit_language
    if _DEVANAGARI_RE.search(message):
        return "hi"
    return "en"


def match_service(message: str) -> Optional[str]:
    for service_id, pattern in SERVICE_PATTERNS:
        if pattern.search(message):
            return service_id
    return None


def detect_intent_type(message: str) -> IntentType:
    for intent, pattern in INTENT_PATTERNS:
        if pattern.search(message):
            return intent
    return "service_info"


def analyze_message(
    raw_message: str,
    explicit_language: Optional[LanguageCode] = None,
    previous_service_id: Optional[str] = None,
) -> IntentResult:
    cleaned = (raw_message or "").strip()
    language = resolve_language(cleaned, explicit_language)

    if not cleaned:
        return IntentResult(
            intent="empty_input",
            service_id=None,
            language=language,
            needs_clarification=True,
            used_context=False,
            is_sensitive=False,
            is_empty=True,
        )

    if _SENSITIVE_DATA_RE.search(cleaned):
        return IntentResult(
            intent="privacy_warning",
            service_id=None,
            language=language,
            needs_clarification=False,
            used_context=False,
            is_sensitive=True,
            is_empty=False,
        )

    explicit_service = match_service(cleaned)
    detected_intent = detect_intent_type(cleaned)
    used_context = False
    resolved_service = explicit_service

    # Generic caste certificate query without OBC vs SC/ST -> ask clarification
    if explicit_service is None and _GENERIC_CASTE_RE.search(cleaned):
        return IntentResult(
            intent="ambiguous",
            service_id=None,
            language=language,
            needs_clarification=True,
            used_context=False,
            is_sensitive=False,
            is_empty=False,
        )

    # Context-aware follow-up: e.g. "Kaunse documents lagenge?" after mentioning domicile
    if (
        resolved_service is None
        and previous_service_id is not None
        and detected_intent in _FOLLOW_UP_INTENTS
    ):
        resolved_service = previous_service_id
        used_context = True

    if resolved_service is None:
        if detected_intent in ("scheme_info", "application_status", "official_portal"):
            return IntentResult(
                intent=detected_intent,
                service_id=None,
                language=language,
                needs_clarification=False,
                used_context=False,
                is_sensitive=False,
                is_empty=False,
            )
        if detected_intent in ("document_requirements", "eligibility", "application_process"):
            return IntentResult(
                intent="ambiguous",
                service_id=None,
                language=language,
                needs_clarification=True,
                used_context=False,
                is_sensitive=False,
                is_empty=False,
            )
        return IntentResult(
            intent="unsupported",
            service_id=None,
            language=language,
            needs_clarification=False,
            used_context=False,
            is_sensitive=False,
            is_empty=False,
        )

    return IntentResult(
        intent=detected_intent,
        service_id=resolved_service,
        language=language,
        needs_clarification=False,
        used_context=used_context,
        is_sensitive=False,
        is_empty=False,
    )
