import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import { SERVICE_ICONS, isSafeHttpUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { getServiceGuidance } from "../services/api";

function ServiceDetailsPage() {
  const { serviceId } = useParams();
  const { language, isHindi } = useLanguage();

  const [guidance, setGuidance] = useState(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [errorState, setErrorState] = useState({ key: "", message: "", status: 0 });
  const [retryCount, setRetryCount] = useState(0);

  const currentKey = `${serviceId}:${language}:${retryCount}`;
  const error = errorState.key === currentKey ? errorState : null;
  const loading = !error && loadedKey !== currentKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const reqKey = `${serviceId}:${language}:${retryCount}`;

    getServiceGuidance(serviceId, language, controller.signal)
      .then((data) => {
        if (cancelled) return;
        setGuidance(data);
        setErrorState({ key: "", message: "", status: 0 });
        setLoadedKey(reqKey);
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        const isNotFound = err?.status === 404;
        setGuidance(null);
        setErrorState({
          key: reqKey,
          status: err?.status || 0,
          message: isNotFound
            ? language === "hi"
              ? "यह सेवा आईडी नहीं मिली। कृपया सेवा सूची से सही प्रमाण पत्र चुनें।"
              : "This service ID was not found. Please pick a supported certificate from the Services page."
            : language === "hi"
              ? "सेवा विवरण लोड नहीं हो सका। कृपया दोबारा प्रयास करें।"
              : "Could not load service details. Please try again.",
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [serviceId, language, retryCount]);

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <div className="breadcrumbs">
          <Link to="/">{isHindi ? "होम" : "Home"}</Link>
          <span aria-hidden="true">/</span>
          <Link to="/services">{isHindi ? "सेवाएँ" : "Services"}</Link>
          <span aria-hidden="true">/</span>
          <span>{guidance ? guidance.service_name : serviceId}</span>
        </div>

        <h1>
          <span aria-hidden="true">{SERVICE_ICONS[serviceId] || "📄"}</span>{" "}
          {guidance
            ? guidance.service_name
            : isHindi
              ? "सेवा विवरण"
              : "Service Details"}
        </h1>
      </section>

      <section className="section">
        {loading && (
          <LoadingSpinner
            label={isHindi ? "सेवा जानकारी लोड हो रही है..." : "Loading service guidance..."}
          />
        )}

        {!loading && error && (
          <div>
            <ErrorMessage
              message={error.message}
              retryLabel={isHindi ? "दोबारा कोशिश करें" : "Try Again"}
              onRetry={
                error.status === 404
                  ? undefined
                  : () => {
                      setErrorState({ key: "", message: "", status: 0 });
                      setRetryCount((c) => c + 1);
                    }
              }
            />
            <div className="page-actions">
              <Link className="btn btn-primary" to="/services">
                {isHindi ? "सभी सेवाएँ देखें" : "Back to Services"}
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && guidance && (
          <div className="detail-layout">
            <div className="detail-main">
              <div className="notice-banner" role="note">
                <strong>ℹ️ {guidance.verification_status}:</strong>{" "}
                {guidance.information_status}
              </div>

              <div className="detail-card">
                <h2>{isHindi ? "इस सेवा का उद्देश्य" : "Overview & Purpose"}</h2>
                <p>{guidance.purpose}</p>
              </div>

              <div className="detail-card">
                <h2>{isHindi ? "पात्रता जानकारी" : "Eligibility Guidance"}</h2>
                <p>{guidance.eligibility}</p>
              </div>

              <div className="detail-card">
                <h2>{isHindi ? "आवश्यक दस्तावेज़" : "Required Documents"}</h2>
                <p>{guidance.required_documents}</p>
              </div>

              <div className="detail-card">
                <h2>{isHindi ? "आवेदन प्रक्रिया" : "Application Procedure"}</h2>
                <p>{guidance.application_process}</p>
              </div>

              {guidance.fees_and_timeline && (
                <div className="detail-card">
                  <h2>
                    {isHindi ? "शुल्क और समय-सीमा" : "Fees & Processing Time"}
                  </h2>
                  <p>{guidance.fees_and_timeline}</p>
                </div>
              )}

              <div className="detail-card">
                <h2>{isHindi ? "अगला कदम" : "Recommended Next Step"}</h2>
                <p>{guidance.next_step}</p>
              </div>
            </div>

            <aside className="detail-sidebar">
              <div className="sidebar-card">
                <h3>{isHindi ? "त्वरित कार्रवाई" : "Quick Actions"}</h3>
                <Link
                  className="btn btn-saffron btn-block"
                  to={`/checklist/${guidance.service_id}`}
                >
                  {isHindi ? "दस्तावेज़ चेकलिस्ट खोलें →" : "Open Document Checklist →"}
                </Link>
                <Link className="btn btn-outline btn-block" to="/chat">
                  {isHindi ? "AI सहायक से पूछें" : "Ask AI Assistant"}
                </Link>
                {isSafeHttpUrl(guidance.official_portal) && (
                  <a
                    className="btn btn-primary btn-block"
                    href={guidance.official_portal}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {isHindi ? "आधिकारिक पोर्टल खोलें ↗" : "Official Portal ↗"}
                  </a>
                )}
              </div>

              <div className="sidebar-card">
                <h3>{isHindi ? "स्रोत एवं सत्यापन" : "Source Metadata"}</h3>
                <dl className="meta-list">
                  <dt>{isHindi ? "सत्यापन स्थिति" : "Status"}</dt>
                  <dd>{guidance.verification_status}</dd>
                  <dt>{isHindi ? "अंतिम जाँच" : "Last Checked"}</dt>
                  <dd>{guidance.last_verified_at}</dd>
                  <dt>{isHindi ? "सेवा आईडी" : "Service ID"}</dt>
                  <dd>{guidance.service_id}</dd>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

export default ServiceDetailsPage;
