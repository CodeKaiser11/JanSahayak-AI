import { useNavigate } from "react-router-dom";
import ChatSection from "../components/ChatSection";
import { API_BASE_URL, FALLBACK_SERVICE_LIST, isSafeHttpUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";

const QUICK_PROMPTS = [
  { id: "obc_certificate", en: "OBC certificate", hi: "OBC जाति प्रमाण पत्र" },
  {
    id: "sc_st_certificate",
    en: "SC/ST certificate",
    hi: "SC/ST जाति प्रमाण पत्र",
  },
  { id: "income_certificate", en: "Income certificate", hi: "आय प्रमाण पत्र" },
  {
    id: "domicile_certificate",
    en: "Domicile certificate",
    hi: "निवास प्रमाण पत्र",
  },
];

function ChatPage() {
  const navigate = useNavigate();
  const { language, isHindi } = useLanguage();

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <span className="eyebrow">
          {isHindi ? "AI सहायक" : "AI CITIZEN ASSISTANT"}
        </span>
        <h1>
          {isHindi ? "JanSahayak AI चैट सहायक" : "Chat with JanSahayak AI"}
        </h1>
        <p>
          {isHindi
            ? "हिंदी, अंग्रेज़ी या हिंग्लिश में सवाल पूछें। फॉलो-अप प्रश्न, स्रोत संदर्भ और वॉइस विकल्प उपलब्ध हैं।"
            : "Ask in Hindi, English, or Hinglish with follow-up context, source references, and optional browser voice controls."}
        </p>
      </section>

      <section className="section">
        <ChatSection
          language={language}
          services={FALLBACK_SERVICE_LIST}
          quickPrompts={QUICK_PROMPTS}
          apiBaseUrl={API_BASE_URL}
          isSafeHttpUrl={isSafeHttpUrl}
          onOpenService={(service) => navigate(`/services/${service.id}`)}
          onOpenChecklist={(serviceId) => navigate(`/checklist/${serviceId}`)}
        />
      </section>
    </div>
  );
}

export default ChatPage;
