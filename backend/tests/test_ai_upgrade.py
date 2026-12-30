import sys
import time
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import httpx
import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402
from app.chat_orchestrator import ChatOrchestrator  # noqa: E402
from app.config import Settings  # noqa: E402
from app.intent import analyze_message  # noqa: E402
from app.llm_provider import LLMProvider, LLMResult  # noqa: E402
from app.retriever import LocalKnowledgeRetriever  # noqa: E402
from app.sessions import SessionStore  # noqa: E402

client = TestClient(main.app, raise_server_exceptions=False)


def _configured_settings(**overrides) -> Settings:
    defaults = dict(
        allowed_origins=("http://localhost:5173",),
        log_level="INFO",
        ai_provider="openai_compatible",
        ai_api_key="test-key-not-real",
        ai_base_url="https://example.invalid/v1",
        ai_model="test-model",
        ai_timeout_seconds=5.0,
        session_ttl_seconds=1800,
        max_sessions=50,
        max_history_turns=6,
        chat_rate_limit_per_minute=60,
        rag_top_k=3,
        rag_min_score=0.08,
    )
    defaults.update(overrides)
    return Settings(**defaults)


@pytest.mark.parametrize(
    ("query", "expected_intent", "expected_service"),
    [
        ("What documents are needed for income certificate?", "document_requirements", "income_certificate"),
        ("How to apply for domicile certificate in Madhya Pradesh?", "application_process", "domicile_certificate"),
        ("Am I eligible for OBC certificate?", "eligibility", "obc_certificate"),
        ("Check my SC/ST application status", "application_status", "sc_st_certificate"),
        ("Tell me about government schemes and yojana", "scheme_info", None),
        ("Give me the official MP e-District portal link", "official_portal", None),
        ("What is the weather in Indore?", "unsupported", None),
        ("जाति प्रमाण पत्र कैसे बनवाएं?", "ambiguous", None),
    ],
)
def test_intent_detection(query, expected_intent, expected_service):
    result = analyze_message(query)
    assert result.intent == expected_intent
    assert result.service_id == expected_service


def test_follow_up_uses_session_context_and_isolates_sessions():
    sid_a = "session-alpha-001"
    sid_b = "session-beta-002"
    client.delete(f"/chat/session/{sid_a}")
    client.delete(f"/chat/session/{sid_b}")

    first = client.post(
        "/chat",
        json={"message": "Mujhe domicile certificate banana hai", "session_id": sid_a},
    )
    assert first.status_code == 200
    assert first.json()["service_id"] == "domicile_certificate"

    follow_up = client.post(
        "/chat",
        json={"message": "Kaunse documents lagenge?", "session_id": sid_a},
    )
    assert follow_up.status_code == 200
    data = follow_up.json()
    assert data["service_id"] == "domicile_certificate"
    assert data["intent"] == "document_requirements"
    assert data["used_context"] is True
    assert data["sources"]

    # Separate session must NOT see session A's context
    other = client.post(
        "/chat",
        json={"message": "Kaunse documents lagenge?", "session_id": sid_b},
    )
    assert other.status_code == 200
    other_data = other.json()
    assert other_data["service_id"] is None
    assert other_data["used_context"] is False
    assert other_data["needs_clarification"] is True

    # Reset session A
    reset = client.delete(f"/chat/session/{sid_a}")
    assert reset.status_code == 200
    assert reset.json()["cleared"] is True

    after_reset = client.post(
        "/chat",
        json={"message": "Kaunse documents lagenge?", "session_id": sid_a},
    )
    assert after_reset.json()["service_id"] is None
    assert after_reset.json()["used_context"] is False


def test_session_store_expires_old_sessions():
    store = SessionStore(ttl_seconds=1, max_sessions=10, max_turns=4)
    store.update("session-ttl-01", "hi", "hello", "income_certificate", "service_info")
    assert store.get("session-ttl-01") is not None
    with patch("app.sessions.time.time", return_value=time.time() + 5):
        assert store.get("session-ttl-01") is None


def test_rag_sources_endpoint_and_empty_retrieval():
    response = client.get("/knowledge/sources?language=en")
    assert response.status_code == 200
    data = response.json()
    assert data["index_type"] == "tfidf_cosine_local"
    assert data["total_documents"] >= 4

    retriever = LocalKnowledgeRetriever()
    assert retriever.retrieve("income certificate documents")
    assert retriever.retrieve("zzzzqxwv nonmatching query") == []


def test_schemes_endpoint_honest_limited_state():
    response = client.get("/schemes?purpose=education&language=en")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "needs_verified_data"
    assert data["schemes"] == []
    assert data["official_portal"] == "https://mpedistrict.gov.in/"

    hi_response = client.get("/schemes?language=hi")
    assert hi_response.status_code == 200
    assert hi_response.json()["language"] == "hi"
    assert "सत्यापित" in hi_response.json()["notice"]


def test_guidance_includes_fees_and_timeline_field():
    response = client.get("/services/income_certificate/guidance?language=en")
    assert response.status_code == 200
    data = response.json()
    assert "fees_and_timeline" in data
    assert "verified" in data["fees_and_timeline"].lower()


@pytest.mark.anyio
async def test_llm_provider_not_configured():
    provider = LLMProvider(_configured_settings(ai_provider="none", ai_api_key=""))
    result = await provider.generate("income", "en", [], [])
    assert result.ok is False
    assert result.status == "not_configured"


@pytest.mark.anyio
@pytest.mark.parametrize(
    ("side_effect", "mock_status", "mock_json", "expected_status"),
    [
        (httpx.TimeoutException("timeout"), None, None, "timeout"),
        (httpx.ConnectError("refused"), None, None, "provider_error"),
        (None, 401, {"error": "bad key"}, "auth_error"),
        (None, 404, {"error": "model not found"}, "model_not_found"),
        (None, 429, {"error": "rate limit"}, "rate_limit"),
        (None, 500, {"error": "boom"}, "provider_error"),
        (None, 200, {"unexpected": "shape"}, "invalid_response"),
        (None, 200, {"choices": [{"message": {"content": "Grounded reply."}}]}, "ok"),
    ],
)
async def test_llm_provider_error_and_success_handling(
    side_effect, mock_status, mock_json, expected_status
):
    provider = LLMProvider(_configured_settings())
    mock_client = AsyncMock()
    if side_effect is not None:
        mock_client.post.side_effect = side_effect
    else:
        fake_response = MagicMock()
        fake_response.status_code = mock_status
        fake_response.json.return_value = mock_json
        mock_client.post.return_value = fake_response

    context_mgr = AsyncMock()
    context_mgr.__aenter__.return_value = mock_client
    context_mgr.__aexit__.return_value = None

    with patch("app.llm_provider.httpx.AsyncClient", return_value=context_mgr):
        result = await provider.generate("income certificate", "en", [], [])

    assert result.status == expected_status
    if expected_status == "ok":
        assert result.ok is True
        assert result.content == "Grounded reply."
    else:
        assert result.ok is False


@pytest.mark.anyio
async def test_orchestrator_uses_llm_with_rag_and_falls_back_on_error():
    settings = _configured_settings()
    sessions = SessionStore()
    retriever = LocalKnowledgeRetriever()

    ok_llm = MagicMock()
    ok_llm.is_configured = True
    ok_llm.generate = AsyncMock(
        return_value=LLMResult(ok=True, status="ok", content="AI grounded answer.")
    )
    orch = ChatOrchestrator(settings, sessions, retriever, ok_llm)
    resp = await orch.chat("income certificate documents", "en", "session-rag-ok")
    assert resp.response_mode == "llm_rag"
    assert resp.answer == "AI grounded answer."
    assert resp.sources

    fail_llm = MagicMock()
    fail_llm.is_configured = True
    fail_llm.generate = AsyncMock(
        return_value=LLMResult(ok=False, status="timeout", error_detail="timed out")
    )
    orch_fallback = ChatOrchestrator(settings, sessions, retriever, fail_llm)
    fb_resp = await orch_fallback.chat("domicile certificate", "en", "session-rag-fb")
    assert fb_resp.response_mode == "rule_based_fallback"
    assert fb_resp.ai_status == "timeout"
    assert fb_resp.ai_notice
    assert fb_resp.sources


def test_retriever_excludes_unrelated_certificate_sources():
    retriever = LocalKnowledgeRetriever()
    all_services = [
        "domicile_certificate",
        "income_certificate",
        "obc_certificate",
        "sc_st_certificate",
    ]
    for target_service in all_services:
        results = retriever.retrieve(
            query="Kaunse documents lagenge?",
            language="en",
            service_id=target_service,
            top_k=3,
            min_score=0.08,
        )
        assert results
        for src in results:
            assert src.service_id in (None, target_service), (
                f"Unexpected source {src.service_id} returned for {target_service}"
            )


def test_domicile_follow_up_never_returns_sc_st_source():
    sid = "session-domicile-regression"
    client.delete(f"/chat/session/{sid}")

    first = client.post(
        "/chat",
        json={"message": "Mujhe domicile certificate banana hai.", "session_id": sid},
    )
    assert first.status_code == 200
    assert first.json()["service_id"] == "domicile_certificate"

    second = client.post(
        "/chat",
        json={"message": "Kaunse documents lagenge?", "session_id": sid},
    )
    assert second.status_code == 200
    data = second.json()
    assert data["service_id"] == "domicile_certificate"
    assert data["used_context"] is True
    source_services = [src["service_id"] for src in data["sources"]]
    assert "sc_st_certificate" not in source_services
    assert "obc_certificate" not in source_services
    assert "income_certificate" not in source_services
    assert "domicile_certificate" in source_services


@pytest.mark.anyio
async def test_ollama_provider_receives_retrieved_sources_in_prompt():
    settings = _configured_settings(
        ai_provider="ollama",
        ai_api_key="",
        ai_base_url="http://127.0.0.1:11434/v1",
        ai_model="qwen2.5:3b",
    )
    assert settings.ai_configured is True

    captured_payload = {}

    async def fake_post(url, headers=None, json=None):
        captured_payload["url"] = url
        captured_payload["headers"] = headers
        captured_payload["json"] = json
        resp = MagicMock()
        resp.status_code = 200
        resp.json.return_value = {
            "choices": [{"message": {"content": "Check MP e-District portal."}}]
        }
        return resp

    mock_client = AsyncMock()
    mock_client.post.side_effect = fake_post
    ctx = AsyncMock()
    ctx.__aenter__.return_value = mock_client
    ctx.__aexit__.return_value = None

    retriever = LocalKnowledgeRetriever()
    sources = retriever.retrieve("domicile documents", "en", "domicile_certificate")
    provider = LLMProvider(settings)

    with patch("app.llm_provider.httpx.AsyncClient", return_value=ctx):
        result = await provider.generate("Kaunse documents lagenge?", "en", sources, [])

    assert result.ok is True
    assert captured_payload["url"] == "http://127.0.0.1:11434/v1/chat/completions"
    assert "Authorization" not in captured_payload["headers"]
    assert captured_payload["json"]["model"] == "qwen2.5:3b"
    system_prompt = captured_payload["json"]["messages"][0]["content"]
    assert "Domicile Certificate" in system_prompt
    assert "https://mpedistrict.gov.in/" in system_prompt


def test_chat_rate_limiting():
    with main._rate_lock:
        main._rate_buckets.clear()
    with patch.object(main, "settings", _configured_settings(chat_rate_limit_per_minute=2)):
        assert client.post("/chat", json={"message": "income"}).status_code == 200
        assert client.post("/chat", json={"message": "domicile"}).status_code == 200
        third = client.post("/chat", json={"message": "obc"})
        assert third.status_code == 429
    with main._rate_lock:
        main._rate_buckets.clear()
