import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function NotFoundPage() {
  const { isHindi } = useLanguage();

  return (
    <div className="page-container">
      <section className="section not-found">
        <span className="not-found-code">404</span>
        <h1>{isHindi ? "पेज नहीं मिला" : "Page Not Found"}</h1>
        <p>
          {isHindi
            ? "आप जिस पेज को खोज रहे हैं वह उपलब्ध नहीं है या उसका पता बदल गया है।"
            : "The page you are looking for does not exist or may have moved."}
        </p>
        <div className="page-actions center">
          <Link className="btn btn-primary" to="/">
            {isHindi ? "होम पेज पर जाएँ" : "Go to Home"}
          </Link>
          <Link className="btn btn-outline" to="/services">
            {isHindi ? "सेवाएँ देखें" : "Browse Services"}
          </Link>
        </div>
      </section>
    </div>
  );
}

export default NotFoundPage;
