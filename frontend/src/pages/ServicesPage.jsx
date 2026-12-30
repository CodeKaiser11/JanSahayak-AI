import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";
import { normalizeService } from "../config";
import { useLanguage } from "../context/LanguageContext";
import { getServices } from "../services/api";

function ServicesPage() {
  const { isHindi } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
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
        setServices(
          Array.isArray(data.services) ? data.services.map(normalizeService) : []
        );
        setError("");
        setLoaded(true);
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        setError(
          isHindi
            ? "सेवाएँ लोड नहीं हो सकीं। कृपया दोबारा प्रयास करें।"
            : "Could not load services from the backend. Please try again."
        );
        setLoaded(true);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryCount, isHindi]);

  const categories = useMemo(() => {
    const unique = new Set(services.map((s) => s.category));
    return ["all", ...Array.from(unique)];
  }, [services]);

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = category === "all" || service.category === category;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return [
        service.name,
        service.hindiName,
        service.description,
        service.hindiDescription,
        service.category,
        service.id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [services, category, query]);

  function handleQueryChange(next) {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setSearchParams({}, { replace: true });
  }

  return (
    <div className="page-container">
      <section className="page-hero">
        <span className="eyebrow">
          {isHindi ? "सरकारी सेवाएँ" : "GOVERNMENT SERVICES"}
        </span>
        <h1>
          {isHindi
            ? "उपलब्ध नागरिक सेवाएँ"
            : "Explore Madhya Pradesh Citizen Services"}
        </h1>
        <p>
          {isHindi
            ? "नाम या श्रेणी के आधार पर सेवाएँ खोजें और विवरण या प्रारंभिक दस्तावेज़ चेकलिस्ट देखें।"
            : "Search or filter supported government certificate services returned by the backend API."}
        </p>
      </section>

      <section className="section">
        <div className="filter-bar">
          <SearchBar
            id="services-page-search"
            name="serviceSearch"
            value={query}
            onChange={handleQueryChange}
            label={isHindi ? "सेवाएँ खोजें" : "Search services"}
            placeholder={
              isHindi
                ? "सेवा का नाम लिखें..."
                : "Filter by service name or keyword..."
            }
          />

          <div
            className="filter-chips"
            role="group"
            aria-label={isHindi ? "श्रेणी फ़िल्टर" : "Filter by category"}
          >
            {categories.map((cat) => {
              const active = category === cat;
              const label =
                cat === "all"
                  ? isHindi
                    ? "सभी श्रेणियाँ"
                    : "All Categories"
                  : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`chip-btn${active ? " active" : ""}`}
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                >
                  {label}
                </button>
              );
            })}
          </div>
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

        {loaded && !error && filteredServices.length === 0 && (
          <EmptyState
            title={
              isHindi ? "कोई मिलती-जुलती सेवा नहीं मिली" : "No matching services found"
            }
            description={
              isHindi
                ? "दूसरा शब्द आज़माएँ या फ़िल्टर रीसेट करें।"
                : "Try a different keyword or reset the selected filters."
            }
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={clearFilters}
              >
                {isHindi ? "फ़िल्टर साफ़ करें" : "Clear Filters"}
              </button>
            }
          />
        )}

        {loaded && !error && filteredServices.length > 0 && (
          <div className="services-grid">
            {filteredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ServicesPage;
