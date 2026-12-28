# JanSahayak AI

**AI-Powered Citizen Service Assistant Prototype for Madhya Pradesh, India**

JanSahayak AI helps citizens in Madhya Pradesh understand supported government certificate services, check general guidance in **English** or **Hindi**, and navigate to the official Madhya Pradesh e-District portal to verify current requirements before applying.

> **Important Disclaimer:** JanSahayak AI is an educational/demonstration prototype and is **not** an official government website. It currently uses **rule-based keyword and pattern matching** (not a live generative LLM). Always confirm official eligibility, required documents, fees, and timelines on the official MP e-District portal before submitting an application.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Project Objectives](#project-objectives)
3. [Main Features](#main-features)
4. [Technology Stack](#technology-stack)
5. [Folder Structure](#folder-structure)
6. [Prerequisites](#prerequisites)
7. [Backend Setup](#backend-setup)
8. [Frontend Setup](#frontend-setup)
9. [Environment Configuration](#environment-configuration)
10. [API Endpoints](#api-endpoints)
11. [Testing Instructions](#testing-instructions)
12. [Official Government Sources](#official-government-sources)
13. [Security & Privacy](#security--privacy)
14. [Known Limitations](#known-limitations)
15. [Troubleshooting](#troubleshooting)
16. [Deployment Guide](#deployment-guide)
17. [Future Improvements](#future-improvements)

---

## Problem Statement

Citizens often struggle to find clear, bilingual (Hindi and English) starting points for common state certificate services and end up relying on scattered unofficial blogs or intermediaries.

## Project Objectives

- Provide a simple, mobile-friendly bilingual interface for four common Madhya Pradesh certificate services.
- Route citizen queries safely using rule-based matching in English, Hindi, and Hinglish.
- Link citizens to official government portals rather than fabricating fees, timelines, or document rules.
- Keep user privacy protected by warning users not to share Aadhaar numbers, OTPs, or passwords.

## Main Features

- **Four supported citizen services:**
  - `sc_st_certificate` — SC/ST Caste Certificate / SC/ST जाति प्रमाण पत्र
  - `obc_certificate` — OBC Caste Certificate / OBC जाति प्रमाण पत्र
  - `income_certificate` — Income Certificate / आय प्रमाण पत्र
  - `domicile_certificate` — Domicile Certificate / निवास प्रमाण पत्र
- **Service guidance modal:** displays purpose, eligibility guidance, required documents guidance, application process guidance, next step, official portal link, verification status (`Needs verification`), and last-checked date.
- **Accessible modal behavior:** closes with `Escape`, restores focus to the triggering card button, prevents stale responses with `AbortController`, and allows retry on network errors.
- **Bilingual UI & API (`en` / `hi`):** language toggle updates navigation, hero, cards, chat, modal labels, errors, disclaimers, `document.documentElement.lang`, and backend responses.
- **Rule-based citizen chatbot:** handles English, Hindi, Hinglish, common misspellings (`domocile`, `incom`), empty/whitespace input, generic caste queries (asks OBC vs SC/ST clarification), unsupported queries, and sensitive-data warnings.
- **Quick prompt buttons & direct modal shortcut** from recommended chat results.

## Technology Stack

- **Backend:** Python 3.13, FastAPI, Pydantic v2, Uvicorn, python-dotenv
- **Frontend:** React 19, Vite 8, JavaScript, CSS
- **Testing:** pytest + FastAPI TestClient (httpx), Vitest + React Testing Library + jsdom, ESLint

## Folder Structure

```text
JanSahayak AI/
├── backend/
│   ├── main.py                  # FastAPI app, routes, validation, rule-based matcher
│   ├── requirements.txt         # Runtime Python dependencies
│   ├── requirements-dev.txt     # Runtime + test dependencies
│   ├── .env.example             # Sample backend environment variables
│   ├── tests/
│   │   └── test_main.py         # Automated backend tests (pytest)
│   └── venv/                    # Local Python virtual environment (not committed)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js           # Vite + Vitest configuration
│   ├── eslint.config.js
│   ├── .env.example             # Sample frontend environment variables
│   └── src/
│       ├── config.js            # Reads VITE_API_BASE_URL
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       ├── App.css
│       ├── setupTests.js
│       └── App.test.jsx         # Automated frontend tests (Vitest + RTL)
├── .gitignore
└── README.md
```

## Prerequisites

- **Python 3.11+** (tested with Python 3.13.7 in `backend/venv`)
- **Node.js 20+** and `npm`

## Backend Setup

Open **Terminal 1** in the project root (`JanSahayak AI/`):

```powershell
cd backend
.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

- Health check: `http://127.0.0.1:8000/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

> If creating a fresh virtual environment from scratch:
> `python -m venv venv` then `.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt`.

## Frontend Setup

Open **Terminal 2** in the project root (`JanSahayak AI/`):

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173/`).

## Environment Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` if you need custom settings:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated CORS origins |
| `LOG_LEVEL` | `INFO` | Logging level |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env` if your backend runs on a different URL:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000` | Base URL for FastAPI backend |

> **Security note:** Every `VITE_` variable is bundled into browser JavaScript. Never place secret API keys or passwords in `frontend/.env`.

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Project name, version, and running status |
| `GET` | `/health` | Health check (`{"status": "healthy", "version": "0.4.0"}`) |
| `GET` | `/services` | List all 4 supported services with bilingual metadata |
| `GET` | `/services/{service_id}` | Fetch one service by ID (`404` if missing) |
| `GET` | `/services/{service_id}/guidance?language=en\|hi` | Fetch bilingual guidance and verification metadata (`404` if missing, `422` for invalid language) |
| `POST` | `/recommend-service` | Recommend a service from `{ "message": "...", "language": "en"\|"hi" }` |
| `POST` | `/chat` | Chatbot endpoint returning `{ answer, recommended_service, service_id, official_portal, language, response_mode }` |

Example PowerShell call:

```powershell
$body = @{ message = "मुझे आय प्रमाण पत्र चाहिए"; language = "hi" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://127.0.0.1:8000/chat" -Method Post -ContentType "application/json; charset=utf-8" -Body $body
```

## Testing Instructions

From the project root:

```powershell
# Backend syntax & automated tests
.\backend\venv\Scripts\python.exe -m py_compile .\backend\main.py .\backend\tests\test_main.py
.\backend\venv\Scripts\python.exe -m pytest .\backend\tests -v

# Frontend lint, unit tests, and production build
npm --prefix .\frontend run lint
npm --prefix .\frontend run test
npm --prefix .\frontend run build
```

## Official Government Sources

- **MP e-District (Lok Seva Guarantee Portal):** https://mpedistrict.gov.in/
- **MPOnline Portal:** https://mponline.gov.in/

> **Verification status:** Portal URLs were identified from official `.gov.in` / `.nic.in` references on `2026-12-28`, but direct automated HTTP probes from this environment timed out. Exact current fees, document checklists, eligibility clauses, and processing timelines are therefore intentionally marked **`Needs verification`** rather than hardcoded from third-party blogs.

## Security & Privacy

- No hardcoded API keys or `.env` files are stored in the project.
- `ALLOWED_ORIGINS` restricts CORS origins; `allow_credentials` is `False`, methods are restricted to `GET`, `POST`, `OPTIONS`, and headers to `Content-Type`.
- `ServiceRequest.message` is length-limited to `1000` characters.
- Global exception handler logs errors server-side and returns a generic `500` JSON response without stack traces.
- The frontend validates external URLs (`http:` / `https:`) before rendering links and uses `rel="noopener noreferrer"` with `target="_blank"`.
- No chat messages or personal data are persisted in a database.
- Both UI and backend explicitly warn users **not** to enter Aadhaar numbers, OTPs, or passwords.

## Known Limitations

- Uses **rule-based keyword/regex matching**, not a generative LLM.
- Covers only **four** Madhya Pradesh certificates.
- Does not track application status, submit forms, authenticate citizens, or connect to live government APIs.
- Service-specific eligibility, fee, timeline, and document lists are general pointers marked `Needs verification`.

## Troubleshooting

- **Backend not reachable in UI:** Make sure Terminal 1 is running `uvicorn main:app --host 127.0.0.1 --port 8000` and `http://127.0.0.1:8000/health` returns `healthy`.
- **CORS error in browser console:** Ensure your frontend origin (e.g., `http://localhost:5173`) is listed in `ALLOWED_ORIGINS` inside `backend/.env`.
- **Vite picks a different port (e.g., `5174`):** Stop the duplicate dev server or add `http://localhost:5174` to `ALLOWED_ORIGINS` in `backend/.env` and restart the backend.
- **Wrong backend URL after deployment:** Set `VITE_API_BASE_URL` in your frontend host's environment settings and rebuild.

## Deployment Guide

1. **Backend (e.g., Render / Railway / Cloud Run):**
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Environment variables: `ALLOWED_ORIGINS=https://your-frontend-domain.example`
   - Health check path: `/health`
2. **Frontend (e.g., Vercel / Netlify / Cloudflare Pages):**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_BASE_URL=https://your-backend-domain.example`
3. Verify HTTPS, CORS headers, `/health`, all 4 service modals, and chatbot requests after deploying.

## Future Improvements

- Optional LLM integration behind a backend-only provider interface (with strict timeouts, server-side API key, grounding against verified official docs, and rule-based fallback).
- Official district/department-verified document checklists with deep links and automated link-health checks.
- Additional Madhya Pradesh services (e.g., Birth/Death certificates, Samagra guidance).
- PlayWright end-to-end tests in CI and optional Git repository initialization inside `JanSahayak AI/`.
