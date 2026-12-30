export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export const OFFICIAL_PORTAL_URL = "https://mpedistrict.gov.in/";

export const SERVICE_ICONS = {
  obc_certificate: "📄",
  sc_st_certificate: "📋",
  income_certificate: "💰",
  domicile_certificate: "🏠",
};

export const FALLBACK_SERVICE_LIST = [
  {
    id: "obc_certificate",
    name: "OBC Caste Certificate",
    hindiName: "OBC जाति प्रमाण पत्र",
    icon: "📄",
    category: "Caste Certificates",
    description: "Get guidance about the OBC caste certificate.",
    hindiDescription: "OBC जाति प्रमाण पत्र की जानकारी प्राप्त करें।",
  },
  {
    id: "sc_st_certificate",
    name: "SC/ST Caste Certificate",
    hindiName: "SC/ST जाति प्रमाण पत्र",
    icon: "📋",
    category: "Caste Certificates",
    description: "Understand the SC/ST certificate application process.",
    hindiDescription: "SC/ST जाति प्रमाण पत्र की प्रक्रिया जानें।",
  },
  {
    id: "income_certificate",
    name: "Income Certificate",
    hindiName: "आय प्रमाण पत्र",
    icon: "💰",
    category: "Certificates",
    description: "Learn about the income certificate application.",
    hindiDescription: "आय प्रमाण पत्र के लिए जानकारी प्राप्त करें।",
  },
  {
    id: "domicile_certificate",
    name: "Domicile Certificate",
    hindiName: "निवास प्रमाण पत्र",
    icon: "🏠",
    category: "Certificates",
    description: "Learn about the domicile certificate process.",
    hindiDescription: "निवास प्रमाण पत्र की प्रक्रिया जानें।",
  },
];

export function isSafeHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeService(service) {
  const id = service.service_id || service.id;
  return {
    ...service,
    id,
    service_id: id,
    name: service.name || id,
    hindiName: service.hindi_name || service.hindiName || service.name || id,
    icon: SERVICE_ICONS[id] || "📌",
    description: service.description || "",
    hindiDescription:
      service.hindi_description || service.hindiDescription || service.description || "",
    category: service.category || "Certificates",
  };
}
