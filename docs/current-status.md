# Current Project Status — BranchView

This report details the verified status of the codebase, active components, known limitations, deployment setup, and critical notes for future maintainers.

---

## 1. Verified & Implemented Features

### 1.1 Authentication & Session Control
- Credential-based sign-in with `bcrypt`-hashed passwords and 24-hour JWT Bearer tokens.
- Axios request interceptor automatically injecting `Authorization: Bearer <token>`.
- HTTP 401 response handling clearing `localStorage` and redirecting to `/login`.
- Quick-fill demo buttons on `LoginPage.tsx` for supervisor, tour, and branch manager scenarios.
- `GET /api/auth/me` endpoint to revalidate sessions and refresh user state on page reload.

### 1.2 Multi-Branch Supervisor Dashboard
- Branch directory cards with calculated net margin, active alert count, and severity badges.
- Status filters: `operational` (default), `all` (includes soft-deleted branches), and `with_alerts`.
- Real-time search by branch address or assigned manager name.
- Create-branch modal with available-manager selection and uniqueness validation.
- Confirmation dialog for branch soft deletion (`is_active = False`).

### 1.3 Multi-Branch Comparative Dashboard
- Multi-select checkboxes navigating to `/compare?ids=X,Y,Z`.
- Side-by-side comparative metrics: monthly sales, period sales, net profit, net margin, and staff rosters.
- Independent collapsible staff roster accordions per branch.
- Recharts comparative visualizations for sales timeline, totals, average margins, and sales ranking over 6, 12, or 24 months.
- Consolidated active alerts section with inline resolution.

### 1.4 Branch Operational Management (Manager & Supervisor Detail)
- Monthly and annual financial KPIs formatted with US currency conventions (`en-US`).
- Interactive financial evolution charts (sales trend, sales vs. net profit, net margin with 10% threshold, cost/expense breakdown).
- Collapsible staff roster accordion:
  - Hire/register employee via validated modal form.
  - Edit salary, role, attendances, absences, seniority, and age.
  - Soft-delete employee with confirmation dialog.
- Inventory control table:
  - Dynamic computed status (`normal`, `low`, `out_of_stock`).
  - Modal to update available quantity with immediate stock alert re-evaluation.
- Monthly financial update modal:
  - Updates sales, cost of sales, and operating expenses for the current period with live derived preview and immediate financial alert re-evaluation.
- Manual operational incident alert creation.

### 1.5 Unified Alerts Center (`AlertsPage.tsx`)
- Displays all active alerts ordered by strict severity priority (1. Red, 2. Orange, 3. Yellow).
- KPI severity filter cards (`SeverityFilterCard`).
- Category filter buttons (`CategoryFilterButton`: All, Supply Stock, Financial Margin, Operational Incidents).
- Branch dropdown filter and full-text search across messages, details, branches, and reporters.
- One-click alert resolution (`ResolveAlertButton`), clear filters (`ClearFiltersButton`), and manual refresh (`RefreshAlertsButton`).

### 1.6 Interactive Supervisor Onboarding Tour
- Dedicated demo account `tour` (`tour123`).
- Automatic welcome modal on sign-in for `tour`.
- 6-step guided walkthrough using a transparent SVG spotlight cutout (`<mask id="tour-spotlight-mask">`), animated purple highlight frame, and keyboard navigation (`ArrowRight`, `ArrowLeft`, `Escape`).
- Header "Guided Tour" button to relaunch at any time.

### 1.7 Database & Seed Data
- `seed.py` populates:
  - 7 demo users (`tour`, `supervisor`, `manager_downtown`, `manager_north`, `manager_south`, `manager_west`, `manager_available`).
  - 5 branches (4 operational with contrasting financial/stock scenarios + 1 closed historical branch).
  - 24 months of granular financial history (Oct 2024 – Sep 2026).
  - 14 stock items across active branches.
  - 16 employees (15 active, 1 soft-deleted former employee).
  - Pre-evaluated automated alerts and 2 manual incident alerts.

---

## 2. Known Limitations & Incomplete Items

1. **No Pagination on List Endpoints**:
   - `GET /api/branches`, `GET /api/alerts`, `GET /api/branches/{id}/stock`, and `GET /api/branches/{id}/employees` return full collections without `limit`/`offset`. Suitable for the current network scale, but will need pagination for thousands of records.
2. **No Refresh Tokens**:
   - Issues a single 24-hour JWT access token without refresh rotation. Users must sign in again after expiration.
3. **JWT Storage in `localStorage`**:
   - Standard for simple SPAs, though `HttpOnly; Secure; SameSite` cookies offer stronger XSS protection.
4. **Deprecated `datetime.utcnow()` Usage**:
   - Several backend modules use `datetime.utcnow()`, deprecated in Python 3.12 in favor of `datetime.now(timezone.utc)`.
5. **Dual Table Initialization Mechanism**:
   - `backend/app/main.py` runs `Base.metadata.create_all(bind=engine)` inside a `try/except` while `entrypoint.sh` runs `alembic upgrade head`.

---

## 3. Unverified External Environments

1. **Vercel Production Runtime**:
   - `vercel.json` and Vite builds are validated locally, while production execution depends on Vercel dashboard environment variables.
2. **Render & Neon Production Runtime**:
   - Neon connection string normalization (`postgres://` -> `postgresql://`) is implemented in `config.py`, while live cloud uptime depends on Render/Neon free-tier availability.

---

## 4. Test Coverage Status

### 4.1 Backend
- **Location**: `backend/tests/`
- **Files**:
  - `test_business_logic.py`: Validates FastAPI root/OpenAPI availability, stock alert lifecycle (`normal -> yellow -> red -> resolved`), financial alert lifecycle (`healthy -> orange -> red -> resolved`), manual alerts and cross-branch permission checks, and soft deletions.
  - `test_finance_module.py`: Validates derived field calculations (including zero-sales safeguard), monthly record upsert & branch synchronization, history summary metrics, and comparative analytics.
- **Runtime**: Uses in-memory SQLite (`sqlite:///:memory:`) via `pytest`.

### 4.2 Frontend
- **No automated frontend unit/integration test suite** is currently installed in `package.json`. Frontend verification relies on TypeScript type-checking (`tsc`) and Vite production bundling (`npm run build`).

---

## 5. Critical Notes for Maintainers

> [!IMPORTANT]
> **Keep Backend & Frontend Contracts Synchronized**:
> Any changes to Pydantic schemas in `backend/app/schemas/` must be mirrored in `frontend/src/types/index.ts` and `frontend/src/services/api.ts`.

> [!WARNING]
> **Alert Lifecycle Integrity**:
> Never insert or resolve alerts directly in the database bypassing `AlertService`. The service enforces anti-duplication and maintains the `branch_alerts` association table.

> [!CAUTION]
> **Version Control Hygiene**:
> Never commit `.env` files, local credentials, or unauthorized changes directly to protected branches.
