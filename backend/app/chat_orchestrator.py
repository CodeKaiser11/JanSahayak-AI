from typing import Optional

from .config import OFFICIAL_PORTAL_URL, Settings
from .intent import analyze_message
from .llm_provider import LLMProvider
from .retriever import LocalKnowledgeRetriever
from .schemas import ChatResponse, IntentType, LanguageCode, RecommendationResponse, SourceReference
from .services_data import SERVICES
from .sessions import SessionStore

_AI_NOTICE_BY_STATUS_EN = {
    "not_configured": (
        "Running in rule-based + source-retrieval fallback mode because no AI "
        "provider is configured in backend/.env."
    ),
    "timeout": "AI provider timed out; showing grounded rule-based guidance instead.",
    "auth_error": "AI provider credentials failed; showing grounded rule-based guidance instead.",
    "model_not_found": "Configured AI model is not installed or endpoint was not found (for Ollama, run 'ollama pull <model>'). Showing grounded rule-based guidance instead.",
    "rate_limit": "AI provider rate limit reached; showing grounded rule-based guidance instead.",
    "provider_error": "AI provider is temporarily unavailable; showing grounded rule-based guidance instead.",
    "invalid_response": "AI provider returned an invalid response; showing grounded rule-based guidance instead.",
}

_AI_NOTICE_BY_STATUS_HI = {
    "not_configured": (
        "backend/.env में कोई AI प्रदाता कॉन्फ़िगर न होने के कारण यह उत्तर नियम-आधारित "
        "और स्रोत-आधारित फ़ॉलबैक मोड में दिया गया है।"
    ),
    "timeout": "AI प्रदाता से उत्तर समय पर नहीं मिला; इसके बजाय स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
    "auth_error": "AI प्रदाता प्रमाणीकरण विफल रहा; स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
    "model_not_found": "कॉन्फ़िगर किया गया AI मॉडल इंस्टॉल नहीं है (Ollama के लिए 'ollama pull <model>' चलाएँ)। स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
    "rate_limit": "AI प्रदाता की सीमा पूरी हो गई है; स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
    "provider_error": "AI प्रदाता अस्थायी रूप से अनुपलब्ध है; स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
    "invalid_response": "AI प्रदाता से अमान्य उत्तर मिला; स्रोत-आधारित सामान्य मार्गदर्शन दिखाया गया है।",
}


def _suggested_follow_ups(service_id: Optional[str], intent: IntentType, language: LanguageCode) -> list[str]:
    if not service_id:
        return (
            [
                "OBC जाति प्रमाण पत्र",
                "SC/ST जाति प्रमाण पत्र",
                "आय प्रमाण पत्र",
                "निवास प्रमाण पत्र",
            ]
            if language == "hi"
            else [
                "OBC certificate",
                "SC/ST certificate",
                "Income certificate",
                "Domicile certificate",
            ]
        )

    if language == "hi":
        suggestions = {
            "document_requirements": ["आवेदन प्रक्रिया क्या है?", "पात्रता कैसे जाँचें?"],
            "application_process": ["कौन-से दस्तावेज़ लगेंगे?", "आवेदन की स्थिति कैसे जाँचें?"],
            "eligibility": ["कौन-से दस्तावेज़ लगेंगे?", "आवेदन प्रक्रिया क्या है?"],
        }
        return suggestions.get(intent, ["कौन-से दस्तावेज़ लगेंगे?", "आवेदन प्रक्रिया क्या है?"])

    suggestions = {
        "document_requirements": ["How do I apply?", "What is the eligibility?"],
        "application_process": ["What documents are needed?", "How to track application status?"],
        "eligibility": ["What documents are needed?", "How do I apply?"],
    }
    return suggestions.get(intent, ["What documents are needed?", "How do I apply?"])


def _build_fallback_answer(
    intent: IntentType,
    service_id: Optional[str],
    language: LanguageCode,
    used_context: bool,
) -> str:
    is_hi = language == "hi"

    if intent == "empty_input":
        return (
            "कृपया अपना सवाल लिखें। आप OBC, SC/ST, आय (Income), या निवास (Domicile) "
            "प्रमाण पत्र के बारे में पूछ सकते हैं।"
            if is_hi
            else "Please enter a question. You can ask about OBC, SC/ST, Income, "
            "or Domicile certificates in Madhya Pradesh."
        )

    if intent == "privacy_warning":
        return (
            "सुरक्षा के लिए कृपया इस चैट में अपना आधार नंबर, OTP, पासवर्ड या निजी जानकारी "
            "साझा न करें। कृपया केवल यह बताएँ कि आपको किस प्रमाण पत्र (OBC, SC/ST, आय, या "
            "निवास) की सामान्य जानकारी चाहिए।"
            if is_hi
            else "For your privacy and security, please do not share Aadhaar numbers, "
            "OTPs, passwords, or personal details in this chat. Just mention which "
            "certificate (OBC, SC/ST, Income, or Domicile) you want general guidance for."
        )

    if intent == "scheme_info":
        return (
            "अभी सत्यापित सरकारी योजना डेटा लोड नहीं किया गया है, इसलिए मैं किसी योजना की "
            "पात्रता या अंतिम तिथि का अनुमान नहीं लगाऊँगा। कृपया आधिकारिक MP e-District पोर्टल "
            f"({OFFICIAL_PORTAL_URL}) पर नवीनतम योजना जानकारी देखें।"
            if is_hi
            else "Verified government scheme records are not loaded yet, so I cannot invent "
            "eligibility rules or deadlines. Please check official Madhya Pradesh portals "
            f"directly ({OFFICIAL_PORTAL_URL})."
        )

    if intent == "application_status":
        target = SERVICES[service_id]["hindi_name" if is_hi else "name"] if service_id else ""
        if is_hi:
            prefix = f"{target} की " if target else ""
            return (
                f"मैं अभी लाइव {prefix}आवेदन स्थिति नहीं जाँच सकता क्योंकि इस ऐप का किसी सरकारी "
                "स्टेटस API से जुड़ाव नहीं है। कृपया आधिकारिक MP e-District पोर्टल "
                f"({OFFICIAL_PORTAL_URL}) पर अपनी आवेदन संदर्भ संख्या से स्थिति देखें।"
            )
        prefix = f"for {target} " if target else ""
        return (
            f"I cannot check live application status {prefix}because this app is not connected "
            "to an authorized government status API. Please check your status directly on the "
            f"official MP e-District portal ({OFFICIAL_PORTAL_URL}) using your application reference number."
        )

    if intent == "official_portal" and service_id is None:
        return (
            "मध्य प्रदेश में प्रमाण पत्र सेवाओं के लिए संदर्भित आधिकारिक पोर्टल MP e-District "
            f"({OFFICIAL_PORTAL_URL}) है। आवेदन से पहले वर्तमान उपलब्धता, शुल्क और प्रक्रिया "
            "सीधे पोर्टल पर सत्यापित करें।"
            if is_hi
            else "The referenced official portal for Madhya Pradesh certificate services is "
            f"MP e-District ({OFFICIAL_PORTAL_URL}). Confirm current availability, fees, and "
            "procedures directly on the portal before applying."
        )

    if intent == "ambiguous":
        return (
            "कृपया स्पष्ट करें कि आपको किस प्रमाण पत्र की जानकारी चाहिए: "
            "OBC जाति प्रमाण पत्र, SC/ST जाति प्रमाण पत्र, आय प्रमाण पत्र, या निवास प्रमाण पत्र।"
            if is_hi
            else "Please clarify which certificate you need guidance for: "
            "OBC Caste Certificate, SC/ST Caste Certificate, Income Certificate, or Domicile Certificate."
        )

    if service_id is None:
        return (
            "माफ़ कीजिए, मैं अभी केवल मध्य प्रदेश के चार प्रमाण पत्रों की सामान्य जानकारी "
            "दे सकता हूँ: OBC जाति प्रमाण पत्र, SC/ST जाति प्रमाण पत्र, आय प्रमाण पत्र, "
            "और निवास प्रमाण पत्र। कृपया इनमें से किसी एक के बारे में पूछें।"
            if is_hi
            else "Sorry, I can currently provide general guidance only for four "
            "Madhya Pradesh certificates: OBC Caste Certificate, SC/ST Caste Certificate, "
            "Income Certificate, and Domicile Certificate. Please ask about one of these."
        )

    service = SERVICES[service_id]
    name = service["hindi_name"] if is_hi else service["name"]
    context_prefix = (
        (f"आपके पिछले संदर्भ ({name}) के आधार पर: " if is_hi else f"Continuing about {name}: ")
        if used_context
        else ""
    )

    if intent == "document_requirements":
        body = service["hindi_required_documents"] if is_hi else service["required_documents"]
        if is_hi:
            return (
                f"{context_prefix}{body} आप नीचे दिए गए प्रारंभिक दस्तावेज़ चेकलिस्ट से "
                f"अपनी तैयारी जाँच सकते हैं और आधिकारिक पोर्टल ({OFFICIAL_PORTAL_URL}) पर "
                "अंतिम सूची सत्यापित कर सकते हैं।"
            )
        return (
            f"{context_prefix}{body} You can also use the preliminary Document Checklist "
            f"section to track your preparation and confirm final requirements on {OFFICIAL_PORTAL_URL}."
        )

    if intent == "eligibility":
        body = service["hindi_eligibility"] if is_hi else service["eligibility"]
        return f"{context_prefix}{body}"

    if intent == "application_process":
        body = service["hindi_application_process"] if is_hi else service["application_process"]
        return f"{context_prefix}{body}"

    desc = service["hindi_description"] if is_hi else service["description"]
    if is_hi:
        return (
            f"{context_prefix}आपकी जानकारी के लिए {name} प्रासंगिक हो सकता है। {desc} "
            f"अगला कदम: आवेदन प्रक्रिया, पात्रता और दस्तावेज़ों की नवीनतम जानकारी "
            f"आधिकारिक MP e-District पोर्टल ({OFFICIAL_PORTAL_URL}) पर अवश्य जाँचें।"
        )
    return (
        f"{context_prefix}You may need guidance for the {name}. {desc} "
        f"Next step: check current eligibility, required documents, and application "
        f"steps on the official MP e-District portal ({OFFICIAL_PORTAL_URL})."
    )


class ChatOrchestrator:
    def __init__(
        self,
        settings: Settings,
        sessions: SessionStore,
        retriever: LocalKnowledgeRetriever,
        llm_provider: LLMProvider,
    ):
        self._settings = settings
        self._sessions = sessions
        self._retriever = retriever
        self._llm = llm_provider

    def recommend(
        self,
        message: str,
        explicit_language: Optional[LanguageCode] = None,
    ) -> RecommendationResponse:
        analysis = analyze_message(message, explicit_language=explicit_language)
        answer = _build_fallback_answer(
            intent=analysis.intent,
            service_id=analysis.service_id,
            language=analysis.language,
            used_context=False,
        )
        sources = (
            []
            if analysis.is_empty or analysis.is_sensitive
            else self._retriever.retrieve(
                query=message,
                language=analysis.language,
                service_id=analysis.service_id,
                top_k=self._settings.rag_top_k,
                min_score=self._settings.rag_min_score,
            )
        )
        service = SERVICES.get(analysis.service_id) if analysis.service_id else None
        recommended_name = (
            (service["hindi_name"] if analysis.language == "hi" else service["name"])
            if service
            else None
        )
        return RecommendationResponse(
            answer=answer,
            recommended_service=recommended_name,
            service_id=analysis.service_id,
            official_portal=service["official_portal"] if service else OFFICIAL_PORTAL_URL,
            language=analysis.language,
            response_mode="rule_based_fallback",
            intent=analysis.intent,
            needs_clarification=analysis.needs_clarification,
            used_context=False,
            ai_status="not_configured" if not self._llm.is_configured else "fallback_only",
            ai_notice=(
                _AI_NOTICE_BY_STATUS_HI["not_configured"]
                if analysis.language == "hi"
                else _AI_NOTICE_BY_STATUS_EN["not_configured"]
            )
            if not self._llm.is_configured
            else None,
            sources=sources,
            suggested_follow_ups=_suggested_follow_ups(
                analysis.service_id, analysis.intent, analysis.language
            ),
        )

    async def chat(
        self,
        message: str,
        explicit_language: Optional[LanguageCode] = None,
        session_id: Optional[str] = None,
    ) -> ChatResponse:
        normalized_session_id = self._sessions.normalize_session_id(session_id)
        session = self._sessions.get(normalized_session_id)

        analysis = analyze_message(
            raw_message=message,
            explicit_language=explicit_language,
            previous_service_id=session.last_service_id if session else None,
        )

        # Skip retrieval, LLM calls, and session persistence for empty/sensitive inputs
        if analysis.is_empty or analysis.is_sensitive:
            answer = _build_fallback_answer(
                intent=analysis.intent,
                service_id=None,
                language=analysis.language,
                used_context=False,
            )
            return ChatResponse(
                answer=answer,
                recommended_service=None,
                service_id=None,
                official_portal=OFFICIAL_PORTAL_URL,
                language=analysis.language,
                response_mode="safety_guard",
                intent=analysis.intent,
                needs_clarification=analysis.needs_clarification,
                used_context=False,
                session_id=normalized_session_id,
                ai_status="bypassed",
                ai_notice=None,
                sources=[],
                suggested_follow_ups=_suggested_follow_ups(
                    None, analysis.intent, analysis.language
                ),
            )

        sources: list[SourceReference] = self._retriever.retrieve(
            query=message,
            language=analysis.language,
            service_id=analysis.service_id,
            top_k=self._settings.rag_top_k,
            min_score=self._settings.rag_min_score,
        )

        history = session.history if session else []
        ai_status = "not_configured"
        ai_notice: Optional[str] = None
        response_mode = "rule_based_fallback"
        answer: Optional[str] = None

        if self._llm.is_configured:
            llm_result = await self._llm.generate(
                user_message=message.strip(),
                language=analysis.language,
                sources=sources,
                history=history,
            )
            ai_status = llm_result.status
            if llm_result.ok and llm_result.content:
                answer = llm_result.content
                response_mode = "llm_rag" if sources else "llm"
            else:
                notices = (
                    _AI_NOTICE_BY_STATUS_HI
                    if analysis.language == "hi"
                    else _AI_NOTICE_BY_STATUS_EN
                )
                ai_notice = notices.get(llm_result.status, notices["provider_error"])
        else:
            notices = (
                _AI_NOTICE_BY_STATUS_HI
                if analysis.language == "hi"
                else _AI_NOTICE_BY_STATUS_EN
            )
            ai_notice = notices["not_configured"]

        if answer is None:
            answer = _build_fallback_answer(
                intent=analysis.intent,
                service_id=analysis.service_id,
                language=analysis.language,
                used_context=analysis.used_context,
            )

        self._sessions.update(
            session_id=normalized_session_id,
            user_message=message.strip(),
            assistant_message=answer,
            service_id=analysis.service_id,
            intent=analysis.intent,
        )

        service = SERVICES.get(analysis.service_id) if analysis.service_id else None
        recommended_name = (
            (service["hindi_name"] if analysis.language == "hi" else service["name"])
            if service
            else None
        )

        return ChatResponse(
            answer=answer,
            recommended_service=recommended_name,
            service_id=analysis.service_id,
            official_portal=service["official_portal"] if service else OFFICIAL_PORTAL_URL,
            language=analysis.language,
            response_mode=response_mode,
            intent=analysis.intent,
            needs_clarification=analysis.needs_clarification,
            used_context=analysis.used_context,
            session_id=normalized_session_id,
            ai_status=ai_status,
            ai_notice=ai_notice,
            sources=sources,
            suggested_follow_ups=_suggested_follow_ups(
                analysis.service_id, analysis.intent, analysis.language
            ),
        )
