import { useLanguage } from "../context/LanguageContext";

function LanguageToggle() {
  const { isHindi, toggleLanguage } = useLanguage();
  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggleLanguage}
      aria-label={isHindi ? "भाषा अंग्रेज़ी में बदलें" : "Switch language to Hindi"}
    >
      {isHindi ? "English" : "हिंदी"}
    </button>
  );
}

export default LanguageToggle;
