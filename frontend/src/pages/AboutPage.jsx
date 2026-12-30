import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const TECH_STACK = [
  { area: "Frontend", items: "React 19, Vite 8, React Router, JavaScript, CSS" },
  { area: "Backend", items: "Python 3.13, FastAPI, Pydantic v2, Uvicorn, httpx" },
  { area: "Retrieval & AI", items: "Local TF-IDF cosine-similarity retriever + optional OpenAI-compatible / Ollama adapter" },
  { area: "Testing", items: "pytest + FastAPI TestClient, Vitest + React Testing Library, ESLint" },
];

const IMPLEMENTED_FEATURES = [
  {
    en: "Multi-page navigation for services, details, checklists, AI chat, schemes, recommender, help, and about.",
    hi: "सेवाओं, विवरण, चेकलिस्ट, AI चैट, योजनाओं, सुझाव, सहायता और परिचय के लिए मल्टी-पेज नेविगेशन।",
  },
  {
    en: "Four supported Madhya Pradesh certificate services (SC/ST, OBC, Income, Domicile) loaded from the FastAPI backend.",
    hi: "FastAPI backend से लोड होने वाली चार मध्य प्रदेश प्रमाण पत्र सेवाएँ (SC/ST, OBC, आय, निवास)।",
  },
  {
    en: "English, Hindi, and Hinglish rule-based matching with structured intent detection and session follow-up context.",
    hi: "संरचित उद्देश्य पहचान और सेशन फॉलो-अप संदर्भ के साथ अंग्रेज़ी, हिंदी और हिंग्लिश नियम-आधारित मिलान।",
  },
  {
    en: "Preliminary document checklist generator with progress tracking, reset, and browser-only ID persistence.",
    hi: "प्रगति ट्रैकिंग, रीसेट और केवल ब्राउज़र आईडी स्टोरेज के साथ प्रारंभिक दस्तावेज़ चेकलिस्ट जनरेटर।",
  },
  {
    en: "Optional local/cloud LLM provider adapter with explicit fallback notices when unconfigured or unreachable.",
    hi: "अनुपलब्ध या अनकॉन्फ़िगर होने पर स्पष्ट फ़ॉलबैक सूचना के साथ वैकल्पिक लोकल/क्लाउड LLM प्रदाता एडॉप्टर।",
  },
  {
    en: "Honest limited-information state for government schemes and privacy warnings for sensitive identifiers.",
    hi: "सरकारी योजनाओं के लिए स्पष्ट सीमित-जानकारी स्थिति और संवेदनशील जानकारी के लिए गोपनीयता चेतावनी।",
  },
];

function AboutPage() {
  const { isHindi } = useLanguage();

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <span className="eyebrow">
          {isHindi ? "प्रोजेक्ट परिचय" : "ABOUT JANSAHAYAK AI"}
        </span>
        <h1>
          {isHindi
            ? "मध्य प्रदेश के नागरिकों के लिए सरल सेवा मार्गदर्शन"
            : "Making Citizen Service Guidance Clear & Accessible"}
        </h1>
        <p>
          {isHindi
            ? "JanSahayak AI एक शैक्षणिक व डेमो प्रोटोटाइप है जो नागरिकों को सही आधिकारिक जानकारी तक पहुँचने में मदद करता है।"
            : "JanSahayak AI is an educational prototype built to help Madhya Pradesh citizens navigate certificate services transparently."}
        </p>
      </section>

      <section className="section narrow-section">
        <div className="detail-card">
          <h2>{isHindi ? "समस्या" : "Problem Statement"}</h2>
          <p>
            {isHindi
              ? "कई नागरिकों को प्रमाण पत्र आवेदन से पहले सही भाषा और विश्वसनीय सरकारी पोर्टल तक पहुँचने में कठिनाई होती है, जिससे उन्हें असत्यापित स्रोतों पर निर्भर रहना पड़ता है।"
              : "Citizens often struggle to find clear bilingual guidance before applying for state certificates, frequently relying on scattered or unverified third-party websites."}
          </p>
        </div>

        <div className="detail-card">
          <h2>{isHindi ? "उद्देश्य" : "Project Objectives"}</h2>
          <p>
            {isHindi
              ? "सरल हिंदी/अंग्रेज़ी इंटरफ़ेस देना, संभावित गलत जानकारी से बचना (Needs verification लेबल के साथ), और उपयोगकर्ताओं को आधिकारिक MP e-District पोर्टल की ओर निर्देशित करना।"
              : "Provide a clean bilingual web interface, avoid fabricating government rules or fees (clearly labeling unverified guidance), and direct citizens to official portals."}
          </p>
        </div>

        <div className="detail-card">
          <h2>{isHindi ? "वास्तव में लागू सुविधाएँ" : "Implemented Features"}</h2>
          <ul className="plain-list">
            {IMPLEMENTED_FEATURES.map((item) => (
              <li key={item.en}>{isHindi ? item.hi : item.en}</li>
            ))}
          </ul>
        </div>

        <div className="detail-card">
          <h2>{isHindi ? "प्रयुक्त तकनीकें" : "Technology Stack"}</h2>
          <dl className="tech-grid">
            {TECH_STACK.map((row) => (
              <div key={row.area} className="tech-item">
                <dt>{row.area}</dt>
                <dd>{row.items}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="page-actions">
          <Link className="btn btn-primary" to="/services">
            {isHindi ? "सेवाएँ देखें →" : "Explore Services →"}
          </Link>
          <Link className="btn btn-outline" to="/chat">
            {isHindi ? "AI सहायक आज़माएँ" : "Try AI Assistant"}
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
