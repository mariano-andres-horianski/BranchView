---
title: "Software Requirements Specification (SRS) — BranchView"
subtitle: "Enterprise Multi-Branch Management & Supervision Platform (IEEE 830 / ISO 29148)"
date: "2026-12-16"
header-includes:
  - |
    ```{=typst}
    #show figure.where(kind: table): set block(breakable: true)
    #show figure.where(kind: table): set align(left)
    #show table.cell: set par(justify: false)
    #set table(
      inset: 5pt,
      stroke: (x: none, y: 0.4pt + luma(215)),
      fill: (_, y) => if y == 0 { luma(242) } else { none },
    )
    #show heading: set block(sticky: true)
    ```
---

# Introduction

## Purpose

This Software Requirements Specification (SRS) defines the functional, non-functional, interface, and data requirements for **BranchView**, an enterprise web application for supervising and managing a network of commercial branches. It consolidates the verified architecture, business rules, data contracts, and operational constraints of the current codebase so developers and stakeholders share a single authoritative reference.

## Scope

BranchView supports two distinct operational perspectives across a commercial chain (such as specialty coffee shops or retail franchises):

- **Network Supervision (`supervisor`)**: Global read visibility across all branches (operational and closed), multi-branch side-by-side financial comparison, branch creation and logical deletion, and network-wide alert resolution.
- **Branch Operations (`manager`)**: Single-branch operational management restricted strictly to the assigned branch, covering stock updates, monthly financial reporting, active employee roster administration, and manual incident reporting.

## Definitions and Acronyms

| Term / Acronym | Definition |
| :--- | :--- |
| **RBAC** | Role-Based Access Control (`supervisor` and `manager` roles enforced by backend dependencies). |
| **JWT** | JSON Web Token signed with HMAC SHA-256 (`HS256`) used for stateless Bearer authentication. |
| **SPA** | Single Page Application built with React 18, TypeScript, Vite, and React Router 6. |
| **Soft Delete** | Logical deactivation setting `is_active = False` on branches or employees while preserving database history. |
| **Safety Stock** | Minimum healthy inventory threshold (`safety_stock`) used to evaluate stock alert severity. |
| **Net Margin** | Percentage ratio `(monthly_net_profit / monthly_sales) * 100` (defaults to `0.0` when sales `<= 0`). |

# Overall Description

## Product Perspective

BranchView uses a decoupled three-tier client-server architecture:

1. **Presentation Tier (Frontend)**: React 18 + TypeScript SPA styled with Tailwind CSS, using Recharts for financial time-series charts, Lucide React for icons, and Axios (`frontend/src/services/api.ts`) configured with `withCredentials: true`, in-memory short-lived access token storage, and a single-flight `401 Unauthorized` silent-refresh interceptor.
2. **Application Tier (Backend)**: FastAPI (`0.111.0`) REST API executed by Uvicorn, with Pydantic v2 schema validation, modular domain services (`AuthService`, `AlertService`, `FinanceService`), and FastAPI dependency guards (`backend/app/api/deps.py`).
3. **Data Tier (Database)**: PostgreSQL 15 accessed via SQLAlchemy `2.0.31` (`pool_pre_ping=True`) and versioned through linear Alembic migrations (`001` through `005`).

## User Roles and Characteristics

| Role | Scope & Permissions | Key Restrictions |
| :--- | :--- | :--- |
| **`supervisor`** | Global read access across all active and soft-deleted branches, multi-branch comparison, branch creation/deactivation, manager directory listing, and alert resolution across any branch. | Cannot mutate branch-level operational data (`POST`/`PUT`/`DELETE` on stock, finances, or employees returns `403 Forbidden`); cannot create manual alerts. |
| **`manager`** | Full operational read/write access on their single assigned active branch: stock updates, monthly financial updates, employee CRUD, manual alert creation, and resolving alerts belonging to their own branch. | Returns `403 Forbidden` when reading or mutating any other branch, listing all branches, accessing comparisons, listing managers, or resolving alerts from other branches. |

## Operating Environment

- **Local Containerized Stack (`docker-compose.yml`)**: Three services on `branchview-network` bridge network: `postgres` (`postgres:15-alpine`, port `5432`, `pg_isready` healthcheck), `backend` (`python:3.10-slim`, port `8000`, runs `entrypoint.sh`), and `frontend` (multi-stage `node:18-alpine` build -> `nginx:alpine` on port `3000` proxying `/api/` to `http://backend:8000/api/`).
- **Cloud Deployment**: Frontend hosted on Vercel with SPA fallback rewrites (`vercel.json`, `frontend/vercel.json`) connecting via `VITE_API_URL`; backend hosted on Render Python Web Service (`.python-version` `3.12.8`); managed PostgreSQL on Neon with `sslmode=require` (`postgres://` normalized to `postgresql://` in `backend/app/core/config.py`).

## Design and Implementation Constraints

- **No Public User Registration**: User accounts are provisioned via seeding or database administration; there is no public sign-up endpoint.
- **Backend-Enforced Authorization**: Frontend route guards (`ProtectedRoute`) only control UI navigation; all permission boundaries are enforced per request in FastAPI dependencies.
- **No Hardcoded Backend URLs**: Frontend HTTP calls resolve through `import.meta.env.VITE_API_URL` (defaulting to `/api` for Vite/Nginx proxies).
- **Partial Manager Uniqueness**: Database constraint `uq_branches_active_manager` guarantees at most one active branch per manager while allowing closed branches (`is_active = False`) to keep historical `manager_id` references.
- **CORS Origin Whitelisting**: Allowed origins are explicitly configured in `CORS_ORIGINS` (supports JSON arrays, comma-separated URLs, or single strings via `assemble_cors_origins`).

# Functional Requirements

## Authentication and Access Control

| ID | Requirement | Priority | Acceptance Criteria |
| :------ | :----------------------- | :------- | :------------------------------------------------------ |
| FR-01 | **Credential Sign-In**: Authenticate users by `username` and `password` via `POST /api/auth/login`. | High | Verifies `bcrypt` hash; returns `401` on invalid credentials; issues a short-lived `HS256` access JWT (`15` min expiry, `type: "access"`, claims `sub`, `user_id`, `role`, `branch_id`) plus user profile, and sets a 7-day rotating opaque refresh token in an `HttpOnly; SameSite` cookie (`branchview_refresh_token`, `Path=/api/auth`) stored as a SHA-256 hash in `refresh_tokens`. |
| FR-02 | **Session Bootstrap, Silent Refresh, Rotation & Logout**: Maintain session securely without browser storage of JWTs. | High | `AuthContext` holds the access token only in memory (never in `localStorage`) and bootstraps via `POST /api/auth/refresh`; Axios intercepts `401` responses with single-flight refresh rotation; replaying a rotated token revokes the entire `family_id` and clears the cookie (`401`); `POST /api/auth/logout` revokes the token family and clears the cookie. |
| FR-03 | **Role & Branch Isolation Guards**: Enforce strict RBAC boundaries across all protected endpoints. | High | `require_supervisor` and `require_manager` reject wrong roles with `403`; `verify_branch_read_access` and `require_branch_manager_write` return `403` if a manager targets another branch or a supervisor attempts operational writes. |

## Branch Administration and Comparison

| ID | Requirement | Priority | Acceptance Criteria |
| :------ | :----------------------- | :------- | :------------------------------------------------------ |
| FR-04 | **Supervisor Branch Directory & Search**: List branches with search and status filters via `GET /api/branches`. | High | Supervisor-only; supports `filter_type` (`operational` default, `all` including closed, `with_alerts`) and case-insensitive `q` search across `address` and assigned manager `name`; returns active alert flags and net margin. |
| FR-05 | **Branch Creation & Initialization**: Allow supervisors to create new branches via `POST /api/branches`. | High | Requires non-empty `address`; validates optional `manager_id` exists, has `role == "manager"`, and has no active branch; creates initial `monthly_finances` row (estimated 40% cost) and runs financial alert evaluation. |
| FR-06 | **Branch Soft Deletion**: Deactivate closed branches without losing records via `DELETE /api/branches/{id}`. | High | Supervisor-only; sets `is_active = False` (returns `400` if already inactive); excludes branch from `operational` and comparison endpoints while freeing its manager for reassignment. |
| FR-07 | **Multi-Branch Comparison & Analytics**: Compare selected branches via `/api/branches/compare` and `/compare/analytics`. | Medium | Supervisor-only; accepts comma-separated active `ids` and `months` (`1..48`, default `12`); returns side-by-side details, sales/profit time series, average margins, and sales-sorted ranking. |

## Inventory and Financial Operations

| ID | Requirement | Priority | Acceptance Criteria |
| :------ | :----------------------- | :------- | :------------------------------------------------------ |
| FR-08 | **Inventory Consultation & Updates**: View stock (`/branches/{id}/stock`) and add or update item quantities. | High | Read allowed for supervisor or assigned manager; `POST` and `PUT` restricted to assigned manager (`require_branch_manager_write`); dynamically computes `status` as `normal` (`qty >= safety_stock`), `low` (`0 < qty < safety_stock`), or `out_of_stock` (`qty == 0`). |
| FR-09 | **Reactive Stock Alert Evaluation**: Automatically create, escalate, or resolve stock alerts on inventory mutations. | High | `AlertService.evaluate_stock_alerts` sets `yellow` (`Low stock: ...`) when low, escalates/creates `red` (`Out of stock: ...`) when `0` without duplicating active alerts, and auto-resolves active stock alerts when `qty >= safety_stock`. |
| FR-10 | **Current & Historical Branch Finances**: Query current metrics, 6/12/24-month history, and summary KPIs. | High | `GET /branches/{id}/finances` merges `branches` aggregates with current month `monthly_finances`; `GET /finances/history` computes chronological series, best/worst sales & profit months, averages, and period sales growth `%`. |
| FR-11 | **Monthly Financial Reporting & Sync**: Allow assigned managers to update period `sales`, `cost_of_sales`, and `operating_expenses`. | High | `FinanceService.update_current_period` computes `gross_profit`, `net_profit`, `gross_margin`, and `net_margin` (0.0 if `sales <= 0`), upserts `(branch_id, year, month)`, and syncs `branches` monthly and yearly totals as Single Source of Truth. |
| FR-12 | **Reactive Financial Alert Evaluation**: Automatically evaluate monthly profitability on branch creation or financial update. | High | `AlertService.evaluate_financial_alerts` creates/updates `red` alert if `monthly_net_profit <= 0`, `orange` alert if net margin `< 10%` with positive profit, or auto-resolves active financial alerts when net margin `>= 10%`. |

## Staff Management and Alert Engine

| ID | Requirement | Priority | Acceptance Criteria |
| :------ | :----------------------- | :------- | :------------------------------------------------------ |
| FR-13 | **Active Employee Roster CRUD**: View, hire, update, and soft-delete branch employees. | High | `GET` returns only `is_active == True` rows; `POST`, `PUT`, and `DELETE` require assigned manager; `DELETE /api/employees/{id}` sets `is_active = False` while retaining historical records. |
| FR-14 | **Manual Incident Alert Creation**: Allow managers to report non-automated incidents via `POST /api/alerts`. | High | Restricted to `manager` role with an assigned active branch; binds alert to creator `user_id` and `branch_id` with `type = "manual"` and `status = "active"`; never auto-resolved by automated evaluations. |
| FR-15 | **Unified Alerts Center & Ordering**: Display and filter active alerts via `GET /api/alerts`. | High | Returns active alerts on active branches (all for `supervisor`, own branch for `manager`) sorted `red` (1) -> `orange` (2) -> `yellow` (3), then `created_at DESC`; UI supports severity, category, branch, and text search filters. |
| FR-16 | **Authorized Alert Resolution**: Resolve active alerts via `PATCH /api/alerts/{id}/resolve`. | High | Supervisor can resolve any alert; manager can resolve only alerts linked to their assigned branch (`403` otherwise); updates `status = "resolved"`. |
| FR-17 | **Manager Directory Listing**: List all users with role `manager` via `GET /api/users/managers`. | Medium | Supervisor-only; returns each manager with `is_assigned` boolean computed against active branches so supervisors can assign free managers when creating branches. |

## Interactive Onboarding Tour and Platform Utilities

| ID | Requirement | Priority | Acceptance Criteria |
| :------ | :----------------------- | :------- | :------------------------------------------------------ |
| FR-18 | **Supervisor Onboarding Tour**: Provide an optional 6-step guided spotlight tour (`OnboardingTour`). | Medium | Auto-prompts welcome modal on login for demo account `tour` unless dismissed (`localStorage`); renders transparent SVG cutout mask (`#tour-spotlight-mask`); supports keyboard (`ArrowRight`, `ArrowLeft`, `Escape`), skip at any step, and header relaunch button. |
| FR-19 | **Service & Database Health Checks**: Expose liveness and readiness endpoints in `backend/app/main.py`. | Medium | `GET /` and `GET /api` return running status; `GET /health` and `GET /api/health` execute `SELECT 1` against PostgreSQL and return HTTP `200` (`ok`) or `503` on database failure. |
| FR-20 | **Idempotent Seeding & Legacy Migration**: Populate 24-month demo dataset and migrate legacy Spanish records safely. | Medium | `backend/seed.py` seeds 7 demo users, 5 branches, 24 months (`Oct 2024 – Sep 2026`), 14 stock items, 16 employees, and alerts; `migrate_legacy_spanish_seed` idempotently converts Spanish demo records to English without duplicates. |

# Non-Functional Requirements

| ID | Category | Requirement & Measurable Target |
| :------- | :------------------- | :------------------------------------------------------------- |
| NFR-01 | **Security — Passwords** | Passwords must be hashed with `bcrypt` using unique random salts (`get_password_hash`); plaintext passwords must never be stored or compared. |
| NFR-02 | **Security — Transport, Cookies & CSRF** | API must enforce `type: "access"` Bearer JWT verification on business endpoints, store refresh tokens in `HttpOnly; SameSite` (`Secure` in HTTPS production) cookies, validate `Origin`/`Referer` against `CORS_ORIGINS` on cookie endpoints (`/api/auth/refresh`, `/api/auth/logout`), and restrict browser origins to `CORS_ORIGINS`. |
| NFR-03 | **Data Integrity** | Database must maintain ACID guarantees in PostgreSQL 15 with `pool_pre_ping=True`, partial unique index `uq_branches_active_manager`, and composite unique constraint `uq_monthly_finances_branch_year_month`. |
| NFR-04 | **Usability & Accessibility** | Frontend views must use semantic HTML5 elements (`section`, `article`, `header`, `footer`, `time`, `nav`, `form`), ARIA attributes (`aria-pressed`, `aria-label`) on interactive alert controls, and keyboard navigation in `OnboardingTour`. |
| NFR-05 | **Maintainability & Modularity** | Frontend pages must delegate UI sections and modals to domain component folders (`alerts/`, `auth/`, `branch-detail/`, `branches/`, `comparison/`, `common/`, `layout/`, `tour/`); backend must isolate business logic inside `services/`. |
| NFR-06 | **Portability & Reproducibility** | Full local stack must launch via `docker compose up --build` (running `alembic upgrade head`, `seed.py`, Uvicorn, and Nginx) with zero host runtime dependencies beyond Docker. |
| NFR-07 | **Automated Verification & CI** | GitHub Actions (`.github/workflows/ci.yml`) must execute `python -m pytest tests/ -v` (backend unit & migration tests on in-memory SQLite) and `npm run build` (`tsc && vite build`) on pushes to `main` and pull requests. |
| NFR-08 | **Visualization & Build** | Frontend production image must use multi-stage Docker (`node:18-alpine` -> `nginx:alpine`) keeping Node build tools out of the runtime container; financial charts must render responsively via Recharts `ResponsiveContainer`. |

# External Interfaces and Data Model

## User Interfaces (SPA Routes)

| Route | Allowed Roles | Description |
| :--------------- | :--------------------- | :--------------------------------------------------- |
| `/login` | Public | Credential login form with error feedback and 1-click quick-fill demo buttons (`tour`, `supervisor`, `manager_*`). |
| `/branches` | `supervisor` | Supervisor directory with operational/all/alerts filters, text search, multi-select comparison bar, create-branch modal, and soft-delete confirmation. |
| `/branches/:id` | `supervisor`, `manager` (own) | Full branch dashboard: monthly/annual KPIs, Recharts history (`6`/`12`/`24` months), collapsible employee CRUD table, stock table, and alerts panel. |
| `/dashboard` | `manager` | Direct manager landing route rendering `BranchDetailPage` scoped to the authenticated manager's branch. |
| `/compare` | `supervisor` | Multi-branch comparison (`?ids=1,2,3`) with comparative KPIs, Recharts overlays, sales ranking, per-branch staff accordions, and consolidated alerts. |
| `/alerts` | `supervisor`, `manager` | Unified Alerts Center with severity KPI filter cards, category pills, branch dropdown, search bar, and one-click resolution. |

## REST API Interfaces

| Domain | Endpoints | Auth Guard |
| :------------- | :------------------------------------ | :----------------------- |
| **Health** | `GET /`, `GET /health`, `GET /api/health` | Public |
| **Auth** | `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` | Public (`login`) / Cookie + CSRF Origin (`refresh`, `logout`) / Access JWT (`me`) |
| **Branches** | `GET /api/branches`, `POST /api/branches`, `DELETE /api/branches/{id}`, `GET /api/branches/compare`, `GET /api/branches/compare/analytics`, `GET /api/branches/{id}` | `supervisor` (`GET /{id}` allows assigned `manager`) |
| **Stock** | `GET /api/branches/{id}/stock`, `POST /api/branches/{id}/stock`, `PUT /api/branches/{id}/stock/{stock_id}` | `GET`: read access; `POST`/`PUT`: assigned `manager` |
| **Finances** | `GET /api/branches/{id}/finances`, `GET /api/branches/{id}/finances/history`, `PUT /api/branches/{id}/finances`, `PUT /api/branches/{id}/finances/current` | `GET`: read access; `PUT`: assigned `manager` |
| **Employees** | `GET /api/branches/{id}/employees`, `POST /api/branches/{id}/employees`, `GET /api/employees/{id}`, `PUT /api/employees/{id}`, `DELETE /api/employees/{id}` | `GET`: read access; `POST`/`PUT`/`DELETE`: assigned `manager` |
| **Alerts & Users** | `GET /api/alerts`, `GET /api/alerts/{id}`, `POST /api/alerts`, `PATCH /api/alerts/{id}/resolve`, `GET /api/users/managers` | JWT scoped by role (`POST` `manager`; `managers` `supervisor`) |

## Relational Data Model

The PostgreSQL 15 schema (managed via Alembic migrations `001`–`005`) consists of eight tables:

| Table Name | Key Columns & Constraints | Relationships |
| :--- | :--- | :--- |
| **`users`** | `id` (PK), `username` (unique indexed), `name`, `role` (`supervisor` \| `manager`), `password_hash`. | 1:1 optional with `branches`; 1:N with `alerts` (`user_id`); 1:N cascade with `refresh_tokens`. |
| **`refresh_tokens`** | `id` (PK), `user_id` (FK cascade -> `users.id`), `token_hash` (SHA-256, unique indexed), `family_id` (indexed UUID), `expires_at`, `revoked_at` (nullable), `created_at`, `replaced_by_hash` (nullable). | Belongs to `users`. |
| **`branches`** | `id` (PK), `address`, `manager_id` (FK -> `users.id`), `monthly_sales`, `annual_sales`, `monthly_net_profit`, `annual_net_profit`, `is_active`; partial unique index `uq_branches_active_manager` (`WHERE is_active = true AND manager_id IS NOT NULL`). | Belongs to `users`; 1:N cascade with `stock`, `employees`, `monthly_finances`; M:N with `alerts`. |
| **`stock`** | `id` (PK), `product_name`, `quantity`, `safety_stock`, `branch_id` (FK cascade); computed property `status`. | Belongs to `branches`. |
| **`employees`** | `id` (PK), `name`, `national_id`, `role`, `salary`, `attendances`, `absences`, `seniority`, `age`, `is_active`, `branch_id` (FK cascade). | Belongs to `branches`. |
| **`alerts`** | `id` (PK), `severity` (`red` \| `orange` \| `yellow`), `message`, `type` (`stock` \| `financial` \| `manual`), `detail`, `user_id` (nullable FK -> `users.id`), `created_at`, `status` (`active` \| `resolved`). | Optional creator `users`; M:N with `branches` via `branch_alerts`. |
| **`branch_alerts`** | Composite PK `(alert_id, branch_id)` (FKs cascade to `alerts.id` and `branches.id`). | Associative join table. |
| **`monthly_finances`** | `id` (PK), `branch_id` (FK cascade), `year`, `month` (1–12), `sales`, `cost_of_sales`, `operating_expenses`, `gross_profit`, `net_profit`, `gross_margin`, `net_margin`; unique constraint `uq_monthly_finances_branch_year_month`. | Belongs to `branches`. |

# Open Questions, Assumptions, and Out of Scope

## Open Questions and Assumptions

The following items represent verified technical gaps, pending architectural decisions, and deployment assumptions documented in `docs/current-status.md` and `docs/pending-tasks.md`:

- **Production Cross-Origin Cookie Configuration**: `T2` is implemented using in-memory short-lived access JWTs and rotating `HttpOnly` refresh cookies (`COOKIE_SECURE=false`, `COOKIE_SAMESITE=lax` for local HTTP). Render production deployments serving the Vercel frontend must configure `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none` (tracked as `T14` in `docs/pending-tasks.md`).
- **Collection Pagination**: List endpoints (`GET /api/branches`, `GET /api/alerts`, `stock`, `employees`) currently return full collections without `limit`/`offset` pagination, assuming small-to-medium franchise scale. Pagination thresholds for larger deployments are undecided.
- **Automated Frontend Testing**: Currently verified via `tsc && vite build` and manual inspection; automated frontend tests (Vitest + React Testing Library) are not yet configured.
- **Render Free-Tier Spindown**: The production backend on Render's free tier suspends after 15 minutes of inactivity (~25–35 s cold start). Configuring an external keepalive monitor against `/health` or upgrading the Render plan is assumed as an operational choice.
- **Schema Initialization Redundancy & Timestamp Deprecation**: `backend/app/main.py` calls `Base.metadata.create_all(bind=engine)` alongside `alembic upgrade head` in `entrypoint.sh`, and backend services/models still call `datetime.utcnow()` (deprecated in Python 3.12+ in favor of `datetime.now(timezone.utc)`).
- **Custom Date-Range Accounting Filters**: Financial history supports fixed month windows (`1..48`, UI buttons `6`/`12`/`24`); whether custom `from_date`/`to_date` filters are required remains open.

## Out of Scope

- Public user self-registration, password reset workflows, or multi-factor authentication.
- Physical deletion (`DELETE`) of historical branches or deactivated employee records.
- Assigning a single manager simultaneously to multiple active branches, or permitting supervisors to mutate operational stock/staff/financial values directly.
- WebSockets, Server-Sent Events, or push notifications (updates reflect upon action response or manual refresh).
- Automated POS, ERP, payroll, or accounting software integrations.
