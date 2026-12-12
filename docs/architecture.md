# System Architecture — BranchView

This document describes the end-to-end technical architecture of **BranchView**, an enterprise web platform designed for supervising and managing a network of commercial branches.

---

## 1. Overall Project Structure

The repository is organized as a monorepo cleanly separating the web client, backend API, container orchestration, and documentation:

```text
branchview/
├── backend/                  # REST API built with FastAPI and SQLAlchemy
│   ├── alembic/              # Versioned schema migrations
│   │   ├── versions/         # Individual migration scripts (001..004)
│   │   └── env.py            # Alembic environment configuration
│   ├── app/                  # Backend application source code
│   │   ├── api/              # HTTP transport layer (Routers & Dependencies)
│   │   │   ├── deps.py       # Dependency injection (DB, JWT, permissions)
│   │   │   └── routers/      # auth, branches, stock, finances, employees, alerts, users
│   │   ├── core/             # Core config and cryptographic utilities
│   │   │   ├── config.py     # Pydantic BaseSettings and environment variables
│   │   │   └── security.py   # bcrypt hashing and JWT creation/verification
│   │   ├── db/               # Database connection and ORM session
│   │   │   ├── base.py       # SQLAlchemy DeclarativeBase
│   │   │   └── session.py    # Engine and SessionLocal (pool_pre_ping)
│   │   ├── models/           # Relational data models (SQLAlchemy)
│   │   │   ├── user.py, branch.py, stock.py, employee.py,
│   │   │   └── alert.py, branch_alert.py, monthly_finance.py
│   │   ├── schemas/          # Data contracts and validation (Pydantic v2)
│   │   │   ├── auth.py, branch.py, stock.py, employee.py,
│   │   │   └── alert.py, finance.py, monthly_finance.py, user.py
│   │   ├── services/         # Domain logic and business rules
│   │   │   ├── alert_service.py    # Alert evaluation and resolution engine
│   │   │   └── finance_service.py  # Derived metrics, history, and comparisons
│   │   └── main.py           # Main FastAPI app, CORS, and root endpoints
│   ├── tests/                # Automated unit test suite (pytest)
│   ├── Dockerfile            # Python 3.10-slim base image
│   ├── entrypoint.sh         # Startup script (wait DB + migrate + seed + uvicorn)
│   ├── requirements.txt      # Pinned Python dependencies
│   ├── alembic.ini           # Alembic configuration file
│   └── seed.py               # Initial & demo data seeding script
├── frontend/                 # Single Page Application (SPA) in React + TypeScript
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── alerts/       # Alert cards, stats, filters, and action buttons
│   │   │   ├── auth/         # Login form, header, inputs, demo credentials
│   │   │   ├── branch-detail/# KPIs, history charts/table, stock, staff, modals
│   │   │   ├── branches/     # Branch cards, filters, selection bar, create modal
│   │   │   ├── common/       # ConfirmDialog, KpiCard, Modal, Badges, Toast
│   │   │   ├── comparison/   # Multi-branch charts, KPIs, data table, staff, alerts
│   │   │   ├── layout/       # AppLayout, Header, Sidebar, ProtectedRoute
│   │   │   └── tour/         # OnboardingTour (SVG spotlight, interactive popover)
│   │   ├── context/          # React global contexts (AuthContext, TourContext)
│   │   ├── pages/            # Primary application views
│   │   │   ├── LoginPage.tsx                 # Authentication & demo quick-fill
│   │   │   ├── SupervisorDashboardPage.tsx   # Branch directory & filters
│   │   │   ├── BranchDetailPage.tsx          # Operational detail, KPIs, charts, staff
│   │   │   ├── ComparativeDashboardPage.tsx  # Multi-branch comparison & rankings
│   │   │   └── AlertsPage.tsx                # Unified alert resolution center
│   │   ├── services/         # Configured Axios HTTP client (api.ts)
│   │   ├── types/            # TypeScript domain interfaces (index.ts)
│   │   ├── App.tsx           # Application routing and role guards
│   │   ├── main.tsx          # ReactDOM entry point
│   │   └── index.css         # Tailwind CSS directives
│   ├── Dockerfile            # Multi-stage build (Node 18 -> Nginx Alpine)
│   ├── nginx.conf            # Nginx config (reverse proxy & SPA fallback)
│   ├── package.json          # npm dependencies and scripts
│   ├── tailwind.config.js    # Tailwind design and theme configuration
│   ├── vite.config.ts        # Vite bundler and dev proxy configuration
│   └── vercel.json           # Rewrite rules for Vercel deployment
├── docs/                     # Project technical documentation
├── docker-compose.yml        # Local container orchestration
├── vercel.json               # Root Vercel configuration
├── .env.example              # Environment variable template
├── .python-version           # Python version declaration for Render (3.12.8)
└── README.md                 # Project overview and usage guide
```

---

## 2. Technology Stack

| Layer / Component | Technology | Verified Version | Purpose in Project |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | `18.3.1` | Declarative UI rendering. |
| **Frontend Language** | TypeScript | `5.2.2` | Static typing across components, services, and contracts. |
| **Build Tool** | Vite | `5.2.0` | Fast bundling and development server. |
| **Web Routing** | React Router DOM | `6.23.1` | Client-side SPA navigation with nested and protected routes. |
| **Styling & Design** | Tailwind CSS | `3.4.4` | Utility-first CSS framework for responsive enterprise design. |
| **Charts & Visualization** | Recharts | `3.10.1` | Interactive line and bar charts for financial time series. |
| **Icons** | Lucide React | `0.395.0` | Consistent SVG outline icon set. |
| **HTTP Client** | Axios | `1.7.2` | Async HTTP requests with JWT & 401 interceptors. |
| **Frontend Web Server** | Nginx Alpine | Alpine base | Static asset server and reverse proxy for local production. |
| **Backend Framework** | FastAPI | `0.111.0` | Async web framework for building the REST API. |
| **ASGI Server** | Uvicorn | `0.30.1` | Production ASGI server running FastAPI. |
| **ORM / Data Access** | SQLAlchemy | `2.0.31` | Object-relational mapping and query construction. |
| **DB Migrations** | Alembic | `1.13.2` | Relational schema version control. |
| **Validation / Typing** | Pydantic / Pydantic Settings | `2.7.4` / `2.3.4` | Request/response schemas and typed `.env` parsing. |
| **Cryptographic Security** | `passlib` + `bcrypt` | `1.7.4` / `4.0.1` | Secure password hashing with automatic salts. |
| **Auth Tokens** | `python-jose[cryptography]` | `3.3.0` | Issuing and verifying HMAC SHA-256 signed JWTs. |
| **PostgreSQL Driver** | `psycopg2-binary` | `2.9.9` | PostgreSQL database adapter. |
| **Database** | PostgreSQL | `15` | ACID-compliant relational storage. |
| **Containers** | Docker & Docker Compose | Compose v2 | Reproducible packaging and 3-service local orchestration. |

---

## 3. Frontend Organization

Frontend source lives in `frontend/src/` and follows a responsibility-based modular pattern:

### 3.1 Routing & Route Protection (`src/App.tsx`, `src/components/layout/ProtectedRoute.tsx`)
- Uses React Router 6 `BrowserRouter` and `Routes`.
- `ProtectedRoute` verifies:
  1. Whether the session is authenticated (`isAuthenticated`).
  2. Whether the active user's role matches the required role (`allowedRole`).
- Unauthenticated users hitting protected routes are redirected to `/login`.
- Users with role `manager` attempting to access `supervisor` routes (`/branches` or `/compare`) are redirected to `/dashboard`.
- The root route (`/`) uses `RootRedirect` to route supervisors to `/branches` and managers to `/dashboard`.

### 3.2 Global State Management with Context API
1. **`AuthContext` (`src/context/AuthContext.tsx`)**:
   - Holds the active user (`User | null`), JWT token (`string | null`), `isLoading`, and `isAuthenticated`.
   - Reads initial state from `localStorage` (`branchview_token` and `branchview_user`).
   - On mount, validates the token via `GET /api/auth/me` to refresh user data.
   - Exposes `login(token, user)` and `logout()`.
2. **`TourContext` (`src/context/TourContext.tsx`)**:
   - Manages the state of the guided onboarding tour (`OnboardingTour`).
   - Tracks `currentStep`, `isWelcomeOpen`, and the 6 tour step definitions.
   - Automatically prompts the tour when logging in with the `tour` demo account.

### 3.3 Core Views (`src/pages/`)
- **`LoginPage.tsx`**: Login form with visual error validation and quick-fill demo credential buttons.
- **`SupervisorDashboardPage.tsx`**: Supervisor-only network view with branch cards, status filters (`operational`, `all`, `with_alerts`), text search, multi-select for comparison, branch creation modal, and soft-delete confirmation dialog.
- **`BranchDetailPage.tsx`**: Dual-use view (used by supervisors inspecting `/branches/:id` or directly by managers at `/dashboard`). Displays financial KPIs, Recharts evolution charts, collapsible staff roster with CRUD operations, inventory table with stock quantity updates, and active alerts with manual incident reporting.
- **`ComparativeDashboardPage.tsx`**: Multi-branch comparative view accepting IDs via query param (`?ids=1,2,3`), rendering side-by-side KPIs, overlaid sales/profit time series, rankings, and consolidated alerts.
- **`AlertsPage.tsx`**: Unified incident monitoring center with severity filters (`red`, `orange`, `yellow`), category filters (`stock`, `financial`, `manual`), branch filter, search, and real-time resolution.

### 3.4 Reusable UI Components
- **`AlertButtons.tsx` (`src/components/alerts/`)**: Specialized buttons (`SeverityFilterCard`, `CategoryFilterButton`, `ResolveAlertButton`, `ClearFiltersButton`, `RefreshAlertsButton`) with full accessibility (`aria-pressed`, `aria-label`).
- **`Modal.tsx`**, **`ConfirmDialog.tsx`**, **`Toast.tsx`** (`src/components/common/`): Dialog and interactive feedback primitives.
- **`OnboardingTour.tsx` (`src/components/tour/`)**: Interactive tour rendering a full-screen SVG mask cutting out exact target coordinates, with an animated highlight frame and keyboard navigation.

---

## 4. Backend Organization

The backend is built with FastAPI in concentric layers with strict separation of concerns inside `backend/app/`:

```text
       ┌──────────────────────────────┐
       │     Incoming HTTP Request    │
       └──────────────┬───────────────┘
                      ▼
       ┌──────────────────────────────┐
       │    FastAPI Routers (api/)    │
       │    Pydantic Validation       │
       │    Dep Injection (deps.py)   │
       └──────────────┬───────────────┘
                      ▼
       ┌──────────────────────────────┐
       │    Service Layer (Domain)    │
       │    AlertService / FinanceSvc │
       └──────────────┬───────────────┘
                      ▼
       ┌──────────────────────────────┐
       │   Relational Models (ORM)    │
       │   SQLAlchemy 2.0 (models/)   │
       └──────────────┬───────────────┘
                      ▼
       ┌──────────────────────────────┐
       │     PostgreSQL Database      │
       └──────────────────────────────┘
```

### 4.1 API Routers (`app/api/routers/`)
Each module groups endpoints under a shared prefix and delegates validation to Pydantic schemas:
- **`auth.py`** (`/api/auth`): `POST /login`, `GET /me`.
- **`branches.py`** (`/api/branches`): `GET /`, `GET /compare`, `GET /compare/analytics`, `GET /{id}`, `POST /`, `DELETE /{id}`.
- **`stock.py`** (`/api`): `GET /branches/{id}/stock`, `POST /branches/{id}/stock`, `PUT /branches/{id}/stock/{stock_id}`.
- **`finances.py`** (`/api`): `GET /branches/{id}/finances`, `GET /branches/{id}/finances/history`, `PUT /branches/{id}/finances/current`, `PUT /branches/{id}/finances`.
- **`employees.py`** (`/api`): `GET /branches/{id}/employees`, `POST /branches/{id}/employees`, `GET /employees/{id}`, `PUT /employees/{id}`, `DELETE /employees/{id}`.
- **`alerts.py`** (`/api/alerts`): `GET /`, `GET /{id}`, `POST /`, `PATCH /{id}/resolve`.
- **`users.py`** (`/api/users`): `GET /managers`.

### 4.2 Pydantic Schemas (`app/schemas/`)
Guarantee incoming and outgoing payloads strictly match expected type contracts, preventing malformed inputs. Implement `from_attributes = True` (Pydantic v2) to serialize directly from SQLAlchemy ORM objects.

### 4.3 Business Service Layer (`app/services/`)
Isolates calculation logic and business rule evaluation from HTTP controllers:
- **`AlertService` (`app/services/alert_service.py`)**: Centralizes stock alert lifecycle evaluation (`normal` <-> `low` <-> `out_of_stock`), financial alerts (healthy <-> low margin <-> loss), manual alert creation, and alert resolution authorization.
- **`FinanceService` (`app/services/finance_service.py`)**: Computes derived financial fields (`gross_profit`, `net_profit`, `gross_margin`, `net_margin`), synchronizes `monthly_finances` with aggregate fields on `branches`, and generates comparative analytics for charts.

---

## 5. Frontend-Backend Communication

Communication runs over HTTP/REST exchanging JSON payloads:

### 5.1 Dynamic Base URL Configuration (`src/services/api.ts`)
To support local Vite development, Docker Compose with Nginx, and cloud deployments (Vercel + Render), the API base URL resolves dynamically:
- Reads `import.meta.env.VITE_API_URL`.
- If empty or undefined, defaults to relative `/api`, delegating routing to Vite's dev proxy (`vite.config.ts`) or Nginx's reverse proxy (`nginx.conf`).
- If an absolute URL is provided (e.g. `https://branchview.onrender.com`), trims trailing slashes and ensures `/api` is appended.

### 5.2 Axios Interceptors
1. **Request Interceptor**:
   - Reads `localStorage.getItem('branchview_token')`.
   - If present, injects `Authorization: Bearer <token>`.
2. **Response Interceptor**:
   - Catches HTTP `401 Unauthorized` responses.
   - Clears token and user data from `localStorage`.
   - Redirects the browser to `/login` if not already there.

---

## 6. Authentication System

- **Protocol**: Bearer Authentication using JWT (JSON Web Tokens).
- **Signing Algorithm**: HMAC SHA-256 (`HS256`).
- **Secret Key**: Configured via `SECRET_KEY` (default provided in `.env.example`; must be overridden in production).
- **Expiration**: 24 hours (`ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24`).
- **JWT Payload Structure**:
  ```json
  {
    "sub": "username",
    "exp": 1773789000,
    "user_id": 2,
    "role": "manager",
    "branch_id": 1
  }
  ```
- **Password Storage**: Passwords are hashed using `bcrypt` with random salt generation (`bcrypt.gensalt()`). Plaintext passwords are never persisted or compared directly.

---

## 7. Roles & Permissions

The system implements Role-Based Access Control (RBAC) with two roles: `supervisor` and `manager`.

### 7.1 FastAPI Authorization Dependencies (`app/api/deps.py`)
Security and authorization are strictly enforced on the backend via injected dependencies on each endpoint:

1. **`get_current_user`**:
   - Extracts the token from `Authorization: Bearer <token>`.
   - Decodes the token using the configured secret key and algorithm.
   - Loads the user from the database and verifies existence. Returns HTTP 401 if invalid or expired.
2. **`require_supervisor`**:
   - Calls `get_current_user`.
   - Verifies `current_user.role == "supervisor"`. Returns HTTP 403 Forbidden otherwise.
3. **`require_manager`**:
   - Calls `get_current_user`.
   - Verifies `current_user.role == "manager"`. Returns HTTP 403 Forbidden otherwise.
4. **`verify_branch_read_access`**:
   - Grants read access to supervisors across all branches.
   - For managers, strictly verifies that the requested `branch_id` matches `current_user.branch.id`, returning HTTP 403 Forbidden otherwise.
5. **`require_branch_manager_write`**:
   - Enforces operational ownership: **only the assigned branch manager** can perform direct operational mutations (hiring/editing employees, adjusting stock, updating financials).
   - Rejects both supervisors and managers of other branches with HTTP 403 Forbidden.

---

## 8. Database & ORM

- **Engine**: PostgreSQL 15.
- **ORM**: SQLAlchemy 2.0 with `DeclarativeBase` in `app/db/base.py`.
- **Connection Pooling**: Configured with `pool_pre_ping=True` in `app/db/session.py` to test connections before issuing queries and recover gracefully from idle disconnects.

### 8.1 Schema Tables & Relationships
1. **`users`**:
   - Primary key `id`.
   - Columns: `username` (unique, indexed), `name`, `role` (`supervisor` | `manager`), `password_hash`.
   - Optional 1:1 relationship with `branches` (one manager assigned to one active branch).
2. **`branches`**:
   - Primary key `id`.
   - Columns: `address`, `manager_id` (FK `users.id`, nullable), `monthly_sales`, `annual_sales`, `monthly_net_profit`, `annual_net_profit`, `is_active` (boolean for soft deletion).
   - Partial unique index: `uq_branches_active_manager` on `manager_id` where `is_active = true AND manager_id IS NOT NULL`. Preserves manager history on closed branches without blocking reassignment to active branches.
   - 1:N relationships with `employees`, `stock`, and `monthly_finances`.
   - N:M relationship with `alerts` through `branch_alerts`.
3. **`stock`**:
   - Primary key `id`.
   - Columns: `product_name`, `quantity`, `safety_stock`, `branch_id` (FK with cascade).
   - Computed property: `status` (`normal`, `low`, `out_of_stock`).
4. **`employees`**:
   - Primary key `id`.
   - Columns: `name`, `national_id`, `role`, `salary`, `attendances`, `absences`, `seniority`, `age`, `is_active` (boolean for soft deletion), `branch_id` (FK with cascade).
5. **`alerts`**:
   - Primary key `id`.
   - Columns: `severity` (`red`, `orange`, `yellow`), `message`, `type` (`stock`, `financial`, `manual`), `detail`, `user_id` (nullable FK), `created_at`, `status` (`active`, `resolved`).
6. **`branch_alerts`**:
   - Join table for the Many-to-Many relationship between `alerts` and `branches`.
   - Composite primary key: `(alert_id, branch_id)`.
7. **`monthly_finances`**:
   - Primary key `id`.
   - Columns: `branch_id` (FK), `year`, `month` (1–12), `sales`, `cost_of_sales`, `operating_expenses`, `gross_profit`, `net_profit`, `gross_margin`, `net_margin`.
   - Composite unique constraint: `uq_monthly_finances_branch_year_month` on `(branch_id, year, month)`.

---

## 9. Database Migrations

Database schema versioning is managed with **Alembic** (`backend/alembic/versions/`):

1. **`001_initial_schema.py`**:
   - Creates the initial tables (`usuario`, `sucursal`, `stock`, `empleado`, `alerta`, `alerta_sucursal`) with foreign keys, indexes, and defaults.
2. **`002_partial_unique_gerente.py`**:
   - Drops the global `UNIQUE(id_gerente)` constraint on `sucursal`.
   - Creates the conditional unique index `uq_sucursal_active_gerente` in PostgreSQL (`WHERE activa = true AND id_gerente IS NOT NULL`) to allow history retention on soft-deleted branches.
3. **`003_finanzas_mensuales.py`**:
   - Creates `finanzas_mensuales` for granular monthly financial history with cost, expense, and margin columns.
4. **`004_rename_schema_to_english.py`**:
   - Renames all tables, columns, indexes, constraints, and enum values (`gerente -> manager`, `roja -> red`, `naranja -> orange`, `amarilla -> yellow`, `financiera -> financial`, `activa -> active`, `resuelta -> resolved`) in place to English.

On Docker startup, `entrypoint.sh` runs `alembic upgrade head` automatically before starting Uvicorn or seeding.

---

## 10. Deployment Configuration

### 10.1 Local Deployment with Docker Compose (`docker-compose.yml`)
Orchestrates 3 interconnected services on the `branchview-network` bridge network:
1. **`postgres`** (`postgres:15-alpine`): Exposes port 5432, mounts persistent volume `pgdata`, and uses a `pg_isready` healthcheck.
2. **`backend`** (`backend/Dockerfile`): Python 3.10-slim image. Waits for `postgres` healthcheck, runs `entrypoint.sh`, and exposes port 8000.
3. **`frontend`** (`frontend/Dockerfile`): Multi-stage build. Compiles assets via `npm run build` and serves them via Nginx Alpine on port 3000 with reverse proxy to `http://backend:8000/api/`.

### 10.2 Cloud Deployment (Vercel + Render + Neon)
- **Frontend on Vercel**: Configured with `vercel.json` in root and `frontend/` rewriting all routes to `/index.html` for React Router SPA navigation. Connects to the backend via `VITE_API_URL`.
- **Backend on Render**: Deployed as a Python Web Service using `.python-version` (`3.12.8`) and exposing `/health` and `/` endpoints.
- **Database on Neon**: Serverless PostgreSQL with SSL (`sslmode=require`). `Settings` in `app/core/config.py` automatically normalizes `postgres://` URLs to `postgresql://` as required by SQLAlchemy 2.0.

---

## 11. Request Lifecycle Example

Below is the complete lifecycle of an HTTP request, using a manager updating stock as an example:

```text
[1. User in Browser]
       │
       │ Edits product quantity and confirms in modal
       ▼
[2. React Component (BranchDetailPage.tsx)]
       │
       │ Calls apiService.stock.updateQuantity(branchId, stockId, quantity)
       ▼
[3. Axios Client (services/api.ts)]
       │
       │ Injects 'Authorization: Bearer <jwt_token>' header
       │ Sends PUT /api/branches/1/stock/5 with payload { quantity: 20 }
       ▼
[4. Nginx Ingress / Web Server]
       │
       │ Proxies request to Uvicorn backend on port 8000
       ▼
[5. FastAPI Middleware (main.py)]
       │
       │ Validates allowed CORS origins (CORS_ORIGINS)
       ▼
[6. FastAPI Router (api/routers/stock.py)]
       │
       │ Executes dependencies (api/deps.py):
       │   - get_db(): Opens database session
       │   - get_current_user(): Validates JWT, decodes claims, loads User
       │   - require_branch_manager_write(): Verifies manager role and branch 1 ownership
       ▼
[7. Service Layer (services/alert_service.py)]
       │
       │ Updates quantity on Stock entity
       │ Runs AlertService.evaluate_stock_alerts():
       │   - If quantity >= safety_stock: Marks existing product alerts as 'resolved'
       │   - If quantity == 0: Creates or escalates 'red' alert
       │   - If quantity < safety_stock: Creates or updates 'yellow' alert
       ▼
[8. SQLAlchemy ORM & Database]
       │
       │ db.commit() persists changes to 'stock', 'alerts', and 'branch_alerts'
       │ db.refresh() reloads updated database state
       ▼
[9. Response Serialization]
       │
       │ StockResponse (Pydantic) serializes entity to JSON
       │ Returns HTTP 200 OK with stock and computed status ('normal')
       ▼
[10. Frontend State Update]
       │
       │ React receives response, refreshes state, and shows a success Toast
```
