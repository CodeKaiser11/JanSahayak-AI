import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AIOrb from "../components/AIOrb";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";
import { OFFICIAL_PORTAL_URL, normalizeService } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { getServices } from "../services/api";

function HomePage() {
  const { isHindi } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [services, setServices] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    getServices(controller.signal)
      .then((data) => {
        if (cancelled) return;
        const normalized = Array.isArray(data.services)
          ? data.services.map(normalizeService)
          : [];
        setServices(normalized);
        setError("");
        setLoaded(true);
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        setError(
          isHindi
            ? "सेवाएँ लोड नहीं हो सकीं। कृपया जाँचें कि FastAPI backend चल रहा है।"
            : "Could not load services from the backend. Please verify the FastAPI server is running."
        );
        setLoaded(true);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryCount, isHindi]);

  function handleSearch(searchText) {
    const trimmed = searchText.trim();
    navigate(trimmed ? `/services?q=${encodeURIComponent(trimmed)}` : "/services");
  }

  return (
    <div className="page-container">
      <section className="hero-banner hero-3d">
        <div className="hero-ambient hero-ambient-cyan" aria-hidden="true" />
        <div className="hero-ambient hero-ambient-violet" aria-hidden="true" />

        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-pill">
              <span className="hero-pill-dot" aria-hidden="true" />
              {isHindi
                ? "मध्य प्रदेश नागरिक सेवा AI सहायक"
                : "MADHYA PRADESH · AI CITIZEN ASSISTANT"}
            </span>

            <h1>
              {isHindi ? (
                <>
                  स्मार्ट सरकारी सेवाओं का
                  <br />
                  <span className="gradient-text">आपका विश्वसनीय प्रवेश द्वार।</span>
                </>
              ) : (
                <>
                  Your Gateway to{" "}
                  <span className="gradient-text">
                    Smarter Government Services.
                  </span>
                </>
              )}
            </h1>

            <p className="hero-subtitle">
              {isHindi
                ? "JanSahayak AI मध्य प्रदेश के नागरिकों को जाति, OBC, आय और निवास प्रमाण पत्र सेवाओं, प्रारंभिक दस्तावेज़ चेकलिस्ट और आधिकारिक पोर्टल मार्गदर्शन को हिंदी व अंग्रेज़ी में सरलता से समझने में मदद करता है।"
                : "JanSahayak AI helps Madhya Pradesh citizens navigate Caste, OBC, Income, and Domicile certificate services with guided bilingual conversations, preliminary document checklists, and verified official portal links."}
            </p>

            <div className="hero-ctas">
              <Link className="btn btn-cyan btn-lg" to="/services">
                {isHindi ? "सेवाएँ देखें →" : "Explore Services"}
              </Link>
              <Link className="btn btn-violet-outline btn-lg" to="/chat">
                {isHindi ? "AI सहायक से बात करें" : "Talk to AI Assistant"}
              </Link>
            </div>

            <div className="hero-search">
              <SearchBar
                id="home-service-search"
                name="q"
                value={query}
                onChange={setQuery}
                onSubmit={handleSearch}
                label={isHindi ? "सरकारी सेवा खोजें" : "Search government services"}
                placeholder={
                  isHindi
                    ? "उदाहरण: आय प्रमाण पत्र, निवास, OBC, SC/ST..."
                    : "Search Income, Domicile, OBC, SC/ST certificate..."
                }
                buttonText={isHindi ? "खोजें" : "Search"}
              />
            </div>
          </div>

          <div className="hero-visual">
            <AIOrb
              label={
                isHindi
                  ? "इंटरैक्टिव 3D JanSahayak AI सहायक ऑर्ब"
                  : "Interactive 3D JanSahayak AI assistant orb"
              }
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="quick-links-grid">
          <Link to="/chat" className="quick-link-card glass-card">
            <span className="quick-link-icon" aria-hidden="true">🤖</span>
            <div>
              <h2>{isHindi ? "AI चैट सहायक" : "AI Chatbot"}</h2>
              <p>
                {isHindi
                  ? "हिंदी, अंग्रेज़ी या हिंग्लिश में फॉलो-अप सवाल पूछें।"
                  : "Ask questions and follow-ups in Hindi, English, or Hinglish."}
              </p>
            </div>
          </Link>

          <Link to="/recommend" className="quick-link-card glass-card">
            <span className="quick-link-icon" aria-hidden="true">🧭</span>
            <div>
              <h2>{isHindi ? "सेवा सुझाव" : "Service Recommender"}</h2>
              <p>
                {isHindi
                  ? "अपनी ज़रूरत लिखें और सही प्रमाण पत्र पहचानें।"
                  : "Describe your need to find the most relevant certificate."}
              </p>
            </div>
          </Link>

          <Link to="/schemes" className="quick-link-card glass-card">
            <span className="quick-link-icon" aria-hidden="true">🏛️</span>
            <div>
              <h2>{isHindi ? "सरकारी योजनाएँ" : "Government Schemes"}</h2>
              <p>
                {isHindi
                  ? "उद्देश्य के अनुसार योजना जानकारी देखें (सत्यापित डेटा आने पर)।"
                  : "Explore scheme lookup by purpose with honest verification labels."}
              </p>
            </div>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <span className="eyebrow">
              {isHindi ? "लोकप्रिय सेवाएँ" : "POPULAR SERVICES"}
            </span>
            <h2>
              {isHindi ? "प्रमुख प्रमाण पत्र सेवाएँ" : "Supported Certificate Services"}
            </h2>
            <p>
              {isHindi
                ? "किसी भी कार्ड से विवरण या प्रारंभिक दस्तावेज़ चेकलिस्ट खोलें।"
                : "Open full guidance or a preliminary document checklist for any certificate."}
            </p>
          </div>
          <Link className="btn btn-glass" to="/services">
            {isHindi ? "सभी देखें →" : "View All →"}
          </Link>
        </div>

        {!loaded && (
          <LoadingSpinner
            label={isHindi ? "सेवाएँ लोड हो रही हैं..." : "Loading services..."}
          />
        )}

        {loaded && error && (
          <ErrorMessage
            message={error}
            retryLabel={isHindi ? "दोबारा कोशिश करें" : "Try Again"}
            onRetry={() => {
              setLoaded(false);
              setError("");
              setRetryCount((c) => c + 1);
            }}
          />
        )}

        {loaded && !error && (
          <div className="services-grid">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="notice-panel glass-card">
          <div>
            <span className="eyebrow">
              {isHindi ? "महत्वपूर्ण सूचना" : "IMPORTANT NOTICE"}
            </span>
            <h2>
              {isHindi
                ? "आवेदन से पहले आधिकारिक पोर्टल पर पुष्टि करें"
                : "Verify Requirements on Official Portals Before Applying"}
            </h2>
            <p>
              {isHindi
                ? "यह प्लेटफ़ॉर्म केवल सामान्य मार्गदर्शन देता है और कोई शुल्क, अंतिम तिथि या अनिवार्य दस्तावेज़ स्वयं नहीं बनाता। आधिकारिक नियम हमेशा MP e-District पोर्टल पर जाँचें।"
                : "This platform provides general guidance only and does not invent fees, deadlines, eligibility rules, or mandatory document lists. Always confirm current official rules on the MP e-District portal."}
            </p>
          </div>
          <a
            className="btn btn-cyan"
            href={OFFICIAL_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {isHindi ? "MP e-District पोर्टल ↗" : "MP e-District Portal ↗"}
          </a>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
