import { Link, useNavigate, useParams } from "react-router-dom";
import DocumentChecklist from "../components/DocumentChecklist";
import { API_BASE_URL, FALLBACK_SERVICE_LIST, isSafeHttpUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";

function ChecklistPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { language, isHindi } = useLanguage();

  const activeServiceId = serviceId || "obc_certificate";
  const matched = FALLBACK_SERVICE_LIST.find((s) => s.id === activeServiceId);

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <div className="breadcrumbs">
          <Link to="/">{isHindi ? "होम" : "Home"}</Link>
          <span aria-hidden="true">/</span>
          <Link to="/services">{isHindi ? "सेवाएँ" : "Services"}</Link>
          <span aria-hidden="true">/</span>
          <span>{isHindi ? "चेकलिस्ट" : "Checklist"}</span>
        </div>

        <h1>
          {isHindi ? "स्मार्ट दस्तावेज़ चेकलिस्ट" : "Smart Document Checklist"}
        </h1>
        <p>
          {matched
            ? isHindi
              ? `${matched.hindiName} के लिए प्रारंभिक तैयारी जाँच`
              : `Preliminary preparation checks for ${matched.name}`
            : isHindi
              ? "चयनित सेवा के लिए दस्तावेज़ चेकलिस्ट"
              : "Document checklist for the selected service"}
        </p>
      </section>

      <section className="section">
        <DocumentChecklist
          services={FALLBACK_SERVICE_LIST}
          selectedServiceId={activeServiceId}
          onSelectService={(nextId) => navigate(`/checklist/${nextId}`)}
          language={language}
          apiBaseUrl={API_BASE_URL}
          isSafeHttpUrl={isSafeHttpUrl}
        />

        {matched && (
          <div className="page-actions">
            <Link className="btn btn-outline" to={`/services/${matched.id}`}>
              {isHindi ? "← सेवा विवरण पर वापस जाएँ" : "← Back to Service Details"}
            </Link>
            <Link className="btn btn-primary" to="/chat">
              {isHindi ? "AI सहायक से पूछें →" : "Ask AI Assistant →"}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default ChecklistPage;
