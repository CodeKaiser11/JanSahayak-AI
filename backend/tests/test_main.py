import sys
from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402

client = TestClient(main.app, raise_server_exceptions=False)

EXPECTED_SERVICE_IDS = [
    "sc_st_certificate",
    "obc_certificate",
    "income_certificate",
    "domicile_certificate",
]


def test_home():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["project"] == "JanSahayak AI"
    assert data["status"] == "running"


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_list_services():
    response = client.get("/services")
    assert response.status_code == 200
    data = response.json()
    assert data["total_services"] == 4
    ids = [item["id"] for item in data["services"]]
    for service_id in EXPECTED_SERVICE_IDS:
        assert service_id in ids


@pytest.mark.parametrize("service_id", EXPECTED_SERVICE_IDS)
def test_get_service_by_id(service_id):
    response = client.get(f"/services/{service_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == service_id
    assert data["service_id"] == service_id
    assert data["official_portal"] == "https://mpedistrict.gov.in/"
    assert data["last_verified_at"]
    assert data["verification_status"] == "Needs verification"


@pytest.mark.parametrize("service_id", EXPECTED_SERVICE_IDS)
@pytest.mark.parametrize("language", ["en", "hi"])
def test_get_service_guidance(service_id, language):
    response = client.get(f"/services/{service_id}/guidance?language={language}")
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] == service_id
    assert data["language"] == language
    assert data["official_portal"] == "https://mpedistrict.gov.in/"
    assert data["purpose"]
    assert data["next_step"]
    assert data["eligibility"]
    assert data["required_documents"]
    assert data["application_process"]
    assert data["information_status"]


def test_invalid_service_id_returns_404():
    assert client.get("/services/unknown_service").status_code == 404
    assert client.get("/services/unknown_service/guidance").status_code == 404
    assert client.get("/services/unknown_service/checklist").status_code == 404


def test_invalid_guidance_language_returns_422():
    response = client.get("/services/obc_certificate/guidance?language=fr")
    assert response.status_code == 422


def test_invalid_checklist_language_returns_422():
    response = client.get("/services/obc_certificate/checklist?language=fr")
    assert response.status_code == 422


@pytest.mark.parametrize("service_id", EXPECTED_SERVICE_IDS)
@pytest.mark.parametrize("language", ["en", "hi"])
def test_get_service_checklist(service_id, language):
    response = client.get(f"/services/{service_id}/checklist?language={language}")
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] == service_id
    assert data["language"] == language
    assert data["checklist_version"]
    assert data["verification_status"] == "Needs verification"
    assert data["is_preliminary"] is True
    assert data["official_portal"] == "https://mpedistrict.gov.in/"
    assert data["source_url"] == "https://mpedistrict.gov.in/"
    assert data["last_verified_at"]
    assert data["notice"]
    assert data["total_items"] == len(data["items"])
    assert len(data["items"]) >= 4

    seen_ids = set()
    for item in data["items"]:
        assert item["id"] not in seen_ids
        seen_ids.add(item["id"])
        assert item["title"]
        assert item["description"]
        assert item["category"]
        assert item["requirement_type"] == "preliminary_guidance"
        assert item["is_mandatory"] is False


@pytest.mark.parametrize(
    ("query", "expected_id"),
    [
        ("I need an income certificate", "income_certificate"),
        ("I need a domicile certificate", "domicile_certificate"),
        ("Mujhe niwas praman patra chahiye", "domicile_certificate"),
        ("Mujhe domicile certificate banana hai", "domicile_certificate"),
        ("मुझे आय प्रमाण पत्र चाहिए", "income_certificate"),
        ("आय प्रमाण पत्र कैसे बनवाएं?", "income_certificate"),
        ("I need an OBC certificate", "obc_certificate"),
        ("I need help with OBC certificate documents", "obc_certificate"),
        ("पिछड़ा वर्ग प्रमाण पत्र", "obc_certificate"),
        ("SC/ST caste certificate process", "sc_st_certificate"),
        ("अनुसूचित जाति प्रमाण पत्र", "sc_st_certificate"),
        ("अनुसूचित जनजाति प्रमाण पत्र", "sc_st_certificate"),
        ("domocile certificat!!", "domicile_certificate"),
        ("incom certificate???", "income_certificate"),
    ],
)
def test_recommend_and_chat_matching(query, expected_id):
    for endpoint in ("/recommend-service", "/chat"):
        response = client.post(endpoint, json={"message": query})
        assert response.status_code == 200
        data = response.json()
        assert data["service_id"] == expected_id
        assert data["recommended_service"]
        assert data["answer"]
        assert data["response_mode"] == "rule_based_fallback"


def test_hindi_language_response():
    response = client.post(
        "/chat",
        json={"message": "income certificate", "language": "hi"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] == "income_certificate"
    assert data["language"] == "hi"
    assert "आय प्रमाण पत्र" in data["recommended_service"]


def test_no_false_positive_for_school_or_scheme():
    for query in ("I need help with school admission", "Tell me about government schemes"):
        response = client.post("/chat", json={"message": query})
        assert response.status_code == 200
        data = response.json()
        assert data["service_id"] is None
        assert data["recommended_service"] is None


def test_generic_caste_query_asks_clarification():
    for query in ("जाति प्रमाण पत्र के लिए क्या करना होगा?", "I need a caste certificate"):
        response = client.post("/chat", json={"message": query})
        assert response.status_code == 200
        data = response.json()
        assert data["service_id"] is None
        assert "OBC" in data["answer"] and "SC/ST" in data["answer"]


@pytest.mark.parametrize("query", ["", "   \n\t  "])
def test_empty_and_whitespace_messages(query):
    response = client.post("/chat", json={"message": query})
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] is None
    assert data["recommended_service"] is None
    assert data["answer"]


def test_sensitive_data_warning():
    response = client.post("/chat", json={"message": "My Aadhaar is 1234 5678 9012"})
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] is None
    assert "privacy" in data["answer"].lower() or "aadhaar" in data["answer"].lower()


def test_unsupported_query():
    response = client.post("/chat", json={"message": "What is the weather in Bhopal?"})
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] is None
    assert data["recommended_service"] is None


def test_overly_long_message_rejected():
    response = client.post("/chat", json={"message": "a" * 1001})
    assert response.status_code == 422


def test_malformed_request_rejected():
    response = client.post("/chat", json={"wrong_field": 123})
    assert response.status_code == 422


def test_unexpected_exception_hides_traceback():
    with patch.object(main.chat_orchestrator, "chat", side_effect=RuntimeError("secret db password")):
        response = client.post("/chat", json={"message": "income"})
        assert response.status_code == 500
        body = response.json()
        assert "secret db password" not in str(body)
        assert "Traceback" not in str(body)


def test_cors_header_for_allowed_origin():
    response = client.options(
        "/chat",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
