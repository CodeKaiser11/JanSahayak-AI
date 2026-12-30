import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import LanguageToggle from "./LanguageToggle";

const NAV_ITEMS = [
  { to: "/", en: "Home", hi: "होम", end: true },
  { to: "/services", en: "Services", hi: "सेवाएँ" },
  { to: "/chat", en: "AI Chat", hi: "AI चैट" },
  { to: "/schemes", en: "Schemes", hi: "योजनाएँ" },
  { to: "/recommend", en: "Recommend", hi: "सुझाव" },
  { to: "/help", en: "Help", hi: "सहायता" },
  { to: "/about", en: "About", hi: "परिचय" },
];

function Navbar() {
  const { isHindi } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="brand" to="/" onClick={closeMenu}>
          <span className="brand-emblem" aria-hidden="true">
            🏛️
          </span>
          <span className="brand-text">
            <strong>JanSahayak AI</strong>
            <small>
              {isHindi
                ? "मध्य प्रदेश नागरिक सेवा सहायक"
                : "Madhya Pradesh Citizen Assistant"}
            </small>
          </span>
        </Link>

        <nav
          id="primary-navigation"
          className={`nav-links${menuOpen ? " open" : ""}`}
          aria-label={isHindi ? "मुख्य नेविगेशन" : "Primary navigation"}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link${isActive ? " active" : ""}`
              }
              onClick={closeMenu}
            >
              {isHindi ? item.hi : item.en}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <LanguageToggle />
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={isHindi ? "मेनू खोलें या बंद करें" : "Toggle navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
