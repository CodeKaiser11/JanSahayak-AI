import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { usePrefersReducedMotion } from "../utils/webgl";

function ServiceCard({ service }) {
  const { isHindi } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const title = isHindi ? service.hindiName : service.name;
  const description = isHindi ? service.hindiDescription : service.description;

  function handlePointerMove(event) {
    if (reducedMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 8,
      rotateY: (x - 0.5) * 10,
    });
  }

  function handlePointerLeave() {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  const cardStyle =
    !reducedMotion && (tilt.rotateX !== 0 || tilt.rotateY !== 0)
      ? {
          transform: `perspective(900px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translateY(-4px)`,
        }
      : undefined;

  return (
    <article
      className="service-card glass-card"
      style={cardStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="service-card-glow" aria-hidden="true" />
      <div className="service-card-top">
        <span className="service-icon" aria-hidden="true">
          {service.icon}
        </span>
        <span className="service-badge">{service.category}</span>
      </div>
      <h3 className="service-title">{title}</h3>
      <p className="service-desc">{description}</p>
      <div className="service-card-actions">
        <Link
          className="btn btn-cyan btn-sm"
          to={`/services/${service.id}`}
          aria-label={`${isHindi ? "विवरण देखें" : "View Details"} — ${title}`}
        >
          {isHindi ? "विवरण देखें →" : "View Details →"}
        </Link>
        <Link
          className="btn btn-glass btn-sm"
          to={`/checklist/${service.id}`}
          aria-label={`${isHindi ? "चेकलिस्ट" : "Checklist"} — ${title}`}
        >
          {isHindi ? "चेकलिस्ट" : "Checklist"}
        </Link>
      </div>
    </article>
  );
}

export default ServiceCard;
