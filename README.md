# BranchView — Multi-Branch Management & Supervision Platform

[![CI](https://github.com/mariano-andres-horianski/BranchView/actions/workflows/ci.yml/badge.svg)](https://github.com/mariano-andres-horianski/BranchView/actions/workflows/ci.yml)

**Live Demo:** https://branch-view-xi.vercel.app
*(Note: the FastAPI backend is hosted on Render's free tier, so the first login after inactivity may take ~25–35 seconds while the server wakes up.)*

**BranchView** is a full-stack web application for supervising and managing a network of commercial branches (such as a specialty coffee chain or franchise).
- **Supervisors** monitor network-wide profitability, compare branch performance over time with charts, filter active alerts by severity, create new branches, and soft-delete closed ones.
- **Branch Managers** access only their assigned branch to manage inventory, update monthly financials, maintain active staff rosters, and submit manual incident alerts.

---

## Context & My Ownership

This project was originally built for a technical take-home assignment that explicitly required developing with an AI-assisted agent workflow. To be transparent about ownership:
- **What I led and own directly:** product requirements and domain rules, frontend React/TypeScript component modularization (`alerts/`, `auth/`, `branch-detail/`, `branches/`, `comparison/`, `tour/`), the interactive SVG-spotlight supervisor onboarding tour, Docker Compose orchestration, and cloud deployment/CORS configuration (Vercel + Render + PostgreSQL).
- **AI-assisted scaffolding:** initial FastAPI/SQLAlchemy backend boilerplate and migration scaffolding were generated under my direction and verified against unit tests (`pytest`) and end-to-end API checks.

---

## Architecture

```mermaid
flowchart TD
    A["Frontend: React 18 + TypeScript + Tailwind + Recharts (Nginx / Vercel)"] -->|"HTTPS REST JSON (Bearer JWT)"| B["Backend: FastAPI + Pydantic v2 + SQLAlchemy 2 (Uvicorn / Render)"]
    B -->|"SQLAlchemy + Alembic Migrations"| C["Database: PostgreSQL 15 (Docker / Managed Postgres)"]
```

### Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, React Router 6, Tailwind CSS, Recharts, Lucide Icons, Axios |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy 2.x, Alembic, Pydantic 2.x, JWT (`python-jose`), `bcrypt` |
| **Database** | PostgreSQL 15 |
| **Infrastructure & CI** | Docker, Docker Compose, Nginx Alpine, Vercel (frontend), Render (backend), GitHub Actions |

---

## Quick Start (Docker Compose)

Run the entire stack locally with a single command (no local Python, Node.js, or PostgreSQL installation required):

```bash
git clone https://github.com/mariano-andres-horianski/BranchView.git
cd BranchView
cp .env.example .env
docker compose up --build
```

On startup:
1. **PostgreSQL 15** starts and passes its `pg_isready` healthcheck.
2. **Backend** runs Alembic migrations (`alembic upgrade head`), seeds demo branches/users/stock/history (`python seed.py`), and starts Uvicorn on port `8000`.
3. **Frontend** compiles the TypeScript/React app and serves it through Nginx on port `3000`.

### Local URLs
- **Web App:** http://localhost:3000
- **OpenAPI / Swagger UI:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

---

## Demo Credentials

The database is pre-seeded with accounts covering healthy, warning, and critical branch states (the login screen also includes one-click demo fill buttons):

| Username | Password | Role | Assigned Branch | Demo Scenario |
|---|---|---|---|---|
| `tour` | `tour123` | `supervisor` | *All branches* | Auto-launches the 6-step interactive SVG-spotlight onboarding tour |
| `supervisor` | `admin123` | `supervisor` | *All branches* | Full network view, search/filters, multi-branch comparison, create/close branch |
| `gerente_centro` | `gerente123` | `gerente` | *Av. Corrientes 1520 (CABA)* | Healthy: 15% net margin, normal stock, 4 employees |
| `gerente_norte` | `gerente123` | `gerente` | *Av. Constitución 2450 (MdP)* | Multiple alerts: 7% margin (orange), out-of-stock coffee (red), low sugar (yellow) |
| `gerente_sur` | `gerente123` | `gerente` | *Calle Güemes 3120 (MdP)* | Critical: negative net profit (red) + manual plumbing incident alert |
| `gerente_oeste` | `gerente123` | `gerente` | *Av. Cabildo 1820 (CABA)* | Healthy 16.6% margin + manual preventive maintenance alert |
| `gerente_disponible` | `gerente123` | `gerente` | *Unassigned* | Ready to be assigned when testing new branch creation |

---

## Key Features & Business Rules

- **Automated Stock Alert Engine:**
  - `cantidad >= stock_seguridad` → Normal (auto-resolves any active stock alert for that item).
  - `0 < cantidad < stock_seguridad` → **Yellow** low-stock alert.
  - `cantidad == 0` → **Red** out-of-stock alert (escalates existing active alert in place without duplicating rows).
- **Automated Financial Alert Engine:**
  - Evaluates monthly net margin (`ganancias_netas_mes / ventas_mes`): `>= 10%` healthy (auto-resolves prior financial alerts), `< 10%` with positive profit → **Orange**, `<= 0` → **Red**.
- **Manual Incident Alerts:** Created by branch managers for non-automated issues (equipment breakdown, maintenance, security) and require explicit resolution by a manager or supervisor.
- **Role-Based Access & Soft Deletion:** Managers receive `403 Forbidden` if attempting to access another branch. Deleting branches (`activa = False`) or employees (`activo = False`) preserves historical financial and audit records.
- **Interactive Supervisor Onboarding Tour:** Accessible 6-step guided walkthrough (`OnboardingTour`) with an SVG cutout spotlight mask, auto-scroll, and keyboard navigation (`ArrowRight`, `ArrowLeft`, `Escape`).

---

## REST API Overview

| Domain | Endpoints |
|---|---|
| **Health** | `GET /health`, `GET /api/health` |
| **Auth** | `POST /api/auth/login`, `GET /api/auth/me` |
| **Branches** | `GET /api/branches`, `GET /api/branches/{id}`, `GET /api/branches/compare?ids=1,2,3`, `GET /api/branches/compare/analytics`, `POST /api/branches`, `DELETE /api/branches/{id}` |
| **Stock** | `GET /api/branches/{id}/stock`, `PUT /api/branches/{id}/stock/{stock_id}` |
| **Finances** | `GET /api/branches/{id}/finances`, `GET /api/branches/{id}/finances/history`, `PUT /api/branches/{id}/finances`, `PUT /api/branches/{id}/finances/current` |
| **Employees** | `GET /api/branches/{id}/employees`, `POST /api/branches/{id}/employees`, `PUT /api/employees/{id}`, `DELETE /api/employees/{id}` |
| **Alerts & Users** | `GET /api/alerts`, `GET /api/alerts/{id}`, `POST /api/alerts`, `PATCH /api/alerts/{id}/resolve`, `GET /api/users/managers` |

---

## Project Structure

```text
BranchView/
├── backend/
│   ├── alembic/versions/       # Migrations: 001_initial_schema, 002_partial_unique_gerente, 003_finanzas_mensuales
│   ├── app/
│   │   ├── api/routers/        # auth, branches, stock, finances, employees, alerts, users
│   │   ├── core/               # Pydantic settings, CORS config, JWT & bcrypt utilities
│   │   ├── db/                 # SQLAlchemy engine, session, declarative Base
│   │   ├── models/             # Usuario, Sucursal, Stock, Empleado, FinanzasMensuales, Alerta
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # alert_service.py, finance_service.py
│   │   └── main.py             # FastAPI app & health checks
│   ├── tests/                  # test_business_logic.py, test_finance_module.py
│   ├── Dockerfile
│   ├── entrypoint.sh           # Wait for DB -> Alembic migrate -> seed -> Uvicorn
│   └── seed.py
├── frontend/
│   ├── src/
│   │   ├── components/         # alerts/, auth/, branch-detail/, branches/, common/, comparison/, layout/, tour/
│   │   ├── context/            # AuthContext, TourContext
│   │   ├── pages/              # Login, SupervisorDashboard, BranchDetail, ComparativeDashboard, Alerts
│   │   ├── services/api.ts     # Axios client with JWT Bearer & 401 interceptors
│   │   └── types/              # TypeScript domain interfaces
│   ├── Dockerfile              # Multi-stage build -> Nginx Alpine
│   └── nginx.conf
├── docs/                       # Architecture, technical decisions, business rules (Spanish)
├── .github/workflows/ci.yml    # Automated pytest + TypeScript/Vite build CI
├── docker-compose.yml
└── .env.example
```

---

## Automated Tests & CI

GitHub Actions (`.github/workflows/ci.yml`) runs both checks on every push to `main` and pull request:

```bash
# Backend unit tests (in-memory SQLite via pytest)
cd backend && python -m pytest tests/ -v

# Frontend TypeScript check & production bundle
cd frontend && npm ci && npm run build
```

The backend suite validates stock and financial alert state transitions (including no-duplicate escalation and auto-resolution), monthly financial metric calculations and branch-level sync, cross-role permission checks, and soft-deletion behavior.
