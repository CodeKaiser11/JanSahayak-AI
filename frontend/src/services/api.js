import { API_BASE_URL } from "../config";

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export function getHealth(signal) {
  return requestJson("/health", { signal });
}

export function getServices(signal) {
  return requestJson("/services", { signal });
}

export function getServiceById(serviceId, signal) {
  return requestJson(`/services/${encodeURIComponent(serviceId)}`, { signal });
}

export function getServiceGuidance(serviceId, language = "en", signal) {
  return requestJson(
    `/services/${encodeURIComponent(serviceId)}/guidance?language=${encodeURIComponent(language)}`,
    { signal }
  );
}

export function getServiceChecklist(serviceId, language = "en", signal) {
  return requestJson(
    `/services/${encodeURIComponent(serviceId)}/checklist?language=${encodeURIComponent(language)}`,
    { signal }
  );
}

export function getSchemes(purpose = "", language = "en", signal) {
  const params = new URLSearchParams({ language });
  if (purpose) params.set("purpose", purpose);
  return requestJson(`/schemes?${params.toString()}`, { signal });
}

export function getKnowledgeSources(language = "en", signal) {
  return requestJson(
    `/knowledge/sources?language=${encodeURIComponent(language)}`,
    { signal }
  );
}

export function recommendService(message, language = "en", signal) {
  return requestJson("/recommend-service", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, language }),
    signal,
  });
}

export function sendChatMessage(message, language = "en", sessionId, signal) {
  return requestJson("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      language,
      session_id: sessionId || undefined,
    }),
    signal,
  });
}

export function resetChatSession(sessionId) {
  return fetch(`${API_BASE_URL}/chat/session/${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
  }).catch(() => {});
}
