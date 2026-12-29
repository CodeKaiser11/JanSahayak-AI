import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "jansahayak_checklist_progress_v1";

const CHECKLIST_COPY = {
  en: {
    eyebrow: "SMART DOCUMENT CHECKLIST",
    heading: "Document Checklist Generator",
    subheading:
      "Select a certificate to track preliminary preparation checks before applying on the official portal.",
    serviceSelectLabel: "Select a certificate service",
    preliminaryBadge: "Preliminary Guidance",
    progressLabel: "Checklist completion progress",
    progressText: (done, total, pct) =>
      `${done} of ${total} completed (${pct}%)`,
    allDone: "All preparation checks marked complete. Verify official rules before applying.",
    resetButton: "Reset Checklist",
    loading: "Loading checklist...",
    loadError: "Could not load the document checklist. Please try again.",
    retryButton: "Try Again",
    portalButton: "Verify on Official Portal ↗",
    verificationStatus: "Verification Status",
    lastChecked: "Last Checked",
    privacyNote:
      "Only checkbox IDs are saved locally in your browser. Do not enter or store identity documents or personal details.",
    preliminaryItemTag: "Preliminary check",
    emptyChecklist: "No checklist items are currently available for this service.",
  },
  hi: {
    eyebrow: "स्मार्ट दस्तावेज़ चेकलिस्ट",
    heading: "दस्तावेज़ चेकलिस्ट जनरेटर",
    subheading:
      "आधिकारिक पोर्टल पर आवेदन से पहले प्रारंभिक तैयारी की जाँच के लिए एक प्रमाण पत्र चुनें।",
    serviceSelectLabel: "प्रमाण पत्र सेवा चुनें",
    preliminaryBadge: "प्रारंभिक मार्गदर्शन",
    progressLabel: "चेकलिस्ट पूर्णता प्रगति",
    progressText: (done, total, pct) =>
      `${total} में से ${done} पूर्ण (${pct}%)`,
    allDone: "सभी प्रारंभिक जाँच पूरी चिह्नित हो गईं। आवेदन से पहले आधिकारिक नियम अवश्य सत्यापित करें।",
    resetButton: "चेकलिस्ट रीसेट करें",
    loading: "चेकलिस्ट लोड हो रही है...",
    loadError: "दस्तावेज़ चेकलिस्ट लोड नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    retryButton: "दोबारा कोशिश करें",
    portalButton: "आधिकारिक पोर्टल पर जाँचें ↗",
    verificationStatus: "सत्यापन स्थिति",
    lastChecked: "अंतिम जाँच",
    privacyNote:
      "आपके ब्राउज़र में केवल चेकबॉक्स आईडी सहेजी जाती हैं। यहाँ पहचान दस्तावेज़ या निजी जानकारी दर्ज/स्टोर न करें।",
    preliminaryItemTag: "प्रारंभिक जाँच",
    emptyChecklist: "इस सेवा के लिए अभी कोई चेकलिस्ट आइटम उपलब्ध नहीं है।",
  },
};

function readProgressStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

function writeProgressStore(store) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage errors (e.g., private browsing or storage disabled)
  }
}

function loadCheckedIds(serviceId, version, validIds) {
  const store = readProgressStore();
  const entry = store[serviceId];
  if (!entry || entry.version !== version || !Array.isArray(entry.checkedIds)) {
    return [];
  }
  const validSet = new Set(validIds);
  return entry.checkedIds.filter(
    (id) => typeof id === "string" && validSet.has(id)
  );
}

function saveCheckedIds(serviceId, version, checkedIds) {
  const store = readProgressStore();
  if (checkedIds.length === 0) {
    delete store[serviceId];
  } else {
    store[serviceId] = { version, checkedIds };
  }
  writeProgressStore(store);
}

function DocumentChecklist({
  services,
  selectedServiceId,
  onSelectService,
  language,
  apiBaseUrl,
  isSafeHttpUrl,
}) {
  const isHindi = language === "hi";
  const t = CHECKLIST_COPY[language];

  const [checklist, setChecklist] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const abortRef = useRef(null);
  const requestIdRef = useRef(0);

  const fetchChecklist = useCallback(
    async (serviceId, targetLanguage) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      setLoading(true);
      setError("");
      setChecklist(null);

      try {
        const response = await fetch(
          `${apiBaseUrl}/services/${encodeURIComponent(serviceId)}/checklist?language=${targetLanguage}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        if (requestIdRef.current === requestId) {
          const validIds = Array.isArray(data.items)
            ? data.items.map((item) => item.id)
            : [];
          const restored = loadCheckedIds(
            serviceId,
            data.checklist_version,
            validIds
          );
          setChecklist(data);
          setCheckedIds(restored);
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          return;
        }
        if (requestIdRef.current === requestId) {
          setError(CHECKLIST_COPY[targetLanguage].loadError);
          setCheckedIds([]);
        }
      } finally {
        if (requestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [apiBaseUrl]
  );

  useEffect(() => {
    fetchChecklist(selectedServiceId, language);
  }, [selectedServiceId, language, fetchChecklist]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  function toggleItem(itemId) {
    if (!checklist) return;
    setCheckedIds((previous) => {
      const next = previous.includes(itemId)
        ? previous.filter((id) => id !== itemId)
        : [...previous, itemId];
      saveCheckedIds(checklist.service_id, checklist.checklist_version, next);
      return next;
    });
  }

  function resetChecklist() {
    if (!checklist) return;
    setCheckedIds([]);
    saveCheckedIds(checklist.service_id, checklist.checklist_version, []);
  }

  const items = Array.isArray(checklist?.items) ? checklist.items : [];
  const totalItems = items.length;
  const completedCount = items.filter((item) =>
    checkedIds.includes(item.id)
  ).length;
  const progressPercent =
    totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <section className="checklist-section" id="checklist">
      <div className="checklist-heading">
        <div>
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.heading}</h2>
          <p>{t.subheading}</p>
        </div>

        <span className="checklist-badge">{t.preliminaryBadge}</span>
      </div>

      <div
        className="checklist-selector"
        role="group"
        aria-label={t.serviceSelectLabel}
      >
        {services.map((service) => {
          const isSelected = service.id === selectedServiceId;
          return (
            <button
              key={service.id}
              type="button"
              className={`checklist-tab${isSelected ? " active" : ""}`}
              aria-pressed={isSelected}
              onClick={() => onSelectService(service.id)}
            >
              <span aria-hidden="true">{service.icon}</span>{" "}
              <span>{isHindi ? service.hindiName : service.name}</span>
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
            onClick={() => fetchChecklist(selectedServiceId, language)}
          >
            {t.retryButton}
          </button>
        </div>
      )}

      {!loading && !error && checklist && (
        <div className="checklist-card">
          <div className="checklist-notice" role="note">
            <strong>ℹ️ {checklist.verification_status}:</strong>{" "}
            {checklist.notice}
          </div>

          <div className="checklist-progress-row">
            <div className="checklist-progress-info">
              <span className="checklist-progress-text">
                {t.progressText(completedCount, totalItems, progressPercent)}
              </span>
              <div
                className="checklist-progress-track"
                role="progressbar"
                aria-label={t.progressLabel}
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="checklist-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              className="checklist-reset"
              onClick={resetChecklist}
              disabled={completedCount === 0}
            >
              {t.resetButton}
            </button>
          </div>

          {totalItems > 0 && completedCount === totalItems && (
            <p className="checklist-complete-note" role="status">
              ✓ {t.allDone}
            </p>
          )}

          {totalItems === 0 ? (
            <p className="checklist-empty">{t.emptyChecklist}</p>
          ) : (
            <ul className="checklist-items">
              {items.map((item) => {
                const isChecked = checkedIds.includes(item.id);
                const inputId = `checklist-item-${item.id}`;
                const descId = `checklist-desc-${item.id}`;

                return (
                  <li
                    key={item.id}
                    className={`checklist-item${isChecked ? " checked" : ""}`}
                  >
                    <label className="checklist-label" htmlFor={inputId}>
                      <input
                        id={inputId}
                        name={item.id}
                        type="checkbox"
                        checked={isChecked}
                        aria-describedby={descId}
                        onChange={() => toggleItem(item.id)}
                      />
                      <span className="checklist-item-body">
                        <span className="checklist-item-header">
                          <span className="checklist-item-title">
                            {item.title}
                          </span>
                          <span className="checklist-item-tag">
                            {item.category} · {t.preliminaryItemTag}
                          </span>
                        </span>
                        <span className="checklist-item-desc" id={descId}>
                          {item.description}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="checklist-footer">
            <div className="checklist-meta">
              {checklist.verification_status && (
                <span>
                  <strong>{t.verificationStatus}:</strong>{" "}
                  {checklist.verification_status}
                </span>
              )}
              {checklist.last_verified_at && (
                <span>
                  <strong>{t.lastChecked}:</strong>{" "}
                  {checklist.last_verified_at}
                </span>
              )}
            </div>

            {isSafeHttpUrl(checklist.official_portal) && (
              <a
                className="portal-button"
                href={checklist.official_portal}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.portalButton}
              </a>
            )}
          </div>

          <p className="checklist-privacy">🔒 {t.privacyNote}</p>
        </div>
      )}
    </section>
  );
}

export default DocumentChecklist;
