import SchemeDiscovery from "../components/SchemeDiscovery";
import { API_BASE_URL, isSafeHttpUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";

function SchemesPage() {
  const { language, isHindi } = useLanguage();

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <span className="eyebrow">
          {isHindi ? "सरकारी योजनाएँ" : "GOVERNMENT SCHEMES"}
        </span>
        <h1>
          {isHindi ? "सरकारी योजना खोज" : "Government Scheme Discovery"}
        </h1>
        <p>
          {isHindi
            ? "यहाँ केवल आधिकारिक रूप से सत्यापित योजना अभिलेख दिखाए जाते हैं। अनुमानित पात्रता या अंतिम तिथियाँ नहीं दिखाई जातीं।"
            : "Only officially verified scheme records appear here. Unverified eligibility criteria, benefits, and deadlines are never fabricated."}
        </p>
      </section>

      <section className="section">
        <SchemeDiscovery
          language={language}
          apiBaseUrl={API_BASE_URL}
          isSafeHttpUrl={isSafeHttpUrl}
        />
      </section>
    </div>
  );
}

export default SchemesPage;
