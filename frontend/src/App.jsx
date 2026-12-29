import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "./config";
import DocumentChecklist from "./components/DocumentChecklist";
import "./App.css";

const SERVICES = [
  {
    id: "obc_certificate",
    name: "OBC Caste Certificate",
    hindiName: "OBC जाति प्रमाण पत्र",
    icon: "📄",
    description: "Get guidance about the OBC caste certificate.",
    hindiDescription: "OBC जाति प्रमाण पत्र की जानकारी प्राप्त करें।",
  },
  {
    id: "sc_st_certificate",
    name: "SC/ST Caste Certificate",
    hindiName: "SC/ST जाति प्रमाण पत्र",
    icon: "📋",
    description: "Understand the SC/ST certificate application process.",
    hindiDescription: "SC/ST जाति प्रमाण पत्र की प्रक्रिया जानें।",
  },
  {
    id: "income_certificate",
    name: "Income Certificate",
    hindiName: "आय प्रमाण पत्र",
    icon: "💰",
    description: "Learn about the income certificate application.",
    hindiDescription: "आय प्रमाण पत्र के लिए जानकारी प्राप्त करें।",
  },
  {
    id: "domicile_certificate",
    name: "Domicile Certificate",
    hindiName: "निवास प्रमाण पत्र",
    icon: "🏠",
    description: "Learn about the domicile certificate process.",
    hindiDescription: "निवास प्रमाण पत्र की प्रक्रिया जानें।",
  },
];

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

const OFFICIAL_PORTAL_URL = "https://mpedistrict.gov.in/";
const MAX_MESSAGE_LENGTH = 1000;

const COPY = {
  en: {
    brandSubtitle: "Your Citizen Service Assistant",
    navServices: "Services",
    navChecklist: "Checklist",
    navAssistant: "Assistant",
    navPortal: "Official Portal",
    statusOnline: "Prototype Ready",
    toggleLanguage: "हिंदी",
    toggleLanguageLabel: "Switch language to Hindi",
    heroBadge: "SMART CITIZEN ASSISTANT",
    heroTitleLine1: "Government Services,",
    heroTitleLine2: "Made Simple.",
    heroSubtitle:
      "JanSahayak AI helps Madhya Pradesh citizens understand government services and certificate application procedures.",
    heroCta: "Explore Services ↓",
    servicesEyebrow: "GOVERNMENT SERVICES",
    servicesHeading: "How Can We Help You?",
    servicesSubheading:
      "Select a service to explore its application guidance.",
    serviceCount: "04 Services",
    viewDetails: "View Details →",
    portalSectionEyebrow: "OFFICIAL GOVERNMENT PORTAL",
    portalSectionHeading: "Verify Before You Apply",
    portalSectionText:
      "JanSahayak AI gives general guidance only. Always confirm current eligibility, required documents, fees, and timelines on the official Madhya Pradesh e-District portal before applying.",
    openOfficialPortal: "Open MP e-District Portal ↗",
    chatEyebrow: "RULE-BASED ASSISTANT",
    chatHeading: "Ask JanSahayak",
    chatSubheading: "Ask your question in Hindi or English.",
    welcomeMessage:
      "Namaste! Welcome to JanSahayak AI. I can help you understand Madhya Pradesh government services (OBC, SC/ST, Income, and Domicile certificates). What do you need help with?",
    thinking: "Thinking...",
    emptyAnswer: "Sorry, I could not generate a response.",
    emptyInputError: "Please type a question before sending.",
    backendError:
      "Could not connect to the backend. Please check that the FastAPI server is running.",
    modalLoadError: "Could not load service details. Please try again.",
    retryButton: "Try Again",
    recommendedLabel: "Recommended service",
    inputPlaceholder: "Type your question here...",
    inputLabel: "Type your question",
    sendButton: "Send ↑",
    chatDisclaimer:
      "Prototype only. Verify official requirements on government portals. Do not share Aadhaar numbers, OTPs, or passwords here.",
    footerText: "A citizen service assistant prototype for Madhya Pradesh.",
    footerPortal: "MP e-District Portal ↗",
    footerDisclaimer:
      "Not an official government website. General guidance only.",
    modalCloseAria: "Close service details",
    modalAbout: "About this service",
    modalEligibility: "Eligibility",
    modalDocuments: "Required Documents",
    modalProcess: "Application Process",
    modalNextStep: "Next Step",
    modalVerification: "Verification Status",
    modalLastVerified: "Last Checked",
    modalPortalButton: "Open Official Portal ↗",
    modalSourceLabel: "Official Source",
    modalLoading: "Loading details...",
    modalCloseButton: "Close",
    modalChecklistButton: "Open Document Checklist →",
    dismissErrorAria: "Dismiss error message",
    chatViewService: "View Details →",
  },
  hi: {
    brandSubtitle: "आपकी सरकारी सेवा सहायक",
    navServices: "सेवाएँ",
    navChecklist: "चेकलिस्ट",
    navAssistant: "सहायक",
    navPortal: "आधिकारिक पोर्टल",
    statusOnline: "प्रोटोटाइप तैयार",
    toggleLanguage: "English",
    toggleLanguageLabel: "भाषा अंग्रेज़ी में बदलें",
    heroBadge: "स्मार्ट नागरिक सहायक",
    heroTitleLine1: "सरकारी सेवाएँ अब",
    heroTitleLine2: "आसान और सरल",
    heroSubtitle:
      "JanSahayak AI मध्य प्रदेश के नागरिकों को सरकारी सेवाओं और प्रमाण पत्र आवेदन प्रक्रिया को समझने में मदद करता है।",
    heroCta: "सेवाएँ देखें ↓",
    servicesEyebrow: "सरकारी सेवाएँ",
    servicesHeading: "आपको किस सेवा की ज़रूरत है?",
    servicesSubheading:
      "किसी सेवा पर क्लिक करके उसकी सामान्य जानकारी प्राप्त करें।",
    serviceCount: "04 सेवाएँ",
    viewDetails: "जानकारी देखें →",
    portalSectionEyebrow: "आधिकारिक सरकारी पोर्टल",
    portalSectionHeading: "आवेदन से पहले पुष्टि करें",
    portalSectionText:
      "JanSahayak AI केवल सामान्य मार्गदर्शन देता है। आवेदन करने से पहले आधिकारिक मध्य प्रदेश e-District पोर्टल पर वर्तमान पात्रता, आवश्यक दस्तावेज़, शुल्क और समय-सीमा अवश्य जाँचें।",
    openOfficialPortal: "MP e-District पोर्टल खोलें ↗",
    chatEyebrow: "सहायक चैट",
    chatHeading: "JanSahayak से पूछें",
    chatSubheading: "अपना सवाल हिंदी या अंग्रेज़ी में लिखें।",
    welcomeMessage:
      "नमस्ते! JanSahayak AI में आपका स्वागत है। मैं मध्य प्रदेश के चार प्रमाण पत्रों (OBC, SC/ST, आय, और निवास) की सामान्य जानकारी में आपकी मदद कर सकता हूँ। आपको किस सेवा की जानकारी चाहिए?",
    thinking: "उत्तर तैयार हो रहा है...",
    emptyAnswer: "माफ़ कीजिए, मुझे कोई उत्तर नहीं मिला।",
    emptyInputError: "कृपया भेजने से पहले अपना सवाल लिखें।",
    backendError:
      "Backend से कनेक्शन नहीं हो पाया। कृपया जाँचें कि FastAPI server चल रहा है।",
    modalLoadError:
      "इस सेवा की जानकारी लोड नहीं हो सकी। कृपया दोबारा कोशिश करें।",
    retryButton: "दोबारा कोशिश करें",
    recommendedLabel: "सुझाई गई सेवा",
    inputPlaceholder: "यहाँ अपना सवाल लिखें...",
    inputLabel: "अपना सवाल लिखें",
    sendButton: "भेजें ↑",
    chatDisclaimer:
      "यह एक प्रोटोटाइप है। आधिकारिक नियम और दस्तावेज़ सरकारी पोर्टल पर जाँचें। यहाँ आधार नंबर, OTP या पासवर्ड साझा न करें।",
    footerText: "मध्य प्रदेश के नागरिकों के लिए बनाया गया एक प्रोटोटाइप।",
    footerPortal: "MP e-District पोर्टल ↗",
    footerDisclaimer: "यह आधिकारिक सरकारी वेबसाइट नहीं है। केवल सामान्य जानकारी।",
    modalCloseAria: "सेवा विवरण बंद करें",
    modalAbout: "इस सेवा के बारे में",
    modalEligibility: "पात्रता",
    modalDocuments: "आवश्यक दस्तावेज़",
    modalProcess: "आवेदन प्रक्रिया",
    modalNextStep: "अगला कदम",
    modalVerification: "सत्यापन स्थिति",
    modalLastVerified: "अंतिम जाँच",
    modalPortalButton: "आधिकारिक पोर्टल खोलें ↗",
    modalSourceLabel: "आधिकारिक स्रोत",
    modalLoading: "जानकारी लोड हो रही है...",
    modalCloseButton: "बंद करें",
    modalChecklistButton: "दस्तावेज़ चेकलिस्ट खोलें →",
    dismissErrorAria: "त्रुटि संदेश बंद करें",
    chatViewService: "विवरण देखें →",
  },
};

function isSafeHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function App() {
  const [language, setLanguage] = useState("en");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      isWelcome: true,
      text: COPY.en.welcomeMessage,
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [serviceDetails, setServiceDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [checklistServiceId, setChecklistServiceId] = useState("obc_certificate");

  const isHindi = language === "hi";
  const t = COPY[language];

  const chatEndRef = useRef(null);
  const modalCloseRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const activeModalRequestRef = useRef(0);
  const modalAbortRef = useRef(null);

  useEffect(() => {
    document.title = "JanSahayak AI";
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (chatEndRef.current && typeof chatEndRef.current.scrollIntoView === "function") {
      chatEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages, chatLoading]);

  const fetchServiceGuidance = useCallback(async (service, targetLanguage) => {
    if (modalAbortRef.current) {
      modalAbortRef.current.abort();
    }

    const controller = new AbortController();
    modalAbortRef.current = controller;
    const requestId = activeModalRequestRef.current + 1;
    activeModalRequestRef.current = requestId;

    setModalLoading(true);
    setModalError("");
    setServiceDetails(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/services/${encodeURIComponent(service.id)}/guidance?language=${targetLanguage}`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      if (activeModalRequestRef.current === requestId) {
        setServiceDetails(data);
      }
    } catch (err) {
      if (err && err.name === "AbortError") {
        return;
      }
      if (activeModalRequestRef.current === requestId) {
        setModalError(COPY[targetLanguage].modalLoadError);
      }
    } finally {
      if (activeModalRequestRef.current === requestId) {
        setModalLoading(false);
      }
    }
  }, []);

  const closeService = useCallback(() => {
    if (modalAbortRef.current) {
      modalAbortRef.current.abort();
      modalAbortRef.current = null;
    }
    activeModalRequestRef.current += 1;
    setSelectedService(null);
    setServiceDetails(null);
    setModalLoading(false);
    setModalError("");

    const previous = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (previous && typeof previous.focus === "function") {
      previous.focus();
    }
  }, []);

  useEffect(() => {
    if (!selectedService) return undefined;

    if (modalCloseRef.current && typeof modalCloseRef.current.focus === "function") {
      modalCloseRef.current.focus();
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeService();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedService, closeService]);

  useEffect(() => {
    return () => {
      if (modalAbortRef.current) {
        modalAbortRef.current.abort();
      }
    };
  }, []);

  function openService(service, triggerElement = null) {
    lastFocusedRef.current = triggerElement || document.activeElement;
    setSelectedService(service);
    fetchServiceGuidance(service, language);
  }

  function handleLanguageToggle() {
    const nextLanguage = language === "en" ? "hi" : "en";
    setLanguage(nextLanguage);
    setChatError("");

    if (selectedService) {
      fetchServiceGuidance(selectedService, nextLanguage);
    }
  }

  async function sendMessage(text = message) {
    const userMessage = text.trim();

    if (chatLoading) return;

    if (!userMessage) {
      setChatError(t.emptyInputError);
      return;
    }

    setMessages((previous) => [
      ...previous,
      { role: "user", text: userMessage },
    ]);

    setMessage("");
    setChatLoading(true);
    setChatError("");

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.answer || t.emptyAnswer,
          serviceId: data.service_id || null,
          recommendedService: data.recommended_service || null,
        },
      ]);
    } catch {
      setChatError(t.backendError);
    } finally {
      setChatLoading(false);
    }
  }

  function openChecklistForService(serviceId) {
    setChecklistServiceId(serviceId);
    closeService();
    const section = document.getElementById("checklist");
    if (section && typeof section.scrollIntoView === "function") {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function findServiceById(serviceId) {
    return SERVICES.find((service) => service.id === serviceId) || null;
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-icon" aria-hidden="true">
            🏛️
          </span>
          <span>
            <strong>JanSahayak AI</strong>
            <small>{t.brandSubtitle}</small>
          </span>
        </a>

        <nav className="header-nav" aria-label={isHindi ? "मुख्य नेविगेशन" : "Primary navigation"}>
          <a href="#services">{t.navServices}</a>
          <a href="#checklist">{t.navChecklist}</a>
          <a href="#assistant">{t.navAssistant}</a>
          <a href="#portal">{t.navPortal}</a>
        </nav>

        <div className="header-actions">
          <span className="status">
            <span className="status-dot" aria-hidden="true"></span>
            <span className="status-text">{t.statusOnline}</span>
          </span>

          <button
            type="button"
            className="language-button"
            onClick={handleLanguageToggle}
            aria-label={t.toggleLanguageLabel}
          >
            {t.toggleLanguage}
          </button>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-badge">✨ {t.heroBadge}</div>

          <h1>
            {t.heroTitleLine1}
            <br />
            <span>{t.heroTitleLine2}</span>
          </h1>

          <p>{t.heroSubtitle}</p>

          <a className="hero-button" href="#services">
            {t.heroCta}
          </a>
        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t.servicesEyebrow}</span>
              <h2>{t.servicesHeading}</h2>
              <p>{t.servicesSubheading}</p>
            </div>

            <span className="service-count">{t.serviceCount}</span>
          </div>

          <div className="service-grid">
            {SERVICES.map((service) => (
              <button
                type="button"
                className="service-card"
                key={service.id}
                onClick={(event) => openService(service, event.currentTarget)}
              >
                <span className="service-icon" aria-hidden="true">
                  {service.icon}
                </span>
                <span className="service-name">
                  {isHindi ? service.hindiName : service.name}
                </span>
                <span className="service-description">
                  {isHindi ? service.hindiDescription : service.description}
                </span>
                <span className="service-link">{t.viewDetails}</span>
              </button>
            ))}
          </div>
        </section>

        <DocumentChecklist
          services={SERVICES}
          selectedServiceId={checklistServiceId}
          onSelectService={setChecklistServiceId}
          language={language}
          apiBaseUrl={API_BASE_URL}
          isSafeHttpUrl={isSafeHttpUrl}
        />

        <section className="chat-section" id="assistant">
          <div className="chat-heading">
            <div className="chat-avatar" aria-hidden="true">
              🤖
            </div>
            <div>
              <span className="eyebrow">{t.chatEyebrow}</span>
              <h2>{t.chatHeading}</h2>
              <p>{t.chatSubheading}</p>
            </div>
          </div>

          <div className="chat-window" aria-live="polite" aria-label={t.chatHeading}>
            {messages.map((item, index) => {
              const displayText = item.isWelcome ? t.welcomeMessage : item.text;
              const matchedService = item.serviceId
                ? findServiceById(item.serviceId)
                : null;

              return (
                <div
                  className={`message-row ${item.role}`}
                  key={`${index}-${item.role}`}
                >
                  {item.role === "assistant" && (
                    <span className="message-avatar" aria-hidden="true">
                      🤖
                    </span>
                  )}

                  <div className="message-bubble">
                    <p className="message-text">{displayText}</p>
                    {matchedService && (
                      <div className="recommended-row">
                        <span className="recommended-chip">
                          {t.recommendedLabel}:{" "}
                          {isHindi
                            ? matchedService.hindiName
                            : matchedService.name}
                        </span>
                        <button
                          type="button"
                          className="recommended-action"
                          onClick={(event) =>
                            openService(matchedService, event.currentTarget)
                          }
                        >
                          {t.chatViewService}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {chatLoading && (
              <div className="message-row assistant" role="status">
                <span className="message-avatar" aria-hidden="true">
                  🤖
                </span>
                <div className="message-bubble typing">{t.thinking}</div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <div className="quick-prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                type="button"
                key={prompt.id}
                onClick={() => sendMessage(isHindi ? prompt.hi : prompt.en)}
                disabled={chatLoading}
              >
                {isHindi ? prompt.hi : prompt.en}
              </button>
            ))}
          </div>

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              id="chat-message-input"
              name="message"
              type="text"
              value={message}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => {
                setMessage(event.target.value);
                if (chatError) setChatError("");
              }}
              placeholder={t.inputPlaceholder}
              aria-label={t.inputLabel}
            />

            <button type="submit" disabled={chatLoading}>
              {t.sendButton}
            </button>
          </form>

          {chatError && (
            <div className="inline-error" role="alert">
              <span>{chatError}</span>
              <button
                type="button"
                onClick={() => setChatError("")}
                aria-label={t.dismissErrorAria}
              >
                ×
              </button>
            </div>
          )}

          <p className="chat-disclaimer">🔒 {t.chatDisclaimer}</p>
        </section>

        <section className="portal-section" id="portal">
          <div>
            <span className="eyebrow">{t.portalSectionEyebrow}</span>
            <h2>{t.portalSectionHeading}</h2>
            <p>{t.portalSectionText}</p>
          </div>

          <a
            className="portal-button"
            href={OFFICIAL_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.openOfficialPortal}
          </a>
        </section>

        <footer className="footer">
          <div className="footer-brand">🏛️ JanSahayak AI</div>
          <p>{t.footerText}</p>
          <p className="footer-disclaimer">{t.footerDisclaimer}</p>
          <a
            href={OFFICIAL_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.footerPortal}
          </a>
        </footer>
      </main>

      {selectedService && (
        <div className="modal-backdrop" onClick={closeService}>
          <section
            className="service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={modalCloseRef}
              type="button"
              className="modal-close"
              onClick={closeService}
              aria-label={t.modalCloseAria}
            >
              ×
            </button>

            <div className="modal-icon" aria-hidden="true">
              {selectedService.icon}
            </div>

            <h2 id="modal-title">
              {isHindi ? selectedService.hindiName : selectedService.name}
            </h2>

            {modalLoading && (
              <p className="modal-loading" role="status">
                {t.modalLoading}
              </p>
            )}

            {!modalLoading && modalError && (
              <div className="modal-error" role="alert">
                <p>{modalError}</p>
                <button
                  type="button"
                  className="modal-retry"
                  onClick={() => fetchServiceGuidance(selectedService, language)}
                >
                  {t.retryButton}
                </button>
              </div>
            )}

            {!modalLoading && !modalError && serviceDetails && (
              <>
                <h3>{t.modalAbout}</h3>
                <p>{serviceDetails.purpose}</p>

                {serviceDetails.eligibility && (
                  <>
                    <h3>{t.modalEligibility}</h3>
                    <p>{serviceDetails.eligibility}</p>
                  </>
                )}

                {serviceDetails.required_documents && (
                  <>
                    <h3>{t.modalDocuments}</h3>
                    <p>{serviceDetails.required_documents}</p>
                  </>
                )}

                {serviceDetails.application_process && (
                  <>
                    <h3>{t.modalProcess}</h3>
                    <p>{serviceDetails.application_process}</p>
                  </>
                )}

                <h3>{t.modalNextStep}</h3>
                <p>{serviceDetails.next_step}</p>

                <div className="modal-meta">
                  {serviceDetails.verification_status && (
                    <span>
                      <strong>{t.modalVerification}:</strong>{" "}
                      {serviceDetails.verification_status}
                    </span>
                  )}
                  {serviceDetails.last_verified_at && (
                    <span>
                      <strong>{t.modalLastVerified}:</strong>{" "}
                      {serviceDetails.last_verified_at}
                    </span>
                  )}
                </div>

                {isSafeHttpUrl(serviceDetails.official_portal) && (
                  <a
                    className="portal-button"
                    href={serviceDetails.official_portal}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.modalPortalButton}
                  </a>
                )}

                <p className="modal-note">
                  ℹ️ {serviceDetails.information_status}
                </p>
              </>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="modal-checklist-action"
                onClick={() => openChecklistForService(selectedService.id)}
              >
                {t.modalChecklistButton}
              </button>

              <button
                type="button"
                className="modal-secondary"
                onClick={closeService}
              >
                {t.modalCloseButton}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
