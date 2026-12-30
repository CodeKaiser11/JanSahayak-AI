import { useEffect, useState } from "react";

const PURPOSES = [
  { id: "education", en: "Education", hi: "शिक्षा" },
  { id: "livelihood", en: "Livelihood", hi: "आजीविका" },
  { id: "financial_assistance", en: "Financial Assistance", hi: "आर्थिक सहायता" },
];

const SCHEME_COPY = {
  en: {
    eyebrow: "SCHEME DISCOVERY (LIMITED DATA)",
    heading: "Government Scheme Discovery",
    subheading:
      "Search by purpose. Only officially verified scheme records will be shown here.",
    purposeLabel: "Filter schemes by purpose",
    loading: "Checking verified scheme records...",
    loadError: "Could not load scheme information. Please try again.",
    retry: "Try Again",
    portalButton: "Check Official Portal ↗",
    limitedBadge: "Verified Data Needed",
  },
  hi: {
    eyebrow: "योजना खोज (सीमित डेटा)",
    heading: "सरकारी योजना खोज",
    subheading:
      "उद्देश्य के अनुसार खोजें। यहाँ केवल आधिकारिक रूप से सत्यापित योजना अभिलेख दिखाए जाएँगे।",
    purposeLabel: "उद्देश्य के अनुसार योजना चुनें",
    loading: "सत्यापित योजना अभिलेख जाँचे जा रहे हैं...",
    loadError: "योजना जानकारी लोड नहीं हो सकी। कृपया दोबारा प्रयास करें।",
    retry: "दोबारा प्रयास करें",
    portalButton: "आधिकारिक पोर्टल देखें ↗",
    limitedBadge: "सत्यापित डेटा आवश्यक",
  },
};

function SchemeDiscovery({ language, apiBaseUrl, isSafeHttpUrl }) {
  const isHindi = language === "hi";
  const t = SCHEME_COPY[language];

  const [purpose, setPurpose] = useState("education");
  const [data, setData] = useState(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [errorState, setErrorState] = useState({ key: "", message: "" });
  const [retryCount, setRetryCount] = useState(0);

  const currentKey = `${purpose}:${language}:${retryCount}`;
  const error = errorState.key === currentKey ? errorState.message : "";
  const loading = !error && loadedKey !== currentKey;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const reqKey = `${purpose}:${language}:${retryCount}`;

    fetch(
      `${apiBaseUrl}/schemes?purpose=${encodeURIComponent(purpose)}&language=${language}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
        setErrorState({ key: "", message: "" });
        setLoadedKey(reqKey);
      })
      .catch((err) => {
        if (cancelled || (err && err.name === "AbortError")) return;
        setData(null);
        setErrorState({ key: reqKey, message: SCHEME_COPY[language].loadError });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [apiBaseUrl, purpose, language, retryCount]);

  return (
    <section className="scheme-section" id="schemes">
      <div className="checklist-heading">
        <div>
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.heading}</h2>
          <p>{t.subheading}</p>
        </div>
        <span className="checklist-badge">{t.limitedBadge}</span>
      </div>

      <div className="checklist-selector" role="group" aria-label={t.purposeLabel}>
        {PURPOSES.map((item) => {
          const active = item.id === purpose;
          return (
            <button
              key={item.id}
              type="button"
              className={`checklist-tab${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => setPurpose(item.id)}
            >
              {isHindi ? item.hi : item.en}
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="checklist-loading" role="status">
          {t.loading}
        </p>
      )}

      {!loading && error && (
        <div className="modal-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="modal-retry"
            onClick={() => setRetryCount((c) => c + 1)}
          >
            {t.retry}
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <div className="scheme-card">
          <p className="checklist-notice" role="note">
            ℹ️ {data.notice}
          </p>
          {isSafeHttpUrl(data.official_portal) && (
            <a
              className="portal-button"
              href={data.official_portal}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.portalButton}
            </a>
          )}
        </div>
      )}
    </section>
  );
}

export default SchemeDiscovery;
