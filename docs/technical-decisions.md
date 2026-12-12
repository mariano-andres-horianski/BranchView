# Technical Decisions — BranchView

This document records the architecture, design, and technology decisions verified in the **BranchView** codebase.

---

## 1. Core Frameworks & Libraries

### 1.1 Backend: FastAPI + Uvicorn
- **Decision**: Selected FastAPI (v0.111.0) over traditional frameworks such as Django or Flask.
- **Verified Rationale**:
  - Native asynchronous programming support (`asyncio`).
  - Built-in request/response schema validation and serialization via **Pydantic v2**.
  - Automatic interactive OpenAPI documentation (`/docs` Swagger UI and `/redoc`).
  - Modular dependency injection (`fastapi.Depends`), decoupling database session management and JWT permission checks from route handlers.

### 1.2 Frontend: React 18 + TypeScript + Vite
- **Decision**: Single Page Application (SPA) bundled with Vite instead of an SSR framework such as Next.js.
- **Verified Rationale**:
  - For an internal enterprise dashboard restricted to authenticated users (supervisors and managers), public SEO is not needed; client interactivity speed and developer ergonomics take priority.
  - Vite provides fast Hot Module Replacement (HMR) and optimized Rollup production builds.
  - TypeScript enforces end-to-end type safety across data models and UI components.

### 1.3 Styling: Tailwind CSS
- **Decision**: Adopted Tailwind CSS (v3.4.4) utility-first styling.
- **Verified Rationale**:
  - Enables rapid UI iteration without CSS class collisions or separate per-component stylesheets.
  - Keeps the enterprise color palette consistent (`slate` grays, `blue` primaries, `red`/`amber`/`emerald` semantic alerts).

### 1.4 Charts: Recharts
- **Decision**: Integrated Recharts (v3.10.1) for financial data visualization.
- **Verified Rationale**:
  - Native React components (`ResponsiveContainer`, `LineChart`, `BarChart`, `Tooltip`, `Legend`) that integrate cleanly with React's lifecycle without manual DOM manipulation.

---

## 2. Authentication & Authorization Strategy

### 2.1 Stateless JWT Bearer Tokens
- **Decision**: Stateless authentication without server-side session storage using `HS256` JSON Web Tokens with a 24-hour expiration.
- **Verified Rationale**:
  - Any backend instance can validate requests independently without querying a session store, simplifying horizontal scaling.
  - Contextual claims (`user_id`, `role`, `branch_id`) are embedded in the payload for quick resolution.

### 2.2 Cryptographic Password Security
- **Decision**: One-way hashing with `bcrypt` (v4.0.1) and `passlib` (v1.7.4).
- **Verified Rationale**:
  - Complies with security best practices by never storing plaintext passwords; each password gets a unique cryptographic salt on creation.

---

## 3. Data Access & Schema Control

### 3.1 SQLAlchemy 2.0 & SessionLocal
- **Decision**: Adopted SQLAlchemy 2.0 with `DeclarativeBase` and `pool_pre_ping=True`.
- **Verified Rationale**:
  - `pool_pre_ping=True` issues a lightweight liveness check before checking out a pooled connection, preventing idle connection timeout errors on serverless cloud databases like Neon.

### 3.2 Linear Migrations with Alembic
- **Decision**: Formal schema versioning via Alembic (`001_initial_schema`, `002_partial_unique_gerente`, `003_finanzas_mensuales`, `004_rename_schema_to_english`).
- **Verified Rationale**:
  - Reproduces the exact database schema across local Docker, CI/CD, and cloud environments via `alembic upgrade head`.

### 3.3 Partial Unique Index in PostgreSQL (`uq_branches_active_manager`)
- **Decision**: Replaced the table-wide unique constraint on `Branch.manager_id` with a conditional partial unique index:
  `CREATE UNIQUE INDEX uq_branches_active_manager ON branches (manager_id) WHERE is_active = true AND manager_id IS NOT NULL;`
- **Verified Rationale**:
  - Allows soft-deleted branches (`is_active = False`) to retain a historical reference to their former manager without blocking that manager from being assigned to a new active branch.

---

## 4. Deletion & Audit Strategy

### 4.1 Soft Deletes (Logical Deletion)
- **Decision**: Implemented boolean flags (`is_active = False` on `branches` and `employees`) instead of SQL `DELETE` statements.
- **Verified Rationale**:
  - Preserves historical referential integrity: physically deleting a branch would destroy 24 months of financial history, alerts, and staff records. Soft deletion hides closed records from default operational views without erasing corporate history.

---

## 5. Alert Engine Design

### 5.1 Reactive & Centralized Evaluation
- **Decision**: Encapsulated detection logic inside `AlertService` and invoked it synchronously within mutation endpoints (`stock`, `finances`, `branches`).
- **Verified Rationale**:
  - Avoids external cron jobs or background task queues (e.g. Celery) to detect stockouts or margin drops; evaluation runs in the same transaction as the update, guaranteeing real-time consistency.

### 5.2 Anti-Duplication & Severity Escalation Policy
- **Decision**: Whenever a product or branch financial state enters an alert condition, `AlertService` queries for an existing active alert of the same type for that item/branch.
- **Verified Rationale**:
  - If stock drops from low (`yellow`) to zero (`red`), the existing alert escalates in place rather than creating duplicate rows. Once replenished, the active alert is automatically marked `resolved`.

---

## 6. Deployment & Infrastructure Architecture

### 6.1 Multi-Stage Docker Build for Frontend
- **Decision**: Split the frontend Dockerfile into two stages:
  1. `build` (`node:18-alpine`): compiles TypeScript and bundles static files with Vite.
  2. `runtime` (`nginx:alpine`): copies only `dist/` and discards Node.js and `node_modules`.
- **Verified Rationale**:
  - Minimizes final production image size and reduces security surface area.

### 6.2 Nginx Reverse Proxy
- **Decision**: Configured Nginx to proxy `/api/` requests to the backend container (`http://backend:8000/api/`) and serve `index.html` for all other routes.
- **Verified Rationale**:
  - Eliminates local CORS friction and lets the React client communicate transparently without hardcoding internal container ports.

### 6.3 Serverless Cloud Deployment (Vercel + Render + Neon)
- **Decision**: Decoupled architecture across three managed providers:
  - **Vercel**: Global static hosting for the React SPA with `vercel.json` rewrites.
  - **Render**: Python 3.12 web service for the FastAPI backend.
  - **Neon**: Serverless PostgreSQL database.
- **Verified Rationale**:
  - Leverages managed free-tier serverless infrastructure without maintaining dedicated servers.
