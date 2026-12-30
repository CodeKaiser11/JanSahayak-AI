import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()

OFFICIAL_PORTAL_URL = "https://mpedistrict.gov.in/"
MPONLINE_PORTAL_URL = "https://mponline.gov.in/"
LAST_VERIFIED_DATE = "2026-12-28"
APP_VERSION = "0.6.0"
CHECKLIST_VERSION = "1"


def _parse_int(name: str, default: int, minimum: int = 1) -> int:
    raw = os.getenv(name, str(default)).strip()
    try:
        value = int(raw)
        return max(value, minimum)
    except ValueError:
        return default


def _parse_float(name: str, default: float, minimum: float = 0.01) -> float:
    raw = os.getenv(name, str(default)).strip()
    try:
        value = float(raw)
        return max(value, minimum)
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    allowed_origins: tuple[str, ...]
    log_level: str
    ai_provider: str
    ai_api_key: str
    ai_base_url: str
    ai_model: str
    ai_timeout_seconds: float
    session_ttl_seconds: int
    max_sessions: int
    max_history_turns: int
    chat_rate_limit_per_minute: int
    rag_top_k: int
    rag_min_score: float

    @property
    def ai_configured(self) -> bool:
        provider = self.ai_provider.lower()
        if provider == "none" or not provider:
            return False
        if provider == "ollama":
            return bool(self.ai_base_url and self.ai_model)
        return bool(self.ai_api_key and self.ai_base_url and self.ai_model)


def load_settings() -> Settings:
    default_origins = "http://localhost:5173,http://127.0.0.1:5173"
    origins = tuple(
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", default_origins).split(",")
        if origin.strip()
    )
    provider = os.getenv("AI_PROVIDER", "none").strip().lower()
    default_base_url = (
        "http://127.0.0.1:11434/v1"
        if provider == "ollama"
        else ""
    )
    return Settings(
        allowed_origins=origins,
        log_level=os.getenv("LOG_LEVEL", "INFO").strip().upper(),
        ai_provider=provider,
        ai_api_key=os.getenv("AI_API_KEY", "").strip(),
        ai_base_url=os.getenv("AI_BASE_URL", default_base_url).strip().rstrip("/"),
        ai_model=os.getenv("AI_MODEL", "").strip(),
        ai_timeout_seconds=_parse_float("AI_TIMEOUT_SECONDS", 15.0, minimum=1.0),
        session_ttl_seconds=_parse_int("SESSION_TTL_SECONDS", 1800, minimum=60),
        max_sessions=_parse_int("MAX_SESSIONS", 500, minimum=10),
        max_history_turns=_parse_int("MAX_HISTORY_TURNS", 6, minimum=2),
        chat_rate_limit_per_minute=_parse_int("CHAT_RATE_LIMIT_PER_MINUTE", 60, minimum=1),
        rag_top_k=_parse_int("RAG_TOP_K", 3, minimum=1),
        rag_min_score=_parse_float("RAG_MIN_SCORE", 0.08, minimum=0.01),
    )


settings = load_settings()
