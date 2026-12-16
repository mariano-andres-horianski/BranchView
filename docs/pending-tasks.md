# Pending Tasks & Backlog — BranchView

This document tracks pending improvements, optimization opportunities, and technical risks identified across the **BranchView** codebase, prioritized as **High**, **Medium**, and **Low**.

---

## 1. High Priority (Security, Reliability & Production Readiness)

### T1. Implement Automated Frontend Test Suite
- **Category**: Missing tests.
- **Description**: The frontend currently has no automated testing framework (Vitest, Jest, or React Testing Library). UI verification relies on TypeScript checks and manual testing.
- **Recommended Action**: Install `vitest`, `@testing-library/react`, and `jsdom`. Add unit tests for `AlertButtons.tsx`, `AuthContext`, and `TourContext`, plus integration tests for login and filtering in `SupervisorDashboardPage`.

### T2. Mitigate XSS Risk in JWT Token Storage *(Implemented)*
- **Category**: Security.
- **Status**: **Implemented** — Migrated from `localStorage` persistence to short-lived in-memory access tokens (`15` minutes) paired with DB-backed rotating refresh tokens stored in `HttpOnly; SameSite` cookies (`/api/auth/refresh`, `/api/auth/logout`, Alembic migration `005_add_refresh_tokens`) with token-family reuse detection and CSRF origin validation.

### T3. Add Pagination to List Endpoints
- **Category**: Scalability / Architecture.
- **Description**: `GET /api/alerts`, `GET /api/branches`, `GET /api/branches/{id}/stock`, and `GET /api/branches/{id}/employees` return full collections without `limit`/`offset`.
- **Recommended Action**: Introduce standard `page` and `page_size` query parameters returning pagination metadata (`total`, `pages`).

### T4. Replace Deprecated `datetime.utcnow()`
- **Category**: Technical debt / Compatibility.
- **Description**: `alert_service.py`, `finance_service.py`, `security.py`, and `models/alert.py` use `datetime.utcnow()`, which is deprecated in Python 3.12+ because it produces naive datetimes.
- **Recommended Action**: Systematically replace with `datetime.now(timezone.utc)`.

### T5. Configure Keepalive Monitoring for Render Free Tier
- **Category**: Deployment / Availability.
- **Description**: Render's free tier spins down web services after 15 minutes of inactivity, causing a ~30-second cold start on the first request.
- **Recommended Action**: Configure an external uptime monitor (e.g., UptimeRobot or cron-job.org) to ping `/health` every 10–12 minutes.

### T14. Configure Cross-Origin Cookie Env Vars in Render Production
- **Category**: Deployment / Security.
- **Description**: In production, the Vercel frontend and Render backend run on separate HTTPS domains. Without `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none`, browsers will block or drop the `HttpOnly` refresh token cookie on cross-origin `/api/auth/refresh` and `/api/auth/logout` requests.
- **Recommended Action**: Set `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none` in the Render backend service environment variables (and ensure `alembic upgrade head` runs migration `005_add_refresh_tokens`) before/when deploying T2 to production.

---

## 2. Medium Priority (Maintainability, Performance & UX)

### T6. Optimize Frontend Bundle Size (Code Splitting)
- **Category**: Performance.
- **Description**: Vite reports a bundle chunk over 760 kB minified due to bundling Recharts and Lucide Icons in the initial chunk.
- **Recommended Action**: Configure `build.rollupOptions.output.manualChunks` in `vite.config.ts` or use `React.lazy` and `Suspense` for secondary pages (`ComparativeDashboardPage`, `BranchDetailPage`, `AlertsPage`).

### T7. Unify Backend Table Initialization Strategy
- **Category**: Maintainability.
- **Description**: `app/main.py` runs `Base.metadata.create_all(bind=engine)` at import time while `entrypoint.sh` runs `alembic upgrade head`.
- **Recommended Action**: Remove `create_all` from `main.py` and manage schema changes exclusively through Alembic migrations.

### T8. Add Frontend Environment Variable Validation
- **Category**: Configuration reliability.
- **Description**: Misconfigured `VITE_API_URL` values only surface at runtime during API calls.
- **Recommended Action**: Add startup schema validation (e.g., via Zod) for `import.meta.env` variables.

### T9. Centralize Toast Notification State
- **Category**: Code deduplication / UX.
- **Description**: `ToastMessage`, `toast` state, and `showToast` callbacks are duplicated across `SupervisorDashboardPage`, `BranchDetailPage`, `ComparativeDashboardPage`, and `AlertsPage`.
- **Recommended Action**: Introduce a `ToastContext` and `useToast` hook.

### T10. Add Custom Date-Range Filtering to Financial History
- **Category**: UX enhancement.
- **Description**: `GET /api/branches/{id}/finances/history` currently supports fixed `months` windows (`6`, `12`, `24`).
- **Recommended Action**: Support optional `from_date` and `to_date` query parameters for custom accounting audits.

---

## 3. Low Priority (Tooling & Polish)

### T11. Add Infrastructure-as-Code `render.yaml`
- **Category**: Deployment automation.
- **Description**: Render service settings are currently managed manually via the Render dashboard.
- **Recommended Action**: Add `render.yaml` declaring the web service, build command, start command (`alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`), Python version, and environment keys.

### T12. Configure Automated Linters and Formatters
- **Category**: Maintainability & code style.
- **Description**: No ESLint/Prettier scripts are configured in `frontend/package.json`, nor Ruff/Black in `backend/`.
- **Recommended Action**: Add ESLint + Prettier for frontend and Ruff for backend, and run them in CI.

### T13. Standardize REST API Error Responses
- **Category**: Maintainability.
- **Description**: Some service methods raise native Python exceptions (`ValueError`, `PermissionError`) caught in `try/except` blocks while others raise `HTTPException`.
- **Recommended Action**: Register global `@app.exception_handler` hooks in FastAPI for uniform JSON error payloads.
