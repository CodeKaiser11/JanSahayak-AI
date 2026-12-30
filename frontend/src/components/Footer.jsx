import { Link } from "react-router-dom";
import { OFFICIAL_PORTAL_URL } from "../config";
import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { isHindi } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col">
          <div className="footer-brand">🏛️ JanSahayak AI</div>
          <p>
            {isHindi
              ? "मध्य प्रदेश के नागरिकों के लिए प्रमाण पत्र मार्गदर्शन और सामान्य जानकारी का प्रोटोटाइप प्लेटफ़ॉर्म।"
              : "A prototype citizen service guidance platform for Madhya Pradesh certificates and public services."}
          </p>
          <p className="footer-note">
            {isHindi
              ? "यह आधिकारिक सरकारी वेबसाइट नहीं है। आवेदन से पहले सरकारी पोर्टल पर नियम सत्यापित करें।"
              : "Not an official government website. Always verify rules on official portals before applying."}
          </p>
        </div>

        <div className="footer-col">
          <h3>{isHindi ? "त्वरित लिंक" : "Quick Links"}</h3>
          <ul>
            <li>
              <Link to="/services">{isHindi ? "सरकारी सेवाएँ" : "Government Services"}</Link>
            </li>
            <li>
              <Link to="/chat">{isHindi ? "AI सहायक चैट" : "AI Assistant Chat"}</Link>
            </li>
            <li>
              <Link to="/recommend">{isHindi ? "सेवा सुझाव" : "Service Recommender"}</Link>
            </li>
            <li>
              <Link to="/schemes">{isHindi ? "योजना खोज" : "Scheme Discovery"}</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>{isHindi ? "सहायता एवं स्रोत" : "Help & Sources"}</h3>
          <ul>
            <li>
              <Link to="/help">{isHindi ? "सहायता और प्रश्न" : "Help & FAQ"}</Link>
            </li>
            <li>
              <Link to="/about">{isHindi ? "प्रोजेक्ट के बारे में" : "About Project"}</Link>
            </li>
            <li>
              <a
                href={OFFICIAL_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isHindi ? "MP e-District पोर्टल ↗" : "MP e-District Portal ↗"}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} JanSahayak AI ·{" "}
          {isHindi ? "केवल सामान्य मार्गदर्शन" : "General Guidance Prototype"}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
