import { Link } from "react-router-dom";
import { OFFICIAL_PORTAL_URL } from "../config";
import { useLanguage } from "../context/LanguageContext";

const FAQS = [
  {
    q_en: "Is JanSahayak AI an official Madhya Pradesh government website?",
    q_hi: "क्या JanSahayak AI आधिकारिक मध्य प्रदेश सरकारी वेबसाइट है?",
    a_en: "No. JanSahayak AI is a prototype citizen guidance application designed to help users navigate information and reach official government portals. Always confirm official rules, fees, and documents directly on MP e-District.",
    a_hi: "नहीं। JanSahayak AI एक प्रोटोटाइप नागरिक मार्गदर्शन ऐप है जो आपको जानकारी समझने और आधिकारिक पोर्टल तक पहुँचने में मदद करता है। अंतिम पुष्टि हमेशा MP e-District पोर्टल पर करें।",
  },
  {
    q_en: "Which certificate services are currently supported?",
    q_hi: "अभी कौन-सी प्रमाण पत्र सेवाएँ उपलब्ध हैं?",
    a_en: "Four services are currently supported: SC/ST Caste Certificate, OBC Caste Certificate, Income Certificate, and Domicile Certificate.",
    a_hi: "अभी चार सेवाएँ उपलब्ध हैं: SC/ST जाति प्रमाण पत्र, OBC जाति प्रमाण पत्र, आय प्रमाण पत्र, और निवास प्रमाण पत्र।",
  },
  {
    q_en: "Are the document checklist items confirmed mandatory requirements?",
    q_hi: "क्या दस्तावेज़ चेकलिस्ट के बिंदु आधिकारिक रूप से अनिवार्य हैं?",
    a_en: "No. Every checklist item is labeled as preliminary preparation guidance (Needs verification). Confirm the current mandatory list on the official MP e-District portal or at an authorized Lok Seva Kendra before applying.",
    a_hi: "नहीं। सभी चेकलिस्ट बिंदु प्रारंभिक तैयारी मार्गदर्शन ('Needs verification') हैं। आवेदन से पहले आधिकारिक पोर्टल या अधिकृत लोक सेवा केंद्र पर अनिवार्य सूची की पुष्टि करें।",
  },
  {
    q_en: "Can JanSahayak AI check my live application status or submit forms?",
    q_hi: "क्या JanSahayak AI लाइव आवेदन स्थिति जाँच सकता है या फ़ॉर्म जमा कर सकता है?",
    a_en: "No. There is no authorized government API integration for live status checks or submissions. Please track your application directly on MP e-District.",
    a_hi: "नहीं। लाइव स्थिति जाँचने या फ़ॉर्म जमा करने के लिए किसी सरकारी API का जुड़ाव नहीं है। कृपया MP e-District पोर्टल पर अपनी आवेदन स्थिति देखें।",
  },
  {
    q_en: "Is my personal data safe?",
    q_hi: "क्या मेरी निजी जानकारी सुरक्षित है?",
    a_en: "Do not enter Aadhaar numbers, OTPs, passwords, or private documents in this prototype. Checklist progress stores only non-sensitive checkbox IDs inside your browser.",
    a_hi: "इस प्रोटोटाइप में आधार नंबर, OTP, पासवर्ड या निजी दस्तावेज़ न डालें। चेकलिस्ट प्रगति केवल आपके ब्राउज़र में सामान्य चेकबॉक्स आईडी के रूप में सहेजी जाती है।",
  },
];

function HelpPage() {
  const { isHindi } = useLanguage();

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <span className="eyebrow">
          {isHindi ? "सहायता केंद्र" : "HELP & GUIDANCE"}
        </span>
        <h1>
          {isHindi ? "प्लेटफ़ॉर्म उपयोग मार्गदर्शन" : "How to Use JanSahayak AI"}
        </h1>
        <p>
          {isHindi
            ? "अक्सर पूछे जाने वाले प्रश्न, सुरक्षित उपयोग नियम और आधिकारिक पोर्टल मार्गदर्शन।"
            : "Frequently asked questions, safety guidance, and direct links to official resources."}
        </p>
      </section>

      <section className="section narrow-section">
        <div className="faq-list">
          {FAQS.map((item) => (
            <details className="faq-item" key={item.q_en}>
              <summary>{isHindi ? item.q_hi : item.q_en}</summary>
              <p>{isHindi ? item.a_hi : item.a_en}</p>
            </details>
          ))}
        </div>

        <div className="panel-card help-cta-card">
          <h2>{isHindi ? "मदद चाहिए?" : "Need More Guidance?"}</h2>
          <p>
            {isHindi
              ? "सेवा चुनने, दस्तावेज़ चेकलिस्ट देखने या हिंदी/अंग्रेज़ी में सवाल पूछने के लिए नीचे दिए विकल्प चुनें।"
              : "Jump to the chatbot, browse services, or open the official Madhya Pradesh portal."}
          </p>
          <div className="result-actions">
            <Link className="btn btn-saffron" to="/chat">
              {isHindi ? "AI चैट खोलें →" : "Open AI Chat →"}
            </Link>
            <Link className="btn btn-outline" to="/services">
              {isHindi ? "सभी सेवाएँ" : "Browse Services"}
            </Link>
            <a
              className="btn btn-primary"
              href={OFFICIAL_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {isHindi ? "MP e-District पोर्टल ↗" : "MP e-District Portal ↗"}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HelpPage;
