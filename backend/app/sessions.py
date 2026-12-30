import re
import threading
import time
import uuid
from dataclasses import dataclass, field
from typing import Optional

_VALID_SESSION_ID_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")


@dataclass
class ConversationTurn:
    role: str
    content: str


@dataclass
class SessionState:
    session_id: str
    last_service_id: Optional[str] = None
    last_intent: Optional[str] = None
    history: list[ConversationTurn] = field(default_factory=list)
    updated_at: float = field(default_factory=time.time)


class SessionStore:
    """Thread-safe in-memory conversation context with TTL and isolation."""

    def __init__(self, ttl_seconds: int = 1800, max_sessions: int = 500, max_turns: int = 6):
        self._ttl_seconds = ttl_seconds
        self._max_sessions = max_sessions
        self._max_turns = max_turns
        self._sessions: dict[str, SessionState] = {}
        self._lock = threading.Lock()

    def normalize_session_id(self, candidate: Optional[str]) -> str:
        if candidate and _VALID_SESSION_ID_RE.match(candidate.strip()):
            return candidate.strip()
        return uuid.uuid4().hex

    def _prune_locked(self, now: float) -> None:
        expired = [
            sid
            for sid, state in self._sessions.items()
            if (now - state.updated_at) > self._ttl_seconds
        ]
        for sid in expired:
            del self._sessions[sid]

        if len(self._sessions) > self._max_sessions:
            oldest = sorted(self._sessions.items(), key=lambda item: item[1].updated_at)
            overflow = len(self._sessions) - self._max_sessions
            for sid, _ in oldest[:overflow]:
                del self._sessions[sid]

    def get(self, session_id: str) -> Optional[SessionState]:
        now = time.time()
        with self._lock:
            self._prune_locked(now)
            state = self._sessions.get(session_id)
            if state is None:
                return None
            return SessionState(
                session_id=state.session_id,
                last_service_id=state.last_service_id,
                last_intent=state.last_intent,
                history=list(state.history),
                updated_at=state.updated_at,
            )

    def update(
        self,
        session_id: str,
        user_message: str,
        assistant_message: str,
        service_id: Optional[str],
        intent: str,
    ) -> None:
        now = time.time()
        with self._lock:
            self._prune_locked(now)
            state = self._sessions.get(session_id)
            if state is None:
                state = SessionState(session_id=session_id)
                self._sessions[session_id] = state

            if service_id is not None:
                state.last_service_id = service_id
            state.last_intent = intent
            state.history.append(ConversationTurn(role="user", content=user_message[:400]))
            state.history.append(ConversationTurn(role="assistant", content=assistant_message[:500]))
            max_messages = self._max_turns * 2
            if len(state.history) > max_messages:
                state.history = state.history[-max_messages:]
            state.updated_at = now

    def clear(self, session_id: str) -> bool:
        with self._lock:
            return self._sessions.pop(session_id, None) is not None
