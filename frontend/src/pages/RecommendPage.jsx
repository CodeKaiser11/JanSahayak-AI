import { useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import { isSafeHttpUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { recommendService } from "../services/api";

const EXAMPLES = [
  { en: "I need an income certificate for scholarship", hi: "मुझे छात्रवृत्ति के लिए आय प्रमाण पत्र चाहिए" },
  { en: "Mujhe domicile certificate banana hai", hi: "मुझे मूल निवासी प्रमाण पत्र बनवाना है" },
  { en: "OBC caste certificate documents", hi: "OBC जाति प्रमाण पत्र के दस्तावेज़" },
  { en: "SC/ST caste certificate process", hi: "SC/ST जाति प्रमाण पत्र प्रक्रिया" },
];

function RecommendPage() {
  const { language, isHindi } = useLanguage();
  const [requirement, setRequirement] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(text = requirement) {
    const cleaned = text.trim();
    if (loading) return;
    if (!cleaned) {
      setError(
        isHindi
          ? "कृपया अपनी आवश्यकता लिखें।"
          : "Please describe what certificate or service you need."
      );
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await recommendService(cleaned, language);
      setResult(data);
    } catch {
      setError(
        isHindi
          ? "सुझाव प्राप्त नहीं हो सका। कृपया जाँचें कि FastAPI backend चल रहा है।"
          : "Could not fetch recommendation. Please verify the FastAPI backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <section className="page-hero page-hero-compact">
        <span className="eyebrow">
          {isHindi ? "स्मार्ट सेवा सुझाव" : "SERVICE RECOMMENDER"}
        </span>
        <h1>
          {isHindi
            ? "अपने लिए सही प्रमाण पत्र पहचानें"
            : "Find the Right Certificate Service"}
        </h1>
        <p>
          {isHindi
            ? "अपनी ज़रूरत सरल भाषा (हिंदी, अंग्रेज़ी या हिंग्लिश) में लिखें। यह पात्रता निर्णय नहीं, केवल प्रारंभिक सुझाव है।"
            : "Describe your requirement in English, Hindi, or Hinglish. Recommendations are helpful pointers, not official eligibility decisions."}
        </p>
      </section>

      <section className="section narrow-section">
        <div className="panel-card">
          <form
            className="recommend-form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}
          >
            <label htmlFor="recommend-input" className="form-label">
              {isHindi
                ? "आपको किस सेवा या प्रमाण पत्र की आवश्यकता है?"
                : "What service or certificate do you need help with?"}
            </label>
            <textarea
              id="recommend-input"
              name="requirement"
              rows={3}
              maxLength={1000}
              value={requirement}
              onChange={(event) => {
                setRequirement(event.target.value);
                if (error) setError("");
              }}
              placeholder={
                isHindi
                  ? "उदाहरण: मुझे निवास प्रमाण पत्र बनवाना है..."
                  : "Example: I need to apply for a domicile certificate in Madhya Pradesh..."
              }
            />
            <button
              type="submit"
              className="btn btn-saffron"
              disabled={loading}
            >
              {isHindi ? "सेवा सुझाएँ →" : "Get Recommendation →"}
            </button>
          </form>

          <div className="example-row">
            <span className="example-label">
              {isHindi ? "उदाहरण:" : "Try:"}
            </span>
            {EXAMPLES.map((item) => {
              const text = isHindi ? item.hi : item.en;
              return (
                <button
                  key={item.en}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setRequirement(text);
                    handleSubmit(text);
                  }}
                >
                  {text}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <LoadingSpinner
            label={isHindi ? "सुझाव तैयार हो रहा है..." : "Finding matching service..."}
          />
        )}

        {error && <ErrorMessage message={error} />}

        {!loading && !error && result && (
          <div className="result-card">
            <div className="result-header">
              <span className="eyebrow">
                {isHindi ? "सुझाव परिणाम" : "RECOMMENDATION RESULT"}
              </span>
              {result.recommended_service && (
                <h2>{result.recommended_service}</h2>
              )}
            </div>

            <p className="result-answer">{result.answer}</p>

            {result.intent && (
              <p className="result-meta">
                <strong>{isHindi ? "पहचाना गया उद्देश्य:" : "Detected intent:"}</strong>{" "}
                {result.intent.replace(/_/g, " ")}
              </p>
            )}

            <div className="result-actions">
              {result.service_id && (
                <>
                  <Link
                    className="btn btn-primary"
                    to={`/services/${result.service_id}`}
                  >
                    {isHindi ? "सेवा विवरण देखें →" : "View Service Details →"}
                  </Link>
                  <Link
                    className="btn btn-outline"
                    to={`/checklist/${result.service_id}`}
                  >
                    {isHindi ? "दस्तावेज़ चेकलिस्ट" : "Open Checklist"}
                  </Link>
                </>
              )}
              {isSafeHttpUrl(result.official_portal) && (
                <a
                  className="btn btn-outline"
                  href={result.official_portal}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {isHindi ? "आधिकारिक पोर्टल ↗" : "Official Portal ↗"}
                </a>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default RecommendPage;
