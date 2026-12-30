import { useEffect, useRef, useState } from "react";
import ChatOrbBadge from "./ChatOrbBadge";

const MAX_MESSAGE_LENGTH = 1000;

function generateSessionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const CHAT_COPY = {
  en: {
    eyebrow: "SMART ASSISTANT",
    heading: "Ask JanSahayak",
    subheading: "Ask follow-up questions in Hindi, English, or Hinglish.",
    newChat: "New Chat",
    clearChat: "Clear",
    fallbackBadge: "Rule-based + Source Retrieval",
    llmBadge: "AI Grounded (RAG)",
    welcomeMessage:
      "Namaste! Welcome to JanSahayak AI. I can help with Madhya Pradesh certificate guidance (OBC, SC/ST, Income, and Domicile) and follow-up questions. What do you need help with?",
    thinking: "Thinking...",
    emptyAnswer: "Sorry, I could not generate a response.",
    emptyInputError: "Please type a question before sending.",
    backendError:
      "Could not connect to the backend. Please check that the FastAPI server is running.",
    retryButton: "Retry",
    recommendedLabel: "Recommended service",
    contextBadge: "Follow-up context",
    viewService: "View Details →",
    openChecklist: "Checklist →",
    copyAnswer: "Copy",
    copied: "Copied!",
    listen: "Listen",
    stopListening: "Stop",
    micStart: "Voice input",
    micStop: "Stop mic",
    micUnsupported: "Voice input is not supported in this browser. Please type your question.",
    micPermissionError: "Microphone permission was denied or unavailable. Please type your question.",
    micError: "Could not recognize speech. Please try again or type your question.",
    sourcesLabel: "Sources",
    inputPlaceholder: "Type your question here...",
    inputLabel: "Type your question",
    sendButton: "Send ↑",
    disclaimer:
      "Prototype only. Verify official requirements on government portals. Do not share Aadhaar numbers, OTPs, or passwords here.",
    dismissErrorAria: "Dismiss error message",
    followUpsLabel: "Suggested follow-ups",
    noMessages: "Start a new conversation using the input below or pick a quick question.",
    checkedPrefix: "Checked",
  },
  hi: {
    eyebrow: "स्मार्ट सहायक",
    heading: "JanSahayak से पूछें",
    subheading: "हिंदी, अंग्रेज़ी या हिंग्लिश में फॉलो-अप सवाल पूछें।",
    newChat: "नई चैट",
    clearChat: "साफ़ करें",
    fallbackBadge: "नियम + स्रोत आधारित मोड",
    llmBadge: "AI आधारित (RAG)",
    welcomeMessage:
      "नमस्ते! JanSahayak AI में आपका स्वागत है। मैं मध्य प्रदेश के चार प्रमाण पत्रों (OBC, SC/ST, आय, और निवास) से जुड़े सवालों और फॉलो-अप प्रश्नों में आपकी मदद कर सकता हूँ। आपको क्या जानकारी चाहिए?",
    thinking: "उत्तर तैयार हो रहा है...",
    emptyAnswer: "माफ़ कीजिए, मुझे कोई उत्तर नहीं मिला।",
    emptyInputError: "कृपया भेजने से पहले अपना सवाल लिखें।",
    backendError:
      "Backend से कनेक्शन नहीं हो पाया। कृपया जाँचें कि FastAPI server चल रहा है।",
    retryButton: "दोबारा प्रयास करें",
    recommendedLabel: "सुझाई गई सेवा",
    contextBadge: "पिछले संदर्भ से",
    viewService: "विवरण देखें →",
    openChecklist: "चेकलिस्ट →",
    copyAnswer: "कॉपी",
    copied: "कॉपी हो गया!",
    listen: "सुनें",
    stopListening: "रोकें",
    micStart: "आवाज़ से लिखें",
    micStop: "माइक रोकें",
    micUnsupported: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया अपना सवाल टाइप करें।",
    micPermissionError: "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया अपना सवाल टाइप करें।",
    micError: "आवाज़ स्पष्ट नहीं हो सकी। कृपया दोबारा प्रयास करें या टाइप करें।",
    sourcesLabel: "स्रोत",
    inputPlaceholder: "यहाँ अपना सवाल लिखें...",
    inputLabel: "अपना सवाल लिखें",
    sendButton: "भेजें ↑",
    disclaimer:
      "यह एक प्रोटोटाइप है। आधिकारिक नियम और दस्तावेज़ सरकारी पोर्टल पर जाँचें। यहाँ आधार नंबर, OTP या पासवर्ड साझा न करें।",
    dismissErrorAria: "त्रुटि संदेश बंद करें",
    followUpsLabel: "सुझाए गए प्रश्न",
    noMessages: "नीचे सवाल लिखकर या किसी त्वरित प्रश्न को चुनकर बातचीत शुरू करें।",
    checkedPrefix: "जाँचा गया",
  },
};

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function ChatSection({
  language,
  services,
  quickPrompts,
  apiBaseUrl,
  isSafeHttpUrl,
  onOpenService,
  onOpenChecklist,
}) {
  const isHindi = language === "hi";
  const t = CHAT_COPY[language];

  const [sessionId, setSessionId] = useState(() => generateSessionId());
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      isWelcome: true,
      text: CHAT_COPY.en.welcomeMessage,
      sources: [],
      suggestedFollowUps: [],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFailedMessage, setLastFailedMessage] = useState("");
  const [aiMode, setAiMode] = useState("rule_based_fallback");
  const [copiedId, setCopiedId] = useState("");
  const [speakingId, setSpeakingId] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");

  const chatEndRef = useRef(null);
  const abortRef = useRef(null);
  const conversationGenRef = useRef(0);
  const recognitionRef = useRef(null);
  const copyTimerRef = useRef(null);

  const canSpeak =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const canRecognizeSpeech = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    if (chatEndRef.current && typeof chatEndRef.current.scrollIntoView === "function") {
      chatEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  function stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId("");
  }

  function handleSpeak(itemId, text) {
    if (!canSpeak) return;
    if (speakingId === itemId) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isHindi ? "hi-IN" : "en-IN";
    utterance.onend = () => setSpeakingId("");
    utterance.onerror = () => setSpeakingId("");
    setSpeakingId(itemId);
    window.speechSynthesis.speak(utterance);
  }

  function handleVoiceToggle() {
    setVoiceNotice("");
    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) {
      setVoiceNotice(t.micUnsupported);
      return;
    }
    if (isRecording && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = isHindi ? "hi-IN" : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        if (transcript.trim()) {
          setMessage((prev) =>
            prev.trim() ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()
          );
        }
      };
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceNotice(t.micPermissionError);
        } else {
          setVoiceNotice(t.micError);
        }
        setIsRecording(false);
      };
      recognition.onend = () => {
        setIsRecording(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setIsRecording(true);
      recognition.start();
    } catch {
      setVoiceNotice(t.micPermissionError);
      setIsRecording(false);
    }
  }

  async function handleCopy(itemId, text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        setCopiedId(itemId);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopiedId(""), 2000);
      }
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  }

  function resetConversation(withWelcome = true) {
    conversationGenRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    stopSpeech();

    const oldSessionId = sessionId;
    const nextSessionId = generateSessionId();
    setSessionId(nextSessionId);
    setLoading(false);
    setError("");
    setLastFailedMessage("");
    setMessage("");
    setVoiceNotice("");
    setMessages(
      withWelcome
        ? [
            {
              id: `welcome-${Date.now()}`,
              role: "assistant",
              isWelcome: true,
              text: t.welcomeMessage,
              sources: [],
              suggestedFollowUps: [],
            },
          ]
        : []
    );

    if (typeof fetch === "function") {
      fetch(`${apiBaseUrl}/chat/session/${encodeURIComponent(oldSessionId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  }

  async function sendMessage(text = message, { isRetry = false } = {}) {
    const userMessage = text.trim();
    if (loading) return;

    if (!userMessage) {
      setError(t.emptyInputError);
      return;
    }

    if (!isRetry) {
      setMessages((previous) => [
        ...previous,
        { id: `user-${Date.now()}`, role: "user", text: userMessage },
      ]);
      setMessage("");
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const gen = conversationGenRef.current;

    setLoading(true);
    setError("");
    setLastFailedMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          language,
          session_id: sessionId,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      if (conversationGenRef.current !== gen) return;

      if (data.session_id && data.session_id !== sessionId) {
        setSessionId(data.session_id);
      }
      if (data.response_mode) {
        setAiMode(data.response_mode);
      }

      setMessages((previous) => [
        ...previous,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: data.answer || t.emptyAnswer,
          serviceId: data.service_id || null,
          recommendedService: data.recommended_service || null,
          usedContext: Boolean(data.used_context),
          aiNotice: data.ai_notice || "",
          sources: Array.isArray(data.sources) ? data.sources : [],
          suggestedFollowUps: Array.isArray(data.suggested_follow_ups)
            ? data.suggested_follow_ups
            : [],
        },
      ]);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (conversationGenRef.current === gen) {
        setError(t.backendError);
        setLastFailedMessage(userMessage);
      }
    } finally {
      if (conversationGenRef.current === gen) {
        setLoading(false);
      }
    }
  }

  function findServiceById(serviceId) {
    return services.find((service) => service.id === serviceId) || null;
  }

  const lastAssistant = [...messages]
    .reverse()
    .find((item) => item.role === "assistant" && item.suggestedFollowUps?.length > 0);

  return (
    <section className="chat-section" id="assistant">
      <div className="chat-heading-row">
        <div className="chat-heading">
          <ChatOrbBadge />
          <div>
            <span className="eyebrow">{t.eyebrow}</span>
            <h2>{t.heading}</h2>
            <p>{t.subheading}</p>
          </div>
        </div>

        <div className="chat-toolbar">
          <span className="ai-mode-badge">
            {aiMode === "llm_rag" || aiMode === "llm" ? t.llmBadge : t.fallbackBadge}
          </span>
          <button
            type="button"
            className="chat-tool-button"
            onClick={() => resetConversation(true)}
          >
            {t.newChat}
          </button>
          <button
            type="button"
            className="chat-tool-button"
            onClick={() => resetConversation(false)}
          >
            {t.clearChat}
          </button>
        </div>
      </div>

      <div className="chat-window" aria-live="polite" aria-label={t.heading}>
        {messages.length === 0 && (
          <p className="chat-empty-state">{t.noMessages}</p>
        )}

        {messages.map((item) => {
          const displayText = item.isWelcome ? t.welcomeMessage : item.text;
          const matchedService = item.serviceId
            ? findServiceById(item.serviceId)
            : null;
          const validSources = (item.sources || []).filter((src) =>
            isSafeHttpUrl(src.url)
          );

          return (
            <div className={`message-row ${item.role}`} key={item.id}>
              {item.role === "assistant" && (
                <span className="message-avatar" aria-hidden="true">
                  🤖
                </span>
              )}

              <div className="message-bubble">
                {item.role === "assistant" && item.usedContext && (
                  <span className="context-chip">{t.contextBadge}</span>
                )}

                <p className="message-text">{displayText}</p>

                {matchedService && (() => {
                  const serviceTitle = isHindi
                    ? matchedService.hindiName
                    : matchedService.name;
                  return (
                    <div className="recommended-row">
                      <div className="recommended-header">
                        <span className="recommended-chip">
                          {t.recommendedLabel}: {serviceTitle}
                        </span>
                      </div>
                      <div className="recommended-actions">
                        <button
                          type="button"
                          className="recommended-action"
                          aria-label={`${t.viewService.replace(" →", "")} for ${serviceTitle}`}
                          onClick={(event) =>
                            onOpenService(matchedService, event.currentTarget)
                          }
                        >
                          {t.viewService}
                        </button>
                        <button
                          type="button"
                          className="recommended-action recommended-action-secondary"
                          aria-label={`${t.openChecklist.replace(" →", "")} for ${serviceTitle}`}
                          onClick={() => onOpenChecklist(matchedService.id)}
                        >
                          {t.openChecklist}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {validSources.length > 0 && (
                  <div className="source-list">
                    <strong>{t.sourcesLabel}:</strong>
                    <ul>
                      {validSources.map((src) => (
                        <li key={src.id}>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {src.title} ↗
                          </a>{" "}
                          <span className="source-meta">
                            ({src.verification_status}
                            {src.retrieved_at ? `, ${t.checkedPrefix} ${src.retrieved_at}` : ""})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.role === "assistant" && item.aiNotice && (
                  <p className="ai-notice">{item.aiNotice}</p>
                )}

                {item.role === "assistant" && (
                  <div className="message-actions">
                    <button
                      type="button"
                      className="message-action-btn"
                      onClick={() => handleCopy(item.id, displayText)}
                    >
                      {copiedId === item.id ? t.copied : t.copyAnswer}
                    </button>
                    {canSpeak && (
                      <button
                        type="button"
                        className="message-action-btn"
                        onClick={() => handleSpeak(item.id, displayText)}
                      >
                        {speakingId === item.id ? t.stopListening : t.listen}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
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
        {quickPrompts.map((prompt) => (
          <button
            type="button"
            key={prompt.id}
            onClick={() => sendMessage(isHindi ? prompt.hi : prompt.en)}
            disabled={loading}
          >
            {isHindi ? prompt.hi : prompt.en}
          </button>
        ))}
      </div>

      {lastAssistant && (
        <div className="follow-up-row" aria-label={t.followUpsLabel}>
          <span className="follow-up-label">{t.followUpsLabel}:</span>
          {lastAssistant.suggestedFollowUps.map((promptText) => (
            <button
              type="button"
              key={promptText}
              className="follow-up-chip"
              onClick={() => sendMessage(promptText)}
              disabled={loading}
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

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
            if (error) setError("");
          }}
          placeholder={t.inputPlaceholder}
          aria-label={t.inputLabel}
        />

        <button
          type="button"
          className={`mic-button${isRecording ? " recording" : ""}`}
          onClick={handleVoiceToggle}
          aria-label={isRecording ? t.micStop : t.micStart}
          title={canRecognizeSpeech ? (isRecording ? t.micStop : t.micStart) : t.micUnsupported}
        >
          {isRecording ? "⏹" : "🎤"}
        </button>

        <button type="submit" disabled={loading}>
          {t.sendButton}
        </button>
      </form>

      {voiceNotice && (
        <p className="voice-notice" role="status">
          {voiceNotice}
        </p>
      )}

      {error && (
        <div className="inline-error" role="alert">
          <span>{error}</span>
          <div className="inline-error-actions">
            {lastFailedMessage && (
              <button
                type="button"
                className="modal-retry"
                onClick={() => sendMessage(lastFailedMessage, { isRetry: true })}
              >
                {t.retryButton}
              </button>
            )}
            <button
              type="button"
              onClick={() => setError("")}
              aria-label={t.dismissErrorAria}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <p className="chat-disclaimer">🔒 {t.disclaimer}</p>
    </section>
  );
}

export default ChatSection;
