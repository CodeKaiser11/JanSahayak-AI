import logging
from dataclasses import dataclass
from typing import Optional

import httpx

from .config import Settings
from .schemas import LanguageCode, SourceReference
from .sessions import ConversationTurn

logger = logging.getLogger("jansahayak.llm")


@dataclass(frozen=True)
class LLMResult:
    ok: bool
    status: str  # "ok" | "not_configured" | "timeout" | "auth_error" | "rate_limit" | "provider_error" | "invalid_response"
    content: Optional[str] = None
    error_detail: Optional[str] = None


def build_system_prompt(language: LanguageCode, sources: list[SourceReference]) -> str:
    language_instruction = (
        "Respond concisely in clear Hindi (Devanagari script), keeping official portal names like MP e-District accurate."
        if language == "hi"
        else "Respond concisely in clear, beginner-friendly English."
    )
    if sources:
        evidence_lines = [
            f"- [{src.title}] ({src.url}, checked {src.retrieved_at}, status: {src.verification_status}): {src.excerpt}"
            for src in sources
        ]
        evidence_block = "\n".join(evidence_lines)
    else:
        evidence_block = "No verified supporting passages matched this query."

    return (
        "You are JanSahayak AI, a citizen service guidance assistant for Madhya Pradesh, India.\n"
        f"{language_instruction}\n"
        "STRICT RULES:\n"
        "1. Rely only on the retrieved reference passages below. Never invent fees, deadlines, eligibility criteria, mandatory document lists, or deep URLs.\n"
        "2. Clearly state that guidance is general and citizens must verify current official requirements on https://mpedistrict.gov.in/ before applying.\n"
        "3. Never claim to check live application status, submit forms, or confirm eligibility.\n"
        "4. Never ask users for Aadhaar numbers, OTPs, passwords, or private identifiers.\n"
        f"\nRETRIEVED REFERENCE PASSAGES:\n{evidence_block}"
    )


class LLMProvider:
    """Replaceable async adapter for any OpenAI-compatible Chat Completions endpoint."""

    def __init__(self, settings: Settings):
        self._settings = settings

    @property
    def is_configured(self) -> bool:
        return self._settings.ai_configured

    async def generate(
        self,
        user_message: str,
        language: LanguageCode,
        sources: list[SourceReference],
        history: list[ConversationTurn],
    ) -> LLMResult:
        if not self.is_configured:
            return LLMResult(ok=False, status="not_configured")

        url = f"{self._settings.ai_base_url}/chat/completions"
        headers = {"Content-Type": "application/json"}
        if self._settings.ai_api_key:
            headers["Authorization"] = f"Bearer {self._settings.ai_api_key}"

        messages: list[dict[str, str]] = [
            {"role": "system", "content": build_system_prompt(language, sources)}
        ]
        for turn in history[-6:]:
            if turn.role in ("user", "assistant"):
                messages.append({"role": turn.role, "content": turn.content})
        messages.append({"role": "user", "content": user_message})

        payload = {
            "model": self._settings.ai_model,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": 350,
        }

        try:
            async with httpx.AsyncClient(timeout=self._settings.ai_timeout_seconds) as client:
                response = await client.post(url, headers=headers, json=payload)
        except httpx.TimeoutException:
            logger.warning("LLM provider request timed out after %.1fs", self._settings.ai_timeout_seconds)
            return LLMResult(ok=False, status="timeout", error_detail="AI provider timed out.")
        except httpx.RequestError:
            logger.warning("LLM provider network error")
            return LLMResult(ok=False, status="provider_error", error_detail="AI provider is unreachable.")

        if response.status_code in (401, 403):
            logger.warning("LLM provider authentication failed (%s)", response.status_code)
            return LLMResult(ok=False, status="auth_error", error_detail="AI provider authentication failed.")
        if response.status_code == 404:
            logger.warning("LLM model or endpoint not found (404)")
            return LLMResult(
                ok=False,
                status="model_not_found",
                error_detail="Configured AI model or endpoint was not found.",
            )
        if response.status_code == 429:
            logger.warning("LLM provider rate limit hit (429)")
            return LLMResult(ok=False, status="rate_limit", error_detail="AI provider rate limit exceeded.")
        if response.status_code >= 400:
            logger.warning("LLM provider HTTP error (%s)", response.status_code)
            return LLMResult(ok=False, status="provider_error", error_detail="AI provider returned an error.")

        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            if not isinstance(content, str) or not content.strip():
                raise ValueError("Empty content")
            return LLMResult(ok=True, status="ok", content=content.strip())
        except (ValueError, KeyError, IndexError, TypeError):
            logger.warning("LLM provider returned malformed response")
            return LLMResult(ok=False, status="invalid_response", error_detail="Malformed AI response.")
