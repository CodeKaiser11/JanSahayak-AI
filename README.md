# JanSahayak AI

**Smart Citizen Service Assistant for Madhya Pradesh, India**

JanSahayak AI helps Madhya Pradesh citizens understand four core certificate services in **English**, **Hindi**, and **Hinglish**, with structured intent detection, context-aware follow-ups, local source retrieval (RAG), a preliminary document checklist generator, an extensible scheme discovery module, optional browser voice controls, and a replaceable backend LLM provider interface.

> **Important Disclaimer:** JanSahayak AI is an educational/demonstration prototype and is **not** an official government website. By default (`AI_PROVIDER=none`), the chatbot runs in **clearly labeled rule-based + source-retrieval fallback mode**. Always confirm official eligibility, required documents, fees, and timelines on the official MP e-District portal (`https://mpedistrict.gov.in/`) before applying.

---

## Architecture

```text
JanSahayak AI/
├── backend/
│   ├── main.py                  # Thin FastAPI entrypoint, routes, CORS, rate limiter
│   ├── app/
│   │   ├── config.py            # Env-driven settings (AI provider, timeouts, sessions, RAG, CORS)
│   │   ├── schemas.py           # Pydantic request/response contracts
│   │   ├── services_data.py     # 4 certificate services, preliminary checklists, scheme catalog
│   │   ├── intent.py            # Multilingual (en/hi/Hinglish) intent & service detection + privacy guard
│   │   ├── sessions.py          # Thread-safe in-memory session context (TTL, limits, isolation)
│   │   ├── retriever.py         # Local TF-IDF cosine-similarity retriever over curated passages
│   │   ├── llm_provider.py      # Replaceable async OpenAI-compatible LLM adapter
│   │   └── chat_orchestrator.py # Coordinates safety -> intent -> context -> RAG -> LLM/fallback
│   ├── data/
│   │   └── knowledge_sources.json # Curated source passages with URL, date, verification status
│   ├── requirements.txt         # Runtime dependencies (includes httpx)
│   ├── requirements-dev.txt     # Runtime + pytest
│   ├── .env.example             # Sample backend configuration (no secrets)
│   └── tests/
│       ├── test_main.py         # API contract & checklist tests
│       └── test_ai_upgrade.py   # Intent, context, RAG, LLM error/fallback, schemes, rate-limit tests
└── frontend/
    └── src/
        ├── config.js            # Reads VITE_API_BASE_URL
        ├── App.jsx              # Layout, service cards, modal, language toggle
        ├── App.css              # Responsive green-and-white styles
        ├── App.test.jsx         # Vitest + React Testing Library tests
        └── components/
            ├── DocumentChecklist.jsx # Preliminary checklist, progress, reset, localStorage IDs only
            ├── ChatSection.jsx       # Follow-up chat, sources, Copy, New Chat/Clear, Retry, Voice
            └── SchemeDiscovery.jsx   # Extensible scheme lookup (honest limited-data state)
```

---

## Key Features

- **Configurable AI Provider (`backend/app/llm_provider.py`):** Async OpenAI-compatible Chat Completions adapter via `httpx.AsyncClient` (supports OpenAI-compatible endpoints or free local **Ollama**). Strict timeouts, auth/rate-limit/timeout/malformed-response handling, and automatic fallback.
- **Multilingual Intent Detection (`backend/app/intent.py`):** Handles English, Hindi, and Hinglish across `service_info`, `document_requirements`, `application_process`, `eligibility`, `scheme_info`, `application_status`, `official_portal`, `ambiguous`, `unsupported`, `privacy_warning`, and `empty_input`.
- **Context-Aware Follow-Ups (`backend/app/sessions.py`):** Per-session context with TTL expiration, max history turns, session isolation, and explicit reset (`DELETE /chat/session/{session_id}`). Sensitive inputs are never stored.
- **Local Source Retrieval / RAG (`backend/app/retriever.py`):** TF-IDF cosine-similarity index over `backend/data/knowledge_sources.json` (no external vector DB required yet). Passes retrieved passages into the LLM prompt and returns source links with retrieval date and verification status.
- **Smart Document Checklist Generator:** Preliminary preparation checklists for all 4 certificates with accessible checkboxes, progress bar, reset, safe versioned `localStorage` persistence (checkbox IDs only), and official portal links.
- **Government Scheme Discovery:** Extensible `/schemes` endpoint and UI showing an honest `needs_verified_data` limited-information notice rather than fabricating deadlines or eligibility rules.
- **Voice Interaction (Browser Web Speech API):** Explicit microphone input (populates input box for review/editing before sending) and Listen/Stop playback for assistant replies when supported by the browser.
- **Improved Chat UI:** New Chat, Clear, Copy Answer, Retry on error, fallback mode notice, source references, recommended service shortcuts (`View Details →` & `Checklist →`), and dynamic follow-up chips.

---

## Prerequisites

- **Python 3.11+** (tested with Python 3.13.7 in `backend/venv`)
- **Node.js 20+** and `npm`

---

## Running the Project (Windows PowerShell)

**Terminal 1 — Backend:**
```powershell
cd "C:\Users\Anjali Ghoshi\OneDrive\Desktop\JanSahayak AI\backend"
.\venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- Health check: http://127.0.0.1:8000/health
- Swagger docs: http://127.0.0.1:8000/docs

**Terminal 2 — Frontend:**
```powershell
cd "C:\Users\Anjali Ghoshi\OneDrive\Desktop\JanSahayak AI\frontend"
npm run dev
```
- App URL: http://localhost:5173/

---

## Environment Configuration

### Backend (`backend/.env` — copy from `backend/.env.example`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend CORS origins |
| `LOG_LEVEL` | `INFO` | Logging level |
| `AI_PROVIDER` | `none` | `none` \| `openai_compatible` \| `ollama` |
| `AI_API_KEY` | *(empty)* | Server-side API key (never put in frontend `.env`) |
| `AI_BASE_URL` | *(empty; `http://127.0.0.1:11434/v1` for Ollama)* | Base URL of OpenAI-compatible API |
| `AI_MODEL` | *(empty)* | Model identifier |
| `AI_TIMEOUT_SECONDS` | `15` | Request timeout for LLM calls |
| `SESSION_TTL_SECONDS` | `1800` | Session expiration (30 min) |
| `MAX_SESSIONS` | `500` | Max concurrent in-memory sessions |
| `MAX_HISTORY_TURNS` | `6` | Max stored turn pairs per session |
| `CHAT_RATE_LIMIT_PER_MINUTE` | `60` | Per-IP rate limit on `POST /chat` |
| `RAG_TOP_K` | `3` | Max retrieved passages per query |
| `RAG_MIN_SCORE` | `0.08` | Minimum similarity threshold |

### Frontend (`frontend/.env` — copy from `frontend/.env.example`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000` | Backend base URL (**never** put secrets here) |

### Enabling a Local Free LLM (Ollama Example)

```env
AI_PROVIDER=ollama
AI_BASE_URL=http://127.0.0.1:11434/v1
AI_MODEL=llama3.2
```

*(Any paid cloud provider requires your own API key and billing approval; the app stays fully usable with `AI_PROVIDER=none`.)*

---

## API Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Project name, version (`0.6.0`), status |
| `GET` | `/health` | Health + `ai_configured`, `ai_provider`, `rag_documents` |
| `GET` | `/services` | All 4 supported services (bilingual metadata) |
| `GET` | `/services/{service_id}` | Single service details (`404` if unknown) |
| `GET` | `/services/{service_id}/guidance?language=en\|hi` | Structured guidance incl. `fees_and_timeline` |
| `GET` | `/services/{service_id}/checklist?language=en\|hi` | Preliminary document checklist |
| `GET` | `/knowledge/sources?language=en\|hi` | Curated RAG source metadata |
| `GET` | `/schemes?purpose=&language=en\|hi` | Extensible scheme discovery (`needs_verified_data`) |
| `POST` | `/recommend-service` | Service recommendation + intent + sources |
| `POST` | `/chat` | Full orchestrated chat with optional `session_id` |
| `DELETE` | `/chat/session/{session_id}` | Clear server-side session context |

---

## Testing Commands

```powershell
# Backend syntax & tests
cd "C:\Users\Anjali Ghoshi\OneDrive\Desktop\JanSahayak AI"
.\backend\venv\Scripts\python.exe -m pytest .\backend\tests -v

# Frontend lint, tests, and production build
cd "C:\Users\Anjali Ghoshi\OneDrive\Desktop\JanSahayak AI\frontend"
npm run lint
npm run test
npm run build
```

---

## Security & Privacy Notes

- Never commit `.env` files, API keys, or tokens.
- Frontend `VITE_` variables are public in the browser bundle — server secrets stay strictly in `backend/.env`.
- `POST /chat` validates payload length (`max_length=1000`), enforces per-IP rate limiting, warns users not to share Aadhaar/OTPs/passwords, and does **not** persist sensitive inputs into session history.
- External links are restricted to `http:`/`https:` and use `rel="noopener noreferrer"`.
- In-memory sessions are isolated by `session_id` and expire automatically.

---

## Known Limitations

- Default mode uses rule-based + local TF-IDF retrieval fallback (`AI_PROVIDER=none`) until you configure an LLM provider.
- Official MP e-District service-specific mandatory document lists, fees, eligibility rules, and government scheme datasets remain `Needs verification` (automated HTTP checks timed out on `2026-12-28`).
- Retrieval uses a lightweight local TF-IDF cosine-similarity index (not neural embeddings or FAISS/Chroma).
- Voice input/output relies on browser Web Speech API support (varies by browser and OS voice packs).
- Session context and rate limits are in-memory (single-worker deployment); use Redis/DB for multi-instance production hosting.
